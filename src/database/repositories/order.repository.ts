import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { OrderRepository } from '@/repositories/order.repository';
import { CreateOrderDto } from '@/dto/create-order.dto';

@Injectable()
export class PrismaOrderRepository implements OrderRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateOrderDto): Promise<{ id: string }> {
    const order = await this.prisma.order.create({
      data: {
        date: data.date,
        externalOrderId: data.externalOrderId,
        userId: data.userId,
      },
    });

    return { id: order.id };
  }
}
