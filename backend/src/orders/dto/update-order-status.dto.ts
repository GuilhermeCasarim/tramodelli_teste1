import { IsIn, IsString } from 'class-validator';

export class UpdateOrderStatusDto {
  @IsString()
  @IsIn(['PENDING', 'PREPARING', 'DELIVERED', 'CANCELED'], {
    message: 'Status inválido. Use: PENDING, PREPARING, DELIVERED ou CANCELED.',
  })
  status: string;
}