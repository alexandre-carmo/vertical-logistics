import { Injectable } from '@nestjs/common';

export interface RawDataLine {
  userId: string;
  name: string;
  orderId: string;
  productId: string;
  value: number;
  date: string;
}

@Injectable()
export class DataParseUseCase {
  public execute(data: string[]): RawDataLine[] {
    const parsedData: RawDataLine[] = [];

    for (const line of data) {
      if (!line || line.trim().length === 0) continue;

      const userId = line.substring(0, 10).trim();

      const digitSequences = line.match(/\d{10}/g);

      if (!digitSequences || digitSequences.length < 3) continue;

      const orderId = digitSequences[1];
      const productId = digitSequences[2];

      const nameStart = 10;
      const nameEnd = line.indexOf(orderId);
      const name = line.substring(nameStart, nameEnd).trim();

      const valueDateMatch = line.match(/(\d+\.\d+)(\d{8})$/);

      if (!valueDateMatch) {
        throw new Error('Invalid line format: missing value or date');
      }

      // define value is in cents
      const value = Number(valueDateMatch[1]) * 100;
      const date = valueDateMatch[2];

      parsedData.push({
        userId,
        name,
        orderId,
        productId,
        value,
        date,
      });
    }

    return parsedData;
  }
}
