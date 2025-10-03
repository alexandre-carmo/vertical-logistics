import { UserRepository } from '../repositories/user.repository';
import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';

@Injectable()
export class StoreNormalizedDataUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  public async execute(data: DataNormalized[]) {
    for (const item of data) {
      const user = await this.userRepository.findUserDetails(item.userId);

      if (!user) {
        await this.userRepository.create({
          userId: item.userId,
          name: item.name,
        });
      }
    }
  }
}
