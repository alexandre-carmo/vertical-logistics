import { UserRepository } from '../repositories/user.repository';
import { Injectable } from '@nestjs/common';
import { DataNormalized } from './data-normalize';

@Injectable()
export class StoreNormalizedDataUseCase {
  constructor(private readonly userRepository: UserRepository) {}

  public async execute(data: DataNormalized[]) {
    for (const item of data) {
      const user = await this.userRepository.findUserDetails(
        item.externalUserId,
      );

      if (!user) {
        await this.userRepository.create({
          externalUserId: item.externalUserId,
          name: item.name,
        });
      }
    }
  }
}
