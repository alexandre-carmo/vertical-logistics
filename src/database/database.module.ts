import { Module } from '@nestjs/common';
import { PrismaService } from './prisma/prisma.service';
import { OrderRepository } from '../repositories/order.repository';
import { ProductRepository } from '../repositories/product.repository';
import { UserRepository } from '../repositories/user.repository';
import { PrismaOrderRepository } from './repositories/order.repository';
import { PrismaProductRepository } from './repositories/product.repository';
import { PrismaUserRepository } from './repositories/user.repository';

@Module({
  imports: [],
  providers: [
    PrismaService,
    {
      provide: UserRepository,
      useClass: PrismaUserRepository,
    },
    {
      provide: OrderRepository,
      useClass: PrismaOrderRepository,
    },
    {
      provide: ProductRepository,
      useClass: PrismaProductRepository,
    },
  ],
  exports: [PrismaService, UserRepository, OrderRepository, ProductRepository],
})
export class DatabaseModule {}
