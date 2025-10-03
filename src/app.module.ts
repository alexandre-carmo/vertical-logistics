import { Module } from '@nestjs/common';
import { DataController } from './data.controller';
import { DatabaseModule } from './database/database.module';

@Module({
  imports: [DatabaseModule],
  controllers: [DataController],
  providers: [],
})
export class AppModule {}
