import { Injectable } from '@nestjs/common';
import { RawDataLine } from './data-parse';

export interface DataNormalized {
  userId: number;
  name: string;
  orders: {
    orderId: number;
    date: Date;
    products: {
      productId: number;
      value: number;
    }[];
  }[];
}

@Injectable()
export class DataNormalizeUseCase {
  public execute(data: RawDataLine[]): DataNormalized[] {
    const users = new Map<string, DataNormalized>();

    for (const line of data) {
      if (!users.has(line.userId)) {
        users.set(line.userId, {
          userId: Number(line.userId),
          name: line.name,
          orders: [],
        });
      }

      const user = users.get(line.userId);

      if (!user) {
        throw new Error('User not found');
      }

      const order = user.orders.find(
        (order) => order.orderId === Number(line.orderId),
      );

      if (!order) {
        const date = line.date.replace(/(\d{4})(\d{2})(\d{2})/, '$1-$2-$3');

        user.orders.push({
          orderId: Number(line.orderId),
          date: new Date(date),
          products: [
            {
              productId: Number(line.productId),
              value: line.value,
            },
          ],
        });

        continue;
      }

      const product = order.products.find(
        (product) => product.productId === Number(line.productId),
      );

      if (!product) {
        order.products.push({
          productId: Number(line.productId),
          value: line.value,
        });
      }

      users.set(line.userId, user);
    }

    return Array.from(users.values());
  }
}
