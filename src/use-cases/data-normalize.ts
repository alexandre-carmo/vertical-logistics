import { Injectable } from '@nestjs/common';
import { RawDataLine } from './data-parse';

export interface DataNormalized {
  externalUserId: number;
  name: string;
  orders: {
    externalOrderId: number;
    date: Date;
    products: {
      externalProductId: number;
      value: number;
    }[];
  }[];
}

@Injectable()
export class DataNormalizeUseCase {
  public execute(data: RawDataLine[]): DataNormalized[] {
    const users = new Map<number, DataNormalized>();

    for (const line of data) {
      if (!users.has(line.externalUserId)) {
        users.set(line.externalUserId, {
          externalUserId: line.externalUserId,
          name: line.name,
          orders: [],
        });
      }

      const user = users.get(line.externalUserId);

      if (!user) {
        throw new Error(`User not found in line: ${line.externalUserId}`);
      }

      const order = user.orders.find(
        (order) => order.externalOrderId === line.externalOrderId,
      );

      if (!order) {
        user.orders.push({
          externalOrderId: line.externalOrderId,
          date: line.date,
          products: [
            {
              externalProductId: line.externalProductId,
              value: line.value,
            },
          ],
        });

        continue;
      }

      const product = order.products.find(
        (product) => product.externalProductId === line.externalProductId,
      );

      if (!product) {
        order.products.push({
          externalProductId: line.externalProductId,
          value: line.value,
        });
      }

      users.set(line.externalUserId, user);
    }

    return Array.from(users.values());
  }
}
