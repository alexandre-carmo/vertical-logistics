import { Test, TestingModule } from '@nestjs/testing';
import { DataProcessUseCase } from '../../src/use-cases/data-process';
import { DataParseUseCase } from '../../src/use-cases/data-parse';
import { DataNormalizeUseCase } from '../../src/use-cases/data-normalize';
import { DataStoreUseCase } from '../../src/use-cases/data-store';
import { CreateUserWithOrdersUseCase } from '../../src/use-cases/create-user-with-orders';
import { UpdateUserWithOrdersUseCase } from '../../src/use-cases/update-user-with-orders';
import { FetchOrdersByUsersUseCase } from '../../src/use-cases/fetch-orders-by-users';
import { DatabaseModule } from '../../src/database/database.module';
import { PrismaService } from '../../src/database/prisma/prisma.service';

const mockFile: Express.Multer.File = {
  originalname: 'test.txt',
  encoding: '7bit',
  mimetype: 'text/plain',
  buffer: Buffer.from(
    '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
  ),
  size: 0,
} as Express.Multer.File;

describe('DataProcess (e2e)', () => {
  let app: TestingModule;
  let dataProcessUseCase: DataProcessUseCase;
  let prismaService: PrismaService;

  beforeAll(async () => {
    app = await Test.createTestingModule({
      imports: [DatabaseModule],
      providers: [
        DataParseUseCase,
        DataNormalizeUseCase,
        DataStoreUseCase,
        DataProcessUseCase,
        CreateUserWithOrdersUseCase,
        UpdateUserWithOrdersUseCase,
        FetchOrdersByUsersUseCase,
      ],
    }).compile();

    dataProcessUseCase = app.get<DataProcessUseCase>(DataProcessUseCase);
    prismaService = app.get<PrismaService>(PrismaService);
  });

  beforeEach(async () => {
    await prismaService.product.deleteMany();
    await prismaService.order.deleteMany();
    await prismaService.user.deleteMany();
  });

  afterAll(async () => {
    await app.close();
  });

  it('should process file and create user with orders', async () => {
    await dataProcessUseCase.execute(mockFile);

    // Verify user was created
    const user = await prismaService.user.findFirst({
      where: { externalUserId: 70 },
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
    });

    expect(user).toBeDefined();
    expect(user?.name).toBe('Palmer Prosacco');
    expect(user?.externalUserId).toBe(70);
    expect(user?.orders).toHaveLength(1);
    expect(user?.orders[0].externalOrderId).toBe(753);
    expect(user?.orders[0].products).toHaveLength(1);
    expect(user?.orders[0].products[0].externalProductId).toBe(3);
    expect(user?.orders[0].products[0].value).toBe(183674);
  });

  it('should process file with multiple orders for same user', async () => {
    const fileContent = [
      '0000000049                               Ken Wintheiser00000005230000000003      586.7420210903',
      '0000000049                               Ken Wintheiser00000005240000000004      586.7420210903',
    ].join('\n');

    mockFile.buffer = Buffer.from(fileContent);
    await dataProcessUseCase.execute(mockFile);

    // Verify user was created with multiple orders
    const user = await prismaService.user.findFirst({
      where: { externalUserId: 49 },
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
    });

    expect(user).toBeDefined();
    expect(user?.name).toBe('Ken Wintheiser');
    expect(user?.externalUserId).toBe(49);
    expect(user?.orders).toHaveLength(2);

    const order523 = user?.orders.find(
      (order) => order.externalOrderId === 523,
    );
    const order524 = user?.orders.find(
      (order) => order.externalOrderId === 524,
    );

    expect(order523).toBeDefined();
    expect(order524).toBeDefined();
    expect(order523?.products).toHaveLength(1);
    expect(order524?.products).toHaveLength(1);
  });

  it('should process file with multiple users', async () => {
    const fileContent = [
      '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
      '0000000075                                  Bobbie Batz00000007980000000002     1578.5720211116',
    ].join('\n');

    mockFile.buffer = Buffer.from(fileContent);
    await dataProcessUseCase.execute(mockFile);

    // Verify both users were created
    const users = await prismaService.user.findMany({
      where: {
        externalUserId: {
          in: [70, 75],
        },
      },
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
    });

    expect(users).toHaveLength(2);

    const palmer = users.find((user) => user.externalUserId === 70);
    const bobbie = users.find((user) => user.externalUserId === 75);

    expect(palmer).toBeDefined();
    expect(palmer?.name).toBe('Palmer Prosacco');
    expect(palmer?.orders).toHaveLength(1);

    expect(bobbie).toBeDefined();
    expect(bobbie?.name).toBe('Bobbie Batz');
    expect(bobbie?.orders).toHaveLength(1);
  });

  it('should throw error for empty file', async () => {
    mockFile.buffer = Buffer.from('');
    await expect(dataProcessUseCase.execute(mockFile)).rejects.toThrow(
      'No data found in file',
    );
  });

  it('should throw error for file with only empty lines', async () => {
    mockFile.buffer = Buffer.from('\n\n\n');
    await expect(dataProcessUseCase.execute(mockFile)).rejects.toThrow(
      'No data found in file',
    );
  });

  it('should handle file with empty lines', async () => {
    const fileContent = [
      '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
      '',
      '0000000075                                  Bobbie Batz00000007980000000002     1578.5720211116',
      '',
    ].join('\n');

    mockFile.buffer = Buffer.from(fileContent);
    await dataProcessUseCase.execute(mockFile);

    const users = await prismaService.user.findMany({
      where: {
        externalUserId: {
          in: [70, 75],
        },
      },
    });

    expect(users).toHaveLength(2);
  });

  it('should process complex file with multiple users and orders', async () => {
    const fileContent = [
      '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
      '0000000075                                  Bobbie Batz00000007980000000002     1578.5720211116',
      '0000000049                               Ken Wintheiser00000005230000000003      586.7420210903',
      '0000000049                               Ken Wintheiser00000005240000000004      586.7420210903',
    ].join('\n');

    mockFile.buffer = Buffer.from(fileContent);
    await dataProcessUseCase.execute(mockFile);

    const users = await prismaService.user.findMany({
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
    });

    expect(users).toHaveLength(3);

    const palmer = users.find((user) => user.externalUserId === 70);
    const bobbie = users.find((user) => user.externalUserId === 75);
    const ken = users.find((user) => user.externalUserId === 49);

    expect(palmer?.orders).toHaveLength(1);
    expect(bobbie?.orders).toHaveLength(1);
    expect(ken?.orders).toHaveLength(2);

    const totalProducts = await prismaService.product.count();
    expect(totalProducts).toBe(4);
  });
});
