import { FetchOrdersByUsersUseCase } from './fetch-orders-by-users';
import { InMemoryUserRepository } from '../../test/repositories/in-memory-user.repository';
import { UserDetailsDto } from '@/dto/user-details.dto';

let sut: FetchOrdersByUsersUseCase;
let userRepository: InMemoryUserRepository;

describe('FetchOrdersByUsers', () => {
  beforeEach(() => {
    userRepository = new InMemoryUserRepository();
    sut = new FetchOrdersByUsersUseCase(userRepository);
  });

  it('should be able to fetch users with pagination', async () => {
    for (let i = 1; i <= 30; i++) {
      const mockUser: UserDetailsDto = {
        id: `user-${i}`,
        externalUserId: i,
        name: `User ${i}`,
        orders: [
          {
            id: `order-${i}`,
            externalOrderId: i * 100,
            date: new Date('2021-01-01'),
            products: [
              {
                id: `product-${i}`,
                externalProductId: i,
                value: 10000,
              },
            ],
          },
        ],
      };
      userRepository.users.push(mockUser);
    }

    const result = await sut.execute(1);

    expect(result).toHaveLength(25);
    expect(result[0].user_id).toBe(1);
  });

  it('should be able to fetch users with multiple orders', async () => {
    const mockUser: UserDetailsDto = {
      id: 'user-1',
      externalUserId: 49,
      name: 'Ken Wintheiser',
      orders: [
        {
          id: 'order-1',
          externalOrderId: 523,
          date: new Date('2021-09-03T12:00:00Z'),
          products: [
            {
              id: 'product-1',
              externalProductId: 3,
              value: 58674,
            },
          ],
        },
        {
          id: 'order-2',
          externalOrderId: 524,
          date: new Date('2021-09-03T12:00:00Z'),
          products: [
            {
              id: 'product-2',
              externalProductId: 4,
              value: 58674,
            },
          ],
        },
      ],
    };

    userRepository.users.push(mockUser);

    const result = await sut.execute();

    expect(result).toHaveLength(1);
    expect(result[0].orders).toHaveLength(2);
    expect(result[0].orders[0]).toEqual({
      order_id: 523,
      total: 586.74,
      date: '2021-09-03',
      products: [
        {
          product_id: 3,
          value: 586.74,
        },
      ],
    });
    expect(result[0].orders[1]).toEqual({
      order_id: 524,
      total: 586.74,
      date: '2021-09-03',
      products: [
        {
          product_id: 4,
          value: 586.74,
        },
      ],
    });
  });

  it('should be able to fetch users with orders containing multiple products', async () => {
    const mockUser: UserDetailsDto = {
      id: 'user-1',
      externalUserId: 75,
      name: 'Bobbie Batz',
      orders: [
        {
          id: 'order-1',
          externalOrderId: 798,
          date: new Date('2021-11-16T12:00:00Z'),
          products: [
            {
              id: 'product-1',
              externalProductId: 2,
              value: 157857,
            },
            {
              id: 'product-2',
              externalProductId: 5,
              value: 50000,
            },
          ],
        },
      ],
    };

    userRepository.users.push(mockUser);

    const result = await sut.execute();

    expect(result).toHaveLength(1);
    expect(result[0].orders[0].products).toHaveLength(2);
    expect(result[0].orders[0].total).toBe(2078.57); // 1578.57 + 500.00
    expect(result[0].orders[0].products).toEqual([
      {
        product_id: 2,
        value: 1578.57,
      },
      {
        product_id: 5,
        value: 500,
      },
    ]);
  });

  it('should be able to fetch users with orderId filter', async () => {
    const mockUser1: UserDetailsDto = {
      id: 'user-1',
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          id: 'order-1',
          externalOrderId: 753,
          date: new Date('2021-03-08'),
          products: [
            {
              id: 'product-1',
              externalProductId: 3,
              value: 183674,
            },
          ],
        },
      ],
    };

    const mockUser2: UserDetailsDto = {
      id: 'user-2',
      externalUserId: 75,
      name: 'Bobbie Batz',
      orders: [
        {
          id: 'order-2',
          externalOrderId: 798,
          date: new Date('2021-11-16T12:00:00Z'),
          products: [
            {
              id: 'product-2',
              externalProductId: 2,
              value: 157857,
            },
          ],
        },
      ],
    };

    userRepository.users.push(mockUser1, mockUser2);

    const result = await sut.execute(1, { orderId: 753 });

    expect(result).toHaveLength(2);
    expect(result[0].user_id).toBe(70);
    expect(result[0].orders[0].order_id).toBe(753);
  });

  it('should be able to fetch users with date range filter', async () => {
    const mockUser1: UserDetailsDto = {
      id: 'user-1',
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          id: 'order-1',
          externalOrderId: 753,
          date: new Date('2021-03-08'),
          products: [
            {
              id: 'product-1',
              externalProductId: 3,
              value: 183674,
            },
          ],
        },
      ],
    };

    const mockUser2: UserDetailsDto = {
      id: 'user-2',
      externalUserId: 75,
      name: 'Bobbie Batz',
      orders: [
        {
          id: 'order-2',
          externalOrderId: 798,
          date: new Date('2021-11-16T12:00:00Z'),
          products: [
            {
              id: 'product-2',
              externalProductId: 2,
              value: 157857,
            },
          ],
        },
      ],
    };

    userRepository.users.push(mockUser1, mockUser2);

    const result = await sut.execute(1, {
      startDate: new Date('2021-01-01T00:00:00Z'),
      endDate: new Date('2021-06-30T23:59:59Z'),
    });

    expect(result).toHaveLength(1);
    expect(result[0].user_id).toBe(70);
    expect(result[0].orders[0].date).toBe('2021-03-07');
  });

  it('should be able to fetch users with startDate filter only', async () => {
    const mockUser1: UserDetailsDto = {
      id: 'user-1',
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          id: 'order-1',
          externalOrderId: 753,
          date: new Date('2021-03-08'),
          products: [
            {
              id: 'product-1',
              externalProductId: 3,
              value: 183674,
            },
          ],
        },
      ],
    };

    const mockUser2: UserDetailsDto = {
      id: 'user-2',
      externalUserId: 75,
      name: 'Bobbie Batz',
      orders: [
        {
          id: 'order-2',
          externalOrderId: 798,
          date: new Date('2021-11-16T12:00:00Z'),
          products: [
            {
              id: 'product-2',
              externalProductId: 2,
              value: 157857,
            },
          ],
        },
      ],
    };

    userRepository.users.push(mockUser1, mockUser2);

    const result = await sut.execute(1, {
      startDate: new Date('2021-10-01T00:00:00Z'),
    });

    expect(result).toHaveLength(1);
    expect(result[0].user_id).toBe(75);
    expect(result[0].orders[0].date).toBe('2021-11-16');
  });
});
