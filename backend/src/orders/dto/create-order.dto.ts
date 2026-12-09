import { IsInt, IsNotEmpty, IsString, Min } from 'class-validator';

export class CreateOrderDto {
  @IsString()
  @IsNotEmpty({ message: 'O nome do cliente é obrigatório.' })
  customerName: string;

  @IsString()
  @IsNotEmpty({ message: 'O telefone do cliente é obrigatório.' })
  customerPhone: string;

  @IsInt()
  @Min(1, { message: 'Selecione um produto válido.' })
  productId: number;

  @IsInt()
  @Min(1, { message: 'A quantidade mínima é 1 unidade.' })
  quantity: number;
}