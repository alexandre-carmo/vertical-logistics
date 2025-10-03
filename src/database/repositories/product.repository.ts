import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { ProductRepository } from '@/repositories/product.repository';
import { CreateProductDto } from '@/dto/create-product.dto';

@Injectable()
export class PrismaProductRepository implements ProductRepository {
  constructor(private prisma: PrismaService) {}

  async create(product: CreateProductDto): Promise<void> {
    await this.prisma.product.create({
      data: {
        value: product.value,
        externalProductId: product.externalProductId,
        orderId: product.orderId,
      },
    });
  }
}
