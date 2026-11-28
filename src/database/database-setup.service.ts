import { Injectable, OnApplicationBootstrap } from '@nestjs/common';
import { DataSource } from 'typeorm';
import { ensureCheckConstraints } from './check-constraints';

@Injectable()
export class DatabaseSetupService implements OnApplicationBootstrap {
  constructor(private readonly dataSource: DataSource) {}

  async onApplicationBootstrap() {
    await ensureCheckConstraints(this.dataSource);
  }
}
