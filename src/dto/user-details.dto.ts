export interface UserDetailsDto {
  id: string;
  externalUserId: number;
  name: string;
  orders: {
    id: string;
    externalOrderId: number;
    date: Date;
    products: {
      id: string;
      externalProductId: number;
      value: number;
    }[];
  }[];
}
