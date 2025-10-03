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
    const orderPromises = item.orders.map(async (order) => {
      const orderExists = user.orders.find(
        (orderUser) => orderUser.externalOrderId === order.externalOrderId,
      );

      if (!orderExists) {
        const orderCreated = await this.orderRepository.create({
          userId: user.id,
          date: order.date,
          externalOrderId: order.externalOrderId,
        });

        const newProductPromises = order.products.map((product) =>
          this.productRepository.create({
            orderId: orderCreated.id,
            externalProductId: product.externalProductId,
            value: product.value,
          }),
        );

        await Promise.all(newProductPromises);

        return;
      }

      const productCreationPromises = order.products
        .filter(
          (product) =>
            !orderExists.products.some(
              (productUser) =>
                productUser.externalProductId === product.externalProductId,
            ),
        )
        .map((product) =>
          this.productRepository.create({
            orderId: orderExists.id,
            externalProductId: product.externalProductId,
            value: product.value,
          }),
        );

      await Promise.all(productCreationPromises);
    });

    await Promise.all(orderPromises);
  }
}
