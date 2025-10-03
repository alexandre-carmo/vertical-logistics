import { DataProcessUseCase } from './data-process';
import { DataParseUseCase } from './data-parse';
import { DataNormalizeUseCase } from './data-normalize';
import { DataStoreUseCase } from './data-store';
import { InMemoryUserRepository } from 'test/repositories/in-memory-user.repository';
import { InMemoryProductRepository } from 'test/repositories/in-memory-product.repository';
import { InMemoryOrderRepository } from 'test/repositories/in-memory-order.repository';
import { UpdateUserWithOrdersUseCase } from './update-user-with-orders';
import { CreateUserWithOrdersUseCase } from './create-user-with-orders';

let sut: DataProcessUseCase;
let userRepository: InMemoryUserRepository;
let orderRepository: InMemoryOrderRepository;
let productRepository: InMemoryProductRepository;
let createUserWithOrdersUseCase: CreateUserWithOrdersUseCase;
let updateUserWithOrdersUseCase: UpdateUserWithOrdersUseCase;

let dataParseUseCase: DataParseUseCase;
let dataNormalizeUseCase: DataNormalizeUseCase;
let dataStoreUseCase: DataStoreUseCase;

const mockFile: Express.Multer.File = {
  buffer: Buffer.from(
    '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
  ),
} as Express.Multer.File;

describe('DataProcess', () => {
  beforeEach(() => {
    dataParseUseCase = new DataParseUseCase();
    dataNormalizeUseCase = new DataNormalizeUseCase();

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

    dataStoreUseCase = new DataStoreUseCase(
      userRepository,
      createUserWithOrdersUseCase,
      updateUserWithOrdersUseCase,
    );

    sut = new DataProcessUseCase(
      dataParseUseCase,
      dataStoreUseCase,
      dataNormalizeUseCase,
    );
  });

  it('should process file successfully', async () => {
    const executeSpy = vi
      .spyOn(dataStoreUseCase, 'execute')
      .mockResolvedValue(undefined);

    await sut.execute(mockFile);

    expect(executeSpy).toHaveBeenCalledTimes(1);
    expect(executeSpy).toHaveBeenCalledWith(
      expect.arrayContaining([
        expect.objectContaining({
          externalUserId: 70,
          name: 'Palmer Prosacco',
        }),
      ]),
    );
  });

  it('should throw error for empty file', async () => {
    const emptyMockFile: Express.Multer.File = {
      buffer: Buffer.from(''),
    } as Express.Multer.File;

    await expect(sut.execute(emptyMockFile)).rejects.toThrow(
      'No parsed data found in file',
    );
  });
});
