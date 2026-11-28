import { Type } from 'class-transformer';
import { IsIn, IsInt, IsOptional, Max, Min, NotEquals } from 'class-validator';
import { PaginationQueryDto } from '../common/dto/pagination.dto';
import { MovementType } from './stock-movement.entity';

export class CreateStockMovementDto {
  @IsInt({ message: 'productId must be a whole number.' })
  @Min(1, { message: 'productId must be a whole number.' })
  productId: number;

  @IsIn([MovementType.Delivery, MovementType.Adjustment], {
    message: 'movementType must be Delivery or Adjustment. Sale movements are created by the server.',
  })
  movementType: MovementType.Delivery | MovementType.Adjustment;

  @IsInt({ message: 'quantity must be a whole number.' })
  @NotEquals(0, { message: 'quantity cannot be 0.' })
  @Min(-100000, { message: 'quantity is too small.' })
  @Max(100000, { message: 'quantity is too large.' })
  quantity: number;
}

export class StockMovementQueryDto extends PaginationQueryDto {
  @IsOptional()
  @Type(() => Number)
  @IsInt({ message: 'productId must be a whole number.' })
  productId?: number;

  @IsOptional()
  @IsIn(Object.values(MovementType), {
    message: 'movementType must be Delivery, Sale, or Adjustment.',
  })
  movementType?: MovementType;
}
