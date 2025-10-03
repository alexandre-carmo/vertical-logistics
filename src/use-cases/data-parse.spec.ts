import { DataParseUseCase } from './data-parse';

let sut: DataParseUseCase;

describe('DataParserUtil', () => {
  beforeEach(() => {
    sut = new DataParseUseCase();
  });

  it('should be able to parse data', () => {
    const lines = [
      '0000000070                              Palmer Prosacco00000007530000000003     1836.7420210308',
      '0000000075                                  Bobbie Batz00000007980000000002     1578.5720211116',
      '0000000049                               Ken Wintheiser00000005230000000003      586.7420210903',
    ];

    const result = sut.execute(lines);

    expect(result).toEqual(
      expect.arrayContaining([
        expect.objectContaining({
          userId: '0000000070',
          name: 'Palmer Prosacco',
        }),
        expect.objectContaining({
          userId: '0000000075',
          name: 'Bobbie Batz',
        }),
        expect.objectContaining({
          userId: '0000000049',
          name: 'Ken Wintheiser',
        }),
      ]),
    );
  });
});
