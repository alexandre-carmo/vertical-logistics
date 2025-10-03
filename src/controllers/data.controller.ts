import {
  Controller,
  HttpException,
  HttpStatus,
  Post,
  UploadedFile,
  UseInterceptors,
} from '@nestjs/common';
import { FileInterceptor } from '@nestjs/platform-express';
import { DataProcessUseCase } from '@/use-cases/data-process';

@Controller('data')
export class DataController {
  constructor(private dataProcessUseCase: DataProcessUseCase) {}

  @Post('process')
  @UseInterceptors(FileInterceptor('file'))
  async processData(@UploadedFile() file: Express.Multer.File) {
    try {
      if (!file) {
        throw new HttpException('Arquivo não enviado', HttpStatus.BAD_REQUEST);
      }

      const result = await this.dataProcessUseCase.execute(file);

      return {
        success: true,
        message: 'Data processed successfully',
        data: result,
      };
    } catch (error: unknown) {
      if (error instanceof Error) {
        throw new HttpException(error.message, HttpStatus.BAD_REQUEST);
      }

      throw new HttpException('Error processing data', HttpStatus.BAD_REQUEST);
    }
  }
}
