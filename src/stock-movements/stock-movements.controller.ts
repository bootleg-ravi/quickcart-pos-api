import { Body, Controller, Get, Post, Query } from '@nestjs/common';
import { CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { AuthUser, Role } from '../common/roles';
import { CreateStockMovementDto, StockMovementQueryDto } from './stock-movement.dto';
import { StockMovementsService } from './stock-movements.service';

@Controller('stock-movements')
@Roles(Role.InventoryStaff, Role.Manager)
export class StockMovementsController {
  constructor(private readonly service: StockMovementsService) {}

  @Get()
  findAll(@Query() q: StockMovementQueryDto) {
    return this.service.findAll(q);
  }

  @Post()
  create(@Body() dto: CreateStockMovementDto, @CurrentUser() user: AuthUser) {
    return this.service.create(dto, user.employeeId);
  }
}
