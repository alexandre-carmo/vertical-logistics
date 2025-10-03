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

    for (const order of item.orders) {
      const orderCreated = await this.orderRepository.create({
        userId: user.id,
        date: order.date,
        externalOrderId: order.externalOrderId,
      });

      for (const product of order.products) {
        await this.productRepository.create({
          orderId: orderCreated.id,
          externalProductId: product.externalProductId,
          value: product.value,
        });
      }
    }
  }
}
