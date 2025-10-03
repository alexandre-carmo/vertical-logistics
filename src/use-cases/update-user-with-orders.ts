import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';

import { OrderRepository } from '../repositories/order.repository';
import { ProductRepository } from '../repositories/product.repository';
import { UserDetailsDto } from '../dto/user-details.dto';

@Injectable()
export class UpdateUserWithOrdersUseCase {
  constructor(
    private readonly orderRepository: OrderRepository,
    private readonly productRepository: ProductRepository,
  ) {}

  public async execute(user: UserDetailsDto, item: DataNormalized) {
    for (const order of item.orders) {
      const orderExists = user.orders.find(
        (orderUser) => orderUser.externalOrderId === order.externalOrderId,
      );

      if (!orderExists) {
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

        continue;
      }

      for (const product of order.products) {
        const productExists = orderExists?.products.find(
          (productUser) =>
            productUser.externalProductId === product.externalProductId,
        );

        if (!productExists) {
          await this.productRepository.create({
            orderId: orderExists.id,
            externalProductId: product.externalProductId,
            value: product.value,
          });
        }
      }
    }
  }
}
