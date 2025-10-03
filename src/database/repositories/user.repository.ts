import { Injectable } from '@nestjs/common';
import { UserRepository } from '@/repositories/user.repository';
import { CreateUserDto } from '@/dto/create-user.dto';
import { UserDetailsDto } from '@/dto/user-details.dto';
import { PrismaService } from '../prisma/prisma.service';

@Injectable()
export class PrismaUserRepository implements UserRepository {
  constructor(private prisma: PrismaService) {}

  async create(data: CreateUserDto): Promise<{ id: string }> {
    const user = await this.prisma.user.create({
      data: {
        name: data.name,
        externalUserId: data.externalUserId,
      },
    });

    return { id: user.id };
  }

  async findUserDetails(
    externalUserId: number,
  ): Promise<UserDetailsDto | null> {
    const user = await this.prisma.user.findFirst({
      where: {
        externalUserId: externalUserId,
      },
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
    });

    if (!user) return null;

    return {
      id: user.id,
      externalUserId: user.externalUserId,
      name: user.name,
      orders: user.orders.map((order) => ({
        id: order.id,
        externalOrderId: order.externalOrderId,
        date: order.date,
        products: order.products.map((product) => ({
          id: product.id,
          externalProductId: product.externalProductId,
          value: product.value,
        })),
      })),
    };
  }

  async findAllUsersWithOrders(page: number): Promise<UserDetailsDto[]> {
    const users = await this.prisma.user.findMany({
      include: {
        orders: {
          include: {
            products: true,
          },
        },
      },
      skip: (page - 1) * 25,
      take: 25,
    });

    if (!users.length) return [];

    return users.map((user) => ({
      id: user.id,
      externalUserId: user.externalUserId,
      name: user.name,
      orders: user.orders.map((order) => ({
        id: order.id,
        externalOrderId: order.externalOrderId,
        date: order.date,
        products: order.products.map((product) => ({
          id: product.id,
          externalProductId: product.externalProductId,
          value: product.value,
        })),
      })),
    }));
  }
}
