import { UserRepository } from '@/repositories/user.repository';
import { Injectable } from '@nestjs/common';
import dayjs from 'dayjs';

@Injectable()
export class FetchOrdersByUsersUseCase {
  constructor(private userRepository: UserRepository) {}

  public async execute(page: number = 1) {
    const users = await this.userRepository.findAllUsersWithOrders(page);

    return users.map((user) => ({
      user_id: user.externalUserId,
      name: user.name,
      orders: user.orders.map((order) => {
        const total = order.products.reduce(
          (acc, product) => acc + product.value,
          0,
        );

        return {
          order_id: order.externalOrderId,
          total: total / 100, // convert to real value
          date: dayjs(order.date).format('YYYY-MM-DD'),
          products: order.products.map((product) => ({
            product_id: product.externalProductId,
            value: product.value / 100, // convert to real value
          })),
        };
      }),
    }));
  }
}
