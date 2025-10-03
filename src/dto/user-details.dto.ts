export interface UserDetailsDto {
  externalUserId: number;
  name: string;
  orders: {
    externalOrderId: number;
    date: Date;
    products: {
      externalProductId: number;
      value: number;
    }[];
  }[];
}
