import { Injectable } from '@nestjs/common';
import { DataParseUseCase } from './data-parse';
import { DataNormalizeUseCase } from './data-normalize';
import { DataStoreUseCase } from './data-store';

@Injectable()
export class DataProcessUseCase {
  constructor(
    private dataParseUseCase: DataParseUseCase,
    private dataStoreUseCase: DataStoreUseCase,
    private dataNormalizeUseCase: DataNormalizeUseCase,
  ) {}

  public async execute(file: Express.Multer.File) {
    const fileContent = file.buffer.toString('utf-8');
    const data = fileContent.split('\n');

    if (data.length === 0) {
      throw new Error('No data found in file');
    }

    const parsedData = this.dataParseUseCase.execute(data);

    if (parsedData.length === 0) {
      throw new Error('No parsed data found in file');
    }

    const normalizedData = this.dataNormalizeUseCase.execute(parsedData);

    await this.dataStoreUseCase.execute(normalizedData);
  }
}
