import { DataNormalizeUseCase } from './data-normalize';
import { DataParseUseCase } from './data-parse';

let sut: DataNormalizeUseCase;
let dataParse: DataParseUseCase;

describe('DataNormalize', () => {
  beforeEach(() => {
    sut = new DataNormalizeUseCase();
    dataParse = new DataParseUseCase();
  });

  it('should be able to normalize data correctly with multiple orders', () => {
    const data = [
      '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
      '0000000075                                  Bobbie Batz00000007980000000002     1578.5720211116',
      '0000000049                               Ken Wintheiser00000005230000000003      586.7420210903',
      '0000000049                               Ken Wintheiser00000005230000000004      586.7420210903',
    ];

    const result = sut.execute(dataParse.execute(data));

    expect(result).toHaveLength(3);
    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          externalUserId: 70,
          name: 'Palmer Prosacco',
        }),
        expect.objectContaining({
          externalUserId: 75,
          name: 'Bobbie Batz',
        }),
        expect.objectContaining({
          externalUserId: 49,
          name: 'Ken Wintheiser',
        }),
      ]),
    );

    const user = result.find((user) => user.externalUserId === 70);
    expect(user).toBeDefined();
    expect(user?.orders).toHaveLength(1);
  });
});
