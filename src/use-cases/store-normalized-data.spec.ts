import { InMemoryUserRepository } from 'test/repositories/in-memory-user.repository';
import { StoreNormalizedDataUseCase } from './store-normalized-data';
import { DataNormalized } from './data-normalize';

let sut: StoreNormalizedDataUseCase;
let userRepository: InMemoryUserRepository;

describe('StoreNormalizedData', () => {
  beforeEach(() => {
    userRepository = new InMemoryUserRepository();

    sut = new StoreNormalizedDataUseCase(userRepository);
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
  });
});
