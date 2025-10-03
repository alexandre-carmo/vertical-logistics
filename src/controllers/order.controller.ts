import { FetchOrdersByUsersUseCase } from '@/use-cases/fetch-orders-by-users';
import { BadRequestException, Controller, Get, Query } from '@nestjs/common';

@Controller('orders')
export class OrderController {
  constructor(private fetchOrdersUseCase: FetchOrdersByUsersUseCase) {}

  @Get()
  async fetchOrders(@Query('page') page: number) {
    try {
      return this.fetchOrdersUseCase.execute(page);
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new BadRequestException(error.message);
      }

      throw new BadRequestException('Erro ao buscar pedidos');
    }
  }
}
