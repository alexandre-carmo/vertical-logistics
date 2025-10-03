import { CreateUserWithOrdersUseCase } from './create-user-with-orders';
import { DataNormalized } from './data-normalize';
import { InMemoryUserRepository } from '../../test/repositories/in-memory-user.repository';
import { InMemoryOrderRepository } from '../../test/repositories/in-memory-order.repository';
import { InMemoryProductRepository } from '../../test/repositories/in-memory-product.repository';

let sut: CreateUserWithOrdersUseCase;
let userRepository: InMemoryUserRepository;
let orderRepository: InMemoryOrderRepository;
let productRepository: InMemoryProductRepository;

describe('CreateUserWithOrders', () => {
  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    orderRepository = new InMemoryOrderRepository();
    productRepository = new InMemoryProductRepository();
    sut = new CreateUserWithOrdersUseCase(
      userRepository,
      orderRepository,
      productRepository,
    );
  });

  it('should be able to create user with orders and products', async () => {
    const dataNormalized: DataNormalized = {
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          externalOrderId: 753,
          date: new Date('2021-03-08'),
          products: [
            {
              externalProductId: 3,
              value: 183674,
            },
          ],
        },
      ],
    };

    await sut.execute(dataNormalized);

    expect(userRepository.users).toHaveLength(1);
    expect(userRepository.users[0]).toEqual(
      expect.objectContaining({
        externalUserId: 70,
        name: 'Palmer Prosacco',
      }),
    );

    expect(orderRepository.orders).toHaveLength(1);
    expect(orderRepository.orders[0]).toEqual(
      expect.objectContaining({
        externalOrderId: 753,
        date: new Date('2021-03-08'),
      }),
    );

    expect(productRepository.products).toHaveLength(1);
    expect(productRepository.products[0]).toEqual(
      expect.objectContaining({
        externalProductId: 3,
        value: 183674,
      }),
    );
  });

  it('should be able to create user with multiple orders', async () => {
    const dataNormalized: DataNormalized = {
      externalUserId: 49,
      name: 'Ken Wintheiser',
      orders: [
        {
          externalOrderId: 523,
          date: new Date('2021-09-03'),
          products: [
            {
              externalProductId: 3,
              value: 58674,
            },
          ],
        },
        {
          externalOrderId: 524,
          date: new Date('2021-09-03'),
          products: [
            {
              externalProductId: 4,
              value: 58674,
            },
          ],
        },
      ],
    };

    await sut.execute(dataNormalized);

    expect(userRepository.users).toHaveLength(1);
    expect(orderRepository.orders).toHaveLength(2);
    expect(productRepository.products).toHaveLength(2);

    expect(orderRepository.orders[0]).toEqual(
      expect.objectContaining({
        externalOrderId: 523,
        date: new Date('2021-09-03'),
      }),
    );

    expect(orderRepository.orders[1]).toEqual(
      expect.objectContaining({
        externalOrderId: 524,
        date: new Date('2021-09-03'),
      }),
    );
  });

  it('should be able to create user with order containing multiple products', async () => {
    const dataNormalized: DataNormalized = {
      externalUserId: 75,
      name: 'Bobbie Batz',
      orders: [
        {
          externalOrderId: 798,
          date: new Date('2021-11-16'),
          products: [
            {
              externalProductId: 2,
              value: 157857,
            },
            {
              externalProductId: 5,
              value: 50000,
            },
          ],
        },
      ],
    };

    await sut.execute(dataNormalized);

    expect(userRepository.users).toHaveLength(1);
    expect(orderRepository.orders).toHaveLength(1);
    expect(productRepository.products).toHaveLength(2);

    expect(productRepository.products[0]).toEqual(
      expect.objectContaining({
        externalProductId: 2,
        value: 157857,
      }),
    );

    expect(productRepository.products[1]).toEqual(
      expect.objectContaining({
        externalProductId: 5,
        value: 50000,
      }),
    );
  });

  it('should be able to create user with complex order structure', async () => {
    const dataNormalized: DataNormalized = {
      externalUserId: 100,
      name: 'Test User',
      orders: [
        {
          externalOrderId: 1001,
          date: new Date('2021-12-01'),
          products: [
            {
              externalProductId: 10,
              value: 100000,
            },
            {
              externalProductId: 11,
              value: 200000,
            },
          ],
        },
        {
          externalOrderId: 1002,
          date: new Date('2021-12-02'),
          products: [
            {
              externalProductId: 12,
              value: 300000,
            },
          ],
        },
      ],
    };

    await sut.execute(dataNormalized);

    expect(userRepository.users).toHaveLength(1);
    expect(orderRepository.orders).toHaveLength(2);
    expect(productRepository.products).toHaveLength(3);

    expect(userRepository.users[0]).toEqual(
      expect.objectContaining({
        externalUserId: 100,
        name: 'Test User',
      }),
    );

    expect(orderRepository.orders).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          externalOrderId: 1001,
          date: new Date('2021-12-01'),
        }),
        expect.objectContaining({
          externalOrderId: 1002,
          date: new Date('2021-12-02'),
        }),
      ]),
    );

    expect(productRepository.products).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          externalProductId: 10,
          value: 100000,
        }),
        expect.objectContaining({
          externalProductId: 11,
          value: 200000,
        }),
        expect.objectContaining({
          externalProductId: 12,
          value: 300000,
        }),
      ]),
    );
  });
});
