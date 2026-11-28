import { Type } from 'class-transformer';
import { IsInt, IsOptional, Max, Min } from 'class-validator';

export class PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'page must be a whole number.' })
  @Min(1, { message: 'page must be at least 1.' })
  page: number = 1;

  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'pageSize must be a whole number.' })
  @Min(1, { message: 'pageSize must be at least 1.' })
  @Max(100, { message: 'pageSize must be at most 100.' })
  pageSize: number = 20;
}

export interface Paginated<T> {
  data: T[];
  page: number;
  pageSize: number;
  totalItems: number;
}

export const paginate = <T>(
  data: T[],
  totalItems: number,
  q: PaginationQueryDto,
): Paginated<T> => ({ data, page: q.page, pageSize: q.pageSize, totalItems });
