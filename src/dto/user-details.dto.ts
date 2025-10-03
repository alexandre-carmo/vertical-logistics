export interface UserDetailsDto {
  userId: number;
  name: string;
  orders: {
    orderId: number;
    date: Date;
    products: {
      productId: number;
      value: number;
    }[];
  }[];
}
