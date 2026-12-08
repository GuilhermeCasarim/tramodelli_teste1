//formato dos dados recebidos do front.
export class CreateProductDto {
  name: string;
  description?: string;
  price: number;
  available?: boolean;
}