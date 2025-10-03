import { FetchOrdersByUsersUseCase } from '@/use-cases/fetch-orders-by-users';
import { OrderFilters } from '@/repositories/user.repository';
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';
import dayjs from 'dayjs';

@Controller('users')
export class UserController {
  constructor(private fetchOrdersByUsers: FetchOrdersByUsersUseCase) {}

  @Get('orders')
  async fetchOrders(
    @Query('page') page: number,
    @Query('orderId') orderId?: number,
    @Query('startDate') startDate?: string,
    @Query('endDate') endDate?: string,
  ) {
    try {
      const filters: OrderFilters = {};

      if (orderId) {
        filters.orderId = Number(orderId);
      }

      if (startDate) {
        filters.startDate = dayjs(startDate).startOf('day').toDate();
      }

      if (endDate) {
        filters.endDate = dayjs(endDate).endOf('day').toDate();
      }

      return this.fetchOrdersByUsers.execute(page, filters);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }

      throw new BadRequestException('Erro ao buscar pedidos');
    }
  }
}
