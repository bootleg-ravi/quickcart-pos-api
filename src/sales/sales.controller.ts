import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseIntPipe,
  Patch,
  Post,
  Query,
} from '@nestjs/common';
import { CurrentUser, Roles } from '../common/decorators/auth.decorators';
import { AuthUser, Role } from '../common/roles';
import { AddSaleItemDto, CreatePaymentDto, CreateSaleDto, SaleQueryDto, UpdateSaleDto } from './sale.dto';
import { SalesService } from './sales.service';

@Controller('sales')
export class SalesController {
  constructor(private readonly service: SalesService) {}

  @Get()
  @Roles(Role.Manager)
  findAll(@Query() q: SaleQueryDto) {
    return this.service.findAll(q);
  }

  @Get(':id')
  findOne(@Param('id', ParseIntPipe) id: number) {
    return this.service.findOne(id);
  }

  @Post()
  @Roles(Role.Cashier, Role.Manager)
  create(@Body() dto: CreateSaleDto, @CurrentUser() user: AuthUser) {
    return this.service.create(dto, user.employeeId);
  }

  @Patch(':id')
  @Roles(Role.Cashier, Role.Manager)
  update(@Param('id', ParseIntPipe) id: number, @Body() dto: UpdateSaleDto) {
    return this.service.update(id, dto);
  }

  @Get(':saleId/items')
  findItems(@Param('saleId', ParseIntPipe) saleId: number) {
    return this.service.findItems(saleId);
  }

  @Post(':saleId/items')
  @Roles(Role.Cashier, Role.Manager)
  addItem(@Param('saleId', ParseIntPipe) saleId: number, @Body() dto: AddSaleItemDto) {
    return this.service.addItem(saleId, dto);
  }

  @Delete(':saleId/items/:itemId')
  @Roles(Role.Cashier, Role.Manager)
  @HttpCode(HttpStatus.NO_CONTENT)
  removeItem(
    @Param('saleId', ParseIntPipe) saleId: number,
    @Param('itemId', ParseIntPipe) itemId: number,
  ) {
    return this.service.removeItem(saleId, itemId);
  }

  @Get(':saleId/payments')
  findPayments(@Param('saleId', ParseIntPipe) saleId: number) {
    return this.service.findPayments(saleId);
  }

  @Post(':saleId/payments')
  @Roles(Role.Cashier, Role.Manager)
  addPayment(@Param('saleId', ParseIntPipe) saleId: number, @Body() dto: CreatePaymentDto) {
    return this.service.addPayment(saleId, dto);
  }
}
