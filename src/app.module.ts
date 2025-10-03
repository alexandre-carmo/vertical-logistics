import { Module } from '@nestjs/common';
import { DataController } from './controllers/data.controller';
import { DatabaseModule } from './database/database.module';
import { DataProcessUseCase } from './use-cases/data-process';
import { DataParseUseCase } from './use-cases/data-parse';
import { DataStoreUseCase } from './use-cases/data-store';
import { DataNormalizeUseCase } from './use-cases/data-normalize';
import { CreateUserWithOrdersUseCase } from './use-cases/create-user-with-orders';
import { UpdateUserWithOrdersUseCase } from './use-cases/update-user-with-orders';
import { OrderController } from './controllers/order.controller';
import { FetchOrdersByUsersUseCase } from './use-cases/fetch-orders-by-users';

@Module({
  imports: [DatabaseModule],
  controllers: [DataController, OrderController],
  providers: [
    DataParseUseCase,
    DataStoreUseCase,
    DataNormalizeUseCase,
    DataProcessUseCase,
    CreateUserWithOrdersUseCase,
    UpdateUserWithOrdersUseCase,
    FetchOrdersByUsersUseCase,
  ],
})
export class AppModule {}
