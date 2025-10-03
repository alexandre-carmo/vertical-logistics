import { DataStoreUseCase } from './data-store';
import { DataNormalized } from './data-normalize';

import { InMemoryUserRepository } from 'test/repositories/in-memory-user.repository';
import { InMemoryOrderRepository } from 'test/repositories/in-memory-order.repository';
import { CreateUserWithOrdersUseCase } from './create-user-with-orders';
import { UpdateUserWithOrdersUseCase } from './update-user-with-orders';
import { InMemoryProductRepository } from 'test/repositories/in-memory-product.repository';

let sut: DataStoreUseCase;
let userRepository: InMemoryUserRepository;
let orderRepository: InMemoryOrderRepository;
let productRepository: InMemoryProductRepository;
let createUserWithOrdersUseCase: CreateUserWithOrdersUseCase;
let updateUserWithOrdersUseCase: UpdateUserWithOrdersUseCase;

describe('StoreNormalizedData', () => {
  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    orderRepository = new InMemoryOrderRepository();
    productRepository = new InMemoryProductRepository();

    createUserWithOrdersUseCase = new CreateUserWithOrdersUseCase(
      userRepository,
      orderRepository,
      productRepository,
    );
    updateUserWithOrdersUseCase = new UpdateUserWithOrdersUseCase(
      orderRepository,
      productRepository,
    );

    sut = new DataStoreUseCase(
      userRepository,
      createUserWithOrdersUseCase,
      updateUserWithOrdersUseCase,
    );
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

  it('should update existing user with new orders', async () => {
    const initialData: DataNormalized[] = [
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
            ],
          },
        ],
      },
    ];

    await sut.execute(initialData);

    const updateData: DataNormalized[] = [
      {
        externalUserId: 1,
        name: 'Palmer Prosacco',
        orders: [
          {
            externalOrderId: 2,
            date: new Date('2021-01-02'),
            products: [
              {
                externalProductId: 3,
                value: 300,
              },
            ],
          },
        ],
      },
    ];

    await sut.execute(updateData);

    const user = userRepository.users.find((user) => user.externalUserId === 1);
    expect(user).toBeDefined();
    expect(user?.name).toBe('Palmer Prosacco');

    expect(orderRepository.orders).toHaveLength(2);

    const order1 = orderRepository.orders.find(
      (order) => order.externalOrderId === 1,
    );
    const order2 = orderRepository.orders.find(
      (order) => order.externalOrderId === 2,
    );

    expect(order1).toBeDefined();
    expect(order2).toBeDefined();
    expect(order2?.date).toEqual(new Date('2021-01-02'));
  });
});
