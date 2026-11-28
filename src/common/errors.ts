import {
  BadRequestException,
  ConflictException,
  NotFoundException,
} from '@nestjs/common';

export const notFound = (entity: string, id: number | string) =>
  new NotFoundException({
    message: `${entity} not found.`,
    errors: [`No ${entity.toLowerCase()} exists with ID ${id}.`],
  });

export const conflict = (message: string, ...errors: string[]) =>
  new ConflictException({ message, errors });

export const badRequest = (message: string, ...errors: string[]) =>
  new BadRequestException({ message, errors });
