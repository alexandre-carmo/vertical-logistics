import { CreateUserDto } from '@/dto/create-user.dto';
import { UserDetailsDto } from '@/dto/user-details.dto';
import { UserRepository, OrderFilters } from '@/repositories/user.repository';
import { randomUUID } from 'node:crypto';
export class InMemoryUserRepository implements UserRepository {
  public users: UserDetailsDto[] = [];

  async create(user: CreateUserDto): Promise<{ id: string }> {
    this.users.push({
      id: randomUUID(),
      externalUserId: user.externalUserId,
      name: user.name,
      orders: [],
    });

    return Promise.resolve({ id: randomUUID() });
  }

  async findUserDetails(
    externalUserId: number,
  ): Promise<UserDetailsDto | null> {
    return Promise.resolve(
      this.users.find((user) => user.externalUserId === externalUserId) || null,
    );
  }

  async findAllUsersWithOrders(
    page: number,
    filters?: OrderFilters,
  ): Promise<UserDetailsDto[]> {
    let filteredUsers = this.users;

    if (filters) {
      filteredUsers = filteredUsers.filter((user) => {
        if (
          filters.orderId &&
          user.orders.some((order) => order.externalOrderId === filters.orderId)
        ) {
          return true;
        }

        if (filters.startDate || filters.endDate) {
          return user.orders.some((order) => {
            const orderDate = new Date(order.date);
            if (filters.startDate && orderDate < filters.startDate)
              return false;
            if (filters.endDate && orderDate > filters.endDate) return false;
            return true;
          });
        }

        return true;
      });
    }

    const startIndex = (page - 1) * 25;
    const endIndex = startIndex + 25;
    return Promise.resolve(filteredUsers.slice(startIndex, endIndex));
  }
}
