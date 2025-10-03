import { CreateOrderDto } from '@/dto/create-order.dto';

export abstract class OrderRepository {
  abstract create(order: CreateOrderDto): Promise<{ id: string }>;
  abstract findByOrderId(orderId: number): Promise<CreateOrderDto | null>;
}
