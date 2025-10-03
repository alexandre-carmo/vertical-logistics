import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';
import { UserRepository } from '../repositories/user.repository';
import { OrderRepository } from '../repositories/order.repository';

@Injectable()
export class StoreNormalizedDataUseCase {
  constructor(
    private userRepository: UserRepository,
    private orderRepository: OrderRepository,
  ) {}

  public async execute(data: DataNormalized[]) {
    for (const item of data) {
      const user = await this.userRepository.findUserDetails(
        item.externalUserId,
      );

      if (!user) {
        const user = await this.userRepository.create({
          externalUserId: item.externalUserId,
          name: item.name,
        });

        await Promise.all(
          item.orders.map((order) =>
            this.orderRepository.create({
              userId: user.id,
              date: order.date,
              externalOrderId: order.externalOrderId,
            }),
          ),
        );
      }
    }
  }
}
