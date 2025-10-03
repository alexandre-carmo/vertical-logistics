import { CreateUserDto } from '@/dto/create-user.dto';
import { UserDetailsDto } from '@/dto/user-details.dto';

export interface OrderFilters {
  orderId?: number;
  startDate?: Date;
  endDate?: Date;
}

export abstract class UserRepository {
  abstract create(user: CreateUserDto): Promise<{ id: string }>;
  abstract findUserDetails(
    externalUserId: number,
  ): Promise<UserDetailsDto | null>;
  abstract findAllUsersWithOrders(
    page: number,
    filters?: OrderFilters,
  ): Promise<UserDetailsDto[]>;
}
