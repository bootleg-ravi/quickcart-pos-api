import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import * as bcrypt from 'bcryptjs';
import { Not, Repository } from 'typeorm';
import { passwordProblems } from '../auth/password-policy';
import { paginate } from '../common/dto/pagination.dto';
import { badRequest, conflict, notFound } from '../common/errors';
import { CreateEmployeeDto, EmployeeQueryDto, UpdateEmployeeDto } from './employee.dto';
import { Employee } from './employee.entity';

const BCRYPT_ROUNDS = 12;

@Injectable()
export class EmployeesService {
  constructor(@InjectRepository(Employee) private readonly repo: Repository<Employee>) {}

  async findAll(q: EmployeeQueryDto) {
    const [rows, total] = await this.repo.findAndCount({
      where: q.role ? { role: q.role } : {},
      order: { employeeId: 'ASC' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    });
    return paginate(rows, total, q);
  }

  async findOne(id: number) {
    const employee = await this.repo.findOne({ where: { employeeId: id } });
    if (!employee) throw notFound('Employee', id);
    return employee;
  }

  async create(dto: CreateEmployeeDto) {
    if (await this.repo.exists({ where: { username: dto.username } })) {
      throw conflict(
        'Username is already taken.',
        `An employee with username ${dto.username} already exists.`,
      );
    }
    if (dto.email && (await this.repo.exists({ where: { email: dto.email } }))) {
      throw conflict(
        'Email is already in use.',
        `An employee with email ${dto.email} already exists.`,
      );
    }
    const employee = this.repo.create({
      firstName: dto.firstName,
      lastName: dto.lastName,
      username: dto.username,
      role: dto.role,
      email: dto.email ?? null,
      isActive: true,
      passwordHash: await bcrypt.hash(dto.password, BCRYPT_ROUNDS),
    });
    return this.repo.save(employee);
  }

  async update(id: number, dto: UpdateEmployeeDto) {
    const employee = await this.findOne(id);
    if (
      dto.email &&
      (await this.repo.exists({ where: { email: dto.email, employeeId: Not(id) } }))
    ) {
      throw conflict('Email is already in use.', `Another employee uses ${dto.email}.`);
    }
    if (dto.password) {
      const problems = passwordProblems(dto.password, employee.username);
      if (problems.length) throw badRequest('Validation failed.', ...problems);
      employee.passwordHash = await bcrypt.hash(dto.password, BCRYPT_ROUNDS);
    }
    const { password: _ignored, ...fields } = dto;
    Object.assign(employee, fields);
    return this.repo.save(employee);
  }
}
