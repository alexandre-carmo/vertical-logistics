import { CreateOrderDto } from '@/dto/create-order.dto';
import { OrderRepository } from '@/repositories/order.repository';

export class InMemoryOrderRepository implements OrderRepository {
  public orders: CreateOrderDto[] = [];

  async create(order: CreateOrderDto): Promise<{ id: string }> {
    this.orders.push(order);

    return Promise.resolve({ id: order.externalOrderId.toString() });
  }
}
