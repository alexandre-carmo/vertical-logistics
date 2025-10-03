import { Injectable } from '@nestjs/common';
import { UserRepository, OrderFilters } from '@/repositories/user.repository';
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

  async findAllUsersWithOrders(
    page: number,
    filters: OrderFilters,
  ): Promise<UserDetailsDto[]> {
    const orderWhere: Record<string, any> = {};
    const userWhere: Record<string, any> = {};
    const dateFilter: Record<string, any> = {};

    if ('orderId' in filters) {
      orderWhere.externalOrderId = filters.orderId;
    }

    if ('startDate' in filters || 'endDate' in filters) {
      if ('startDate' in filters) {
        dateFilter.gte = filters.startDate;
      }

      if ('endDate' in filters) {
        dateFilter.lte = filters.endDate;
      }

      orderWhere.date = dateFilter;
    }

    if (
      'orderId' in filters ||
      'startDate' in filters ||
      'endDate' in filters
    ) {
      userWhere.orders = {
        some: orderWhere,
      };
    }

    const users = await this.prisma.user.findMany({
      where: userWhere,
      include: {
        orders: {
          where: orderWhere,
          include: {
            products: true,
          },
          orderBy: {
            date: 'asc',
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
