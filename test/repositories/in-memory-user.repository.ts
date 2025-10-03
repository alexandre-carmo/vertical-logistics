import { CreateUserDto } from '@/dto/create-user.dto';
import { UserDetailsDto } from '@/dto/user-details.dto';
import { UserRepository } from '@/repositories/user.repository';

export class InMemoryUserRepository implements UserRepository {
  public users: UserDetailsDto[] = [];

  async create(user: CreateUserDto): Promise<void> {
    this.users.push({
      externalUserId: user.externalUserId,
      name: user.name,
      orders: [],
    });

    return Promise.resolve();
  }

  async findUserDetails(
    externalUserId: number,
  ): Promise<UserDetailsDto | null> {
    return Promise.resolve(
      this.users.find((user) => user.externalUserId === externalUserId) || null,
    );
  }
}
