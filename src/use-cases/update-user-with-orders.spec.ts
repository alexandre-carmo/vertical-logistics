import { UpdateUserWithOrdersUseCase } from './update-user-with-orders';
import { DataNormalized } from './data-normalize';
import { UserDetailsDto } from '../dto/user-details.dto';
import { InMemoryOrderRepository } from '../../test/repositories/in-memory-order.repository';
import { InMemoryProductRepository } from '../../test/repositories/in-memory-product.repository';

let sut: UpdateUserWithOrdersUseCase;
let orderRepository: InMemoryOrderRepository;
let productRepository: InMemoryProductRepository;

describe('UpdateUserWithOrders', () => {
  beforeEach(() => {
    orderRepository = new InMemoryOrderRepository();
    productRepository = new InMemoryProductRepository();
    sut = new UpdateUserWithOrdersUseCase(orderRepository, productRepository);
  });

  it('should be able to add new order to existing user', async () => {
    const existingUser: UserDetailsDto = {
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

    const newData: DataNormalized = {
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          externalOrderId: 754,
          date: new Date('2021-03-09'),
          products: [
            {
              externalProductId: 4,
              value: 200000,
            },
          ],
        },
      ],
    };

    await sut.execute(existingUser, newData);

    expect(orderRepository.orders).toHaveLength(1);
    expect(productRepository.products).toHaveLength(1);

    const newOrder = orderRepository.orders.find(
      (order) => order.externalOrderId === 754,
    );
    expect(newOrder).toBeDefined();
    expect(newOrder?.date).toEqual(new Date('2021-03-09'));

    const newProduct = productRepository.products.find(
      (product) => product.externalProductId === 4,
    );
    expect(newProduct).toBeDefined();
    expect(newProduct?.value).toBe(200000);
  });

  it('should be able to add new products to existing order', async () => {
    const existingUser: UserDetailsDto = {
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

    const newData: DataNormalized = {
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          externalOrderId: 753,
          date: new Date('2021-03-08'),
          products: [
            {
              externalProductId: 5,
              value: 100000,
            },
          ],
        },
      ],
    };

    await sut.execute(existingUser, newData);

    expect(orderRepository.orders).toHaveLength(0);
    expect(productRepository.products).toHaveLength(1);

    const newProduct = productRepository.products.find(
      (product) => product.externalProductId === 5,
    );

    expect(newProduct).toBeDefined();
    expect(newProduct?.value).toBe(100000);
  });

  it('should be able to add multiple orders and products to existing user', async () => {
    const existingUser: UserDetailsDto = {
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

    const newData: DataNormalized = {
      externalUserId: 70,
      name: 'Palmer Prosacco',
      orders: [
        {
          externalOrderId: 754,
          date: new Date('2021-03-09'),
          products: [
            {
              externalProductId: 4,
              value: 200000,
            },
            {
              externalProductId: 5,
              value: 150000,
            },
          ],
        },
        {
          externalOrderId: 755,
          date: new Date('2021-03-10'),
          products: [
            {
              externalProductId: 6,
              value: 300000,
            },
          ],
        },
      ],
    };

    await sut.execute(existingUser, newData);

    expect(orderRepository.orders).toHaveLength(2);
    expect(productRepository.products).toHaveLength(3);

    const order754 = orderRepository.orders.find(
      (order) => order.externalOrderId === 754,
    );
    const order755 = orderRepository.orders.find(
      (order) => order.externalOrderId === 755,
    );

    expect(order754).toBeDefined();
    expect(order755).toBeDefined();

    const product4 = productRepository.products.find(
      (product) => product.externalProductId === 4,
    );
    const product5 = productRepository.products.find(
      (product) => product.externalProductId === 5,
    );
    const product6 = productRepository.products.find(
      (product) => product.externalProductId === 6,
    );

    expect(product4).toBeDefined();
    expect(product5).toBeDefined();
    expect(product6).toBeDefined();
  });
});
