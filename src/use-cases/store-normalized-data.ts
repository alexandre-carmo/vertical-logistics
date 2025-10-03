import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';
import { UserRepository } from '../repositories/user.repository';
import { CreateUserWithOrdersUseCase } from './create-user-with-orders';
import { UpdateUserWithOrdersUseCase } from './update-user-with-orders';

@Injectable()
export class StoreNormalizedDataUseCase {
  constructor(
    private userRepository: UserRepository,
    private createUserWithOrdersUseCase: CreateUserWithOrdersUseCase,
    private updateUserWithOrdersUseCase: UpdateUserWithOrdersUseCase,
  ) {}

  public async execute(data: DataNormalized[]) {
    for (const item of data) {
      const user = await this.userRepository.findUserDetails(
        item.externalUserId,
      );

      if (!user) {
        await this.createUserWithOrdersUseCase.execute(item);
        continue;
      }

      await this.updateUserWithOrdersUseCase.execute(user, item);
    }
  }
}
