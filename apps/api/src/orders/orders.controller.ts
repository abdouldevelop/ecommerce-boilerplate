import {
  Controller,
  Get,
  Post,
  Put,
  Body,
  Param,
  Query,
  UseGuards,
} from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth, ApiOperation } from '@nestjs/swagger';
import { Order, OrderStatus } from '@prisma/client';
import { OrdersService } from './orders.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';
import { CurrentUser, JwtPayload } from '../common/decorators/current-user.decorator';
import { AdminGuard } from '../common/guards/admin.guard';

@ApiTags('Orders')
@Controller('orders')
@UseGuards(AuthGuard('jwt'))
@ApiBearerAuth()
export class OrdersController {
  constructor(private readonly ordersService: OrdersService) {}

  @Post()
  @ApiOperation({ summary: 'Create order from cart' })
  async create(
    @CurrentUser() user: JwtPayload,
    @Body() dto: CreateOrderDto,
  ): Promise<Order> {
    return this.ordersService.createFromCart(user.sub, dto);
  }

  @Get('my')
  @ApiOperation({ summary: 'Get current user orders' })
  async findMyOrders(
    @CurrentUser() user: JwtPayload,
    @Query('skip') skip?: number,
    @Query('take') take?: number,
  ): Promise<{ data: Order[]; total: number }> {
    return this.ordersService.findAllByUser(user.sub, { skip, take });
  }

  @Get('my/stats')
  @ApiOperation({ summary: 'Get current user order stats' })
  async getMyStats(
    @CurrentUser() user: JwtPayload,
  ): Promise<{
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    paidRevenue: number;
  }> {
    return this.ordersService.getStats(user.sub);
  }

  @Get('admin')
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Get all orders (admin only)' })
  async findAll(
    @Query('skip') skip?: number,
    @Query('take') take?: number,
    @Query('status') status?: OrderStatus,
  ): Promise<{ data: Order[]; total: number }> {
    return this.ordersService.findAll({ skip, take, status });
  }

  @Get('admin/stats')
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Get global order stats (admin only)' })
  async getStats(): Promise<{
    totalOrders: number;
    pendingOrders: number;
    totalRevenue: number;
    paidRevenue: number;
  }> {
    return this.ordersService.getStats();
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get order by ID' })
  async findOne(
    @Param('id') id: string,
    @CurrentUser() user: JwtPayload,
  ): Promise<Order> {
    return this.ordersService.findById(id, user.sub, user.role);
  }

  @Put(':id/status')
  @UseGuards(AdminGuard)
  @ApiOperation({ summary: 'Update order status (admin only)' })
  async updateStatus(
    @Param('id') id: string,
    @Body() dto: UpdateOrderStatusDto,
  ): Promise<Order> {
    return this.ordersService.updateStatus(id, dto);
  }
}
