import { StoreNormalizedDataUseCase } from './store-normalized-data';
import { DataNormalized } from './data-normalize';

import { InMemoryUserRepository } from 'test/repositories/in-memory-user.repository';
import { InMemoryOrderRepository } from 'test/repositories/in-memory-order.repository';

let sut: StoreNormalizedDataUseCase;
let userRepository: InMemoryUserRepository;
let orderRepository: InMemoryOrderRepository;

describe('StoreNormalizedData', () => {
  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    orderRepository = new InMemoryOrderRepository();

    sut = new StoreNormalizedDataUseCase(userRepository, orderRepository);
  });

  it('should store the data', async () => {
    const data: DataNormalized[] = [
      {
        externalUserId: 1,
        name: 'Palmer Prosacco',
        orders: [
          {
            externalOrderId: 1,
            date: new Date('2021-01-01'),
            products: [
              {
                externalProductId: 1,
                value: 100,
              },
              {
                externalProductId: 2,
                value: 200,
              },
            ],
          },
        ],
      },
    ];

    await sut.execute(data);

    const users = userRepository.users.find(
      (user) => user.externalUserId === 1,
    );
    expect(users).toBeDefined();
    expect(users?.externalUserId).toBe(1);
    expect(users?.name).toBe('Palmer Prosacco');

    const orders = orderRepository.orders.find(
      (order) => order.externalOrderId === 1,
    );
    expect(orders).toBeDefined();
    expect(orders?.externalOrderId).toBe(1);
    expect(orders?.date).toEqual(new Date('2021-01-01'));
  });
});
