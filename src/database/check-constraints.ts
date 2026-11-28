import { Logger } from '@nestjs/common';
import { DataSource } from 'typeorm';

export async function ensureCheckConstraints(dataSource: DataSource) {
  const logger = new Logger('CheckConstraints');
  try {
    await addMissingChecks(dataSource, logger);
  } catch (err) {
    logger.warn(`CHECK constraints not applied: ${(err as Error).message}`);
  }
}

async function addMissingChecks(dataSource: DataSource, logger: Logger) {
  const db = dataSource.options.database as string;
  const existing: { name: string }[] = await dataSource.query(
    'SELECT CONSTRAINT_NAME AS name FROM information_schema.CHECK_CONSTRAINTS WHERE CONSTRAINT_SCHEMA = ?',
    [db],
  );
  const have = new Set(existing.map((r) => r.name));

  for (const meta of dataSource.entityMetadatas) {
    for (const check of meta.checks) {
      if (!check.name || have.has(check.name)) continue;
      await dataSource.query(
        `ALTER TABLE \`${meta.tableName}\` ADD CONSTRAINT \`${check.name}\` CHECK (${check.expression})`,
      );
      logger.log(`Added ${check.name} on ${meta.tableName}`);
    }
  }
}
