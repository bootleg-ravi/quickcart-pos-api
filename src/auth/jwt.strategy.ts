import { Injectable, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { PassportStrategy } from '@nestjs/passport';
import { InjectRepository } from '@nestjs/typeorm';
import { ExtractJwt, Strategy } from 'passport-jwt';
import { Repository } from 'typeorm';
import { AuthUser, Role } from '../common/roles';
import { Employee } from '../employees/employee.entity';
import { AuthService } from './auth.service';

interface JwtPayload {
  employeeId: number;
  role: Role;
  iat: number;
  exp: number;
  jti: string;
}

@Injectable()
export class JwtStrategy extends PassportStrategy(Strategy) {
  constructor(
    config: ConfigService,
    private readonly auth: AuthService,
    @InjectRepository(Employee) private readonly employees: Repository<Employee>,
  ) {
    super({
      jwtFromRequest: ExtractJwt.fromAuthHeaderAsBearerToken(),
      ignoreExpiration: false,
      secretOrKey: config.getOrThrow<string>('JWT_SECRET'),
      algorithms: ['HS256'],
    });
  }

  async validate(payload: JwtPayload): Promise<AuthUser> {
    if (!payload.jti || (await this.auth.isRevoked(payload.jti))) {
      throw new UnauthorizedException({
        message: 'Authentication is required.',
        errors: ['The access token has been revoked. Please log in again.'],
      });
    }
    const employee = await this.employees.findOne({
      where: { employeeId: payload.employeeId },
    });
    if (!employee || !employee.isActive) {
      throw new UnauthorizedException({
        message: 'Authentication is required.',
        errors: ['The account is no longer active.'],
      });
    }
    return {
      employeeId: employee.employeeId,
      role: employee.role,
      jti: payload.jti,
      exp: payload.exp,
    };
  }
}
