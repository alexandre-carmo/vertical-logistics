import { CreateProductDto } from '@/dto/create-product.dto';
import { ProductRepository } from '@/repositories/product.repository';

export class InMemoryProductRepository implements ProductRepository {
  public products: CreateProductDto[] = [];

  async create(product: CreateProductDto): Promise<void> {
    this.products.push(product);

    return Promise.resolve();
  }
}
