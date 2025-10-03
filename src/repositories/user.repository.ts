import { CreateUserDto } from '@/dto/create-user.dto';
import { UserDetailsDto } from '@/dto/user-details.dto';

export abstract class UserRepository {
  abstract create(user: CreateUserDto): Promise<void>;
  abstract findUserDetails(
    externalUserId: number,
  ): Promise<UserDetailsDto | null>;
}
