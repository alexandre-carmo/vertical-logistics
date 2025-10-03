import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';

import { UserRepository } from '../repositories/user.repository';
import { ProductRepository } from '../repositories/product.repository';
import { OrderRepository } from '../repositories/order.repository';

@Injectable()
export class CreateUserWithOrdersUseCase {
  constructor(
    private readonly userRepository: UserRepository,
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  public async execute(item: DataNormalized) {
    const user = await this.userRepository.create({
      externalUserId: item.externalUserId,
      name: item.name,
    });

    const orderCreationPromises = item.orders.map(async (order) => {
      const orderCreated = await this.orderRepository.create({
        userId: user.id,
        date: order.date,
        externalOrderId: order.externalOrderId,
      });

      const productPromises = order.products.map((product) =>
        this.productRepository.create({
          orderId: orderCreated.id,
          externalProductId: product.externalProductId,
          value: product.value,
        }),
      );

      await Promise.all(productPromises);

      return orderCreated;
    });

    await Promise.all(orderCreationPromises);
  }
}
