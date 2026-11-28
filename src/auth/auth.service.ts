import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { randomBytes } from 'crypto';
import { LessThan, Repository } from 'typeorm';
import { AuthUser } from '../common/roles';
import { Employee } from '../employees/employee.entity';
import { LoginDto } from './dto/login.dto';
import { LoginAttemptsService } from './login-attempts.service';
import { RevokedToken } from './revoked-token.entity';

const invalidCredentials = () =>
  new UnauthorizedException({
    message: 'Invalid credentials.',
    errors: ['Username or password is incorrect.'],
  });

const DUMMY_HASH = bcrypt.hashSync('dummy-password-for-timing', 10);

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(Employee) private readonly employees: Repository<Employee>,
    @InjectRepository(RevokedToken) private readonly revoked: Repository<RevokedToken>,
    private readonly jwt: JwtService,
    private readonly attempts: LoginAttemptsService,
    private readonly config: ConfigService,
  ) {}

  async login(dto: LoginDto) {
    const minutes = this.attempts.lockedMinutesLeft(dto.username);
    if (minutes > 0) {
      throw new UnauthorizedException({
        message: 'Account temporarily locked.',
        errors: [`Too many failed attempts. Try again in ${minutes} minute(s).`],
      });
    }

    const employee = await this.employees.findOne({ where: { username: dto.username } });

    const ok = await bcrypt.compare(dto.password, employee?.passwordHash ?? DUMMY_HASH);
    if (!employee || !ok || !employee.isActive) {
      this.attempts.recordFailure(dto.username);
      throw invalidCredentials();
    }
    this.attempts.reset(dto.username);

    const expiresIn = Number(this.config.get('JWT_EXPIRES_IN', 28800));
    const jti = randomBytes(8).toString('hex');
    const token = await this.jwt.signAsync(
      { employeeId: employee.employeeId, role: employee.role },
      { jwtid: jti, expiresIn },
    );

    return {
      token,
      tokenType: 'Bearer',
      expiresIn,
      employeeId: employee.employeeId,
      role: employee.role,
    };
  }

  async logout(user: AuthUser) {
    await this.revoked.save({
      jti: user.jti,
      employeeId: user.employeeId,
      expiresAt: new Date(user.exp * 1000),
    });
    await this.revoked.delete({ expiresAt: LessThan(new Date()) });
  }

  async isRevoked(jti: string) {
    return (await this.revoked.count({ where: { jti } })) > 0;
  }
}
