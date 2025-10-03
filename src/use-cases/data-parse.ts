import { Injectable } from '@nestjs/common';

export interface RawDataLine {
  externalUserId: number;
  externalOrderId: number;
  externalProductId: number;
  name: string;
  value: number;
  date: Date;
}

@Injectable()
export class DataParseUseCase {
  public execute(data: string[]): RawDataLine[] {
    const parsedData: RawDataLine[] = [];

    for (const line of data) {
      if (!line || line.trim().length === 0) continue;

      const externalUserId = line.substring(0, 10).trim();

      const digitSequences = line.match(/\d{10}/g);

      if (!digitSequences || digitSequences.length < 3) continue;

      const externalOrderId = digitSequences[1];
      const externalProductId = digitSequences[2];

      const nameStart = 10;
      const nameEnd = line.indexOf(externalOrderId);
      const name = line.substring(nameStart, nameEnd).trim();

      const valueDateMatch = line.match(/(\d+\.\d+)(\d{8})$/);

      if (!valueDateMatch) {
        throw new Error(`Value date not match or not found in line: ${line}`);
      }

      // define value is in cents
      const value = Number(valueDateMatch[1]) * 100;
      const date = valueDateMatch[2].replace(
        /(\d{4})(\d{2})(\d{2})/,
        '$1-$2-$3',
      );

      parsedData.push({
        externalUserId: Number(externalUserId),
        externalOrderId: Number(externalOrderId),
        externalProductId: Number(externalProductId),
        name,
        value,
        date: new Date(date),
      });
    }

    return parsedData;
  }
}
