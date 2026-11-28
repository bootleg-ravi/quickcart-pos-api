import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Like, Not, Repository } from 'typeorm';
import { paginate } from '../common/dto/pagination.dto';
import { conflict, notFound } from '../common/errors';
import { Sale } from '../sales/entities/sale.entity';
import { CreateCustomerDto, CustomerQueryDto, UpdateCustomerDto } from './customer.dto';
import { Customer } from './customer.entity';

const today = () => new Date().toISOString().slice(0, 10);

@Injectable()
export class CustomersService {
  constructor(
    @InjectRepository(Customer) private readonly repo: Repository<Customer>,
    @InjectRepository(Sale) private readonly sales: Repository<Sale>,
  ) {}

  async findAll(q: CustomerQueryDto) {
    const term = q.search ? `%${q.search.replace(/[%_\\]/g, '\\$&')}%` : undefined;
    const where = term
      ? [
          { firstName: Like(term) },
          { lastName: Like(term) },
          { email: Like(term) },
          { phoneNumber: Like(term) },
        ]
      : {};
    const [rows, total] = await this.repo.findAndCount({
      where,
      order: { lastName: 'ASC', firstName: 'ASC' },
      skip: (q.page - 1) * q.pageSize,
      take: q.pageSize,
    });
    return paginate(rows, total, q);
  }

  async findOne(id: number) {
    const customer = await this.repo.findOne({ where: { customerId: id } });
    if (!customer) throw notFound('Customer', id);
    return customer;
  }

  private async assertUnique(dto: { email?: string; phoneNumber?: string }, exceptId?: number) {
    const idFilter = exceptId ? { customerId: Not(exceptId) } : {};
    if (dto.email && (await this.repo.exists({ where: { email: dto.email, ...idFilter } }))) {
      throw conflict(
        'Customer already registered.',
        `A customer with email ${dto.email} already exists.`,
      );
    }
    if (
      dto.phoneNumber &&
      (await this.repo.exists({ where: { phoneNumber: dto.phoneNumber, ...idFilter } }))
    ) {
      throw conflict(
        'Customer already registered.',
        `A customer with phone number ${dto.phoneNumber} already exists.`,
      );
    }
  }

  async create(dto: CreateCustomerDto) {
    await this.assertUnique(dto);
    return this.repo.save(
      this.repo.create({
        firstName: dto.firstName,
        lastName: dto.lastName,
        email: dto.email ?? null,
        phoneNumber: dto.phoneNumber ?? null,
        loyaltyPoints: 0,
        dateRegistered: today(),
      }),
    );
  }

  async update(id: number, dto: UpdateCustomerDto) {
    const customer = await this.findOne(id);
    await this.assertUnique(dto, id);
    Object.assign(customer, dto);
    return this.repo.save(customer);
  }

  async remove(id: number) {
    await this.findOne(id);
    if (await this.sales.exists({ where: { customerId: id } })) {
      throw conflict(
        'Customer cannot be deleted.',
        `Customer ${id} is referenced by existing sales.`,
      );
    }
    await this.repo.delete({ customerId: id });
  }
}
