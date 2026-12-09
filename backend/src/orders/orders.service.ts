import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateOrderDto } from './dto/create-order.dto';
import { UpdateOrderStatusDto } from './dto/update-order-status.dto';

@Injectable()
export class OrdersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(createOrderDto: CreateOrderDto) {
    const product = await this.prisma.product.findUnique({
      where: { id: createOrderDto.productId },
    });

    if (!product) {
      throw new NotFoundException(
        `Produto com ID ${createOrderDto.productId} não encontrado.`,
      );
    }

    if (!product.available) {
      throw new BadRequestException(
        `O produto "${product.name}" não está disponível no momento.`,
      );
    }

    const totalValue = product.price * createOrderDto.quantity;

    return this.prisma.order.create({
      data: {
        customerName: createOrderDto.customerName,
        customerPhone: createOrderDto.customerPhone,
        quantity: createOrderDto.quantity,
        totalValue,
        productId: product.id,
      },
      include: {
        product: true,
      },
    });
  }

  findAll() {
    return this.prisma.order.findMany({
      include: {
        product: true,
      },
      orderBy: {
        createdAt: 'desc',
      },
    });
  }

  async findOne(id: number) {
    const order = await this.prisma.order.findUnique({
      where: { id },
      include: { product: true },
    });

    if (!order) {
      throw new NotFoundException(`Pedido #${id} não encontrado.`);
    }

    return order;
  }

  async updateStatus(id: number, dto: UpdateOrderStatusDto) {
    await this.findOne(id);

    return this.prisma.order.update({
      where: { id },
      data: { status: dto.status },
      include: { product: true },
    });
  }
}