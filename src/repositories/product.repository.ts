import { CreateProductDto } from '@/dto/create-product.dto';

export abstract class ProductRepository {
  abstract create(product: CreateProductDto): Promise<void>;
}
