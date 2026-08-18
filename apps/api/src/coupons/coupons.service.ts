import { Injectable, NotFoundException, ConflictException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateCouponDto } from './dto/create-coupon.dto';
import { UpdateCouponDto } from './dto/update-coupon.dto';

@Injectable()
export class CouponsService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll() {
    return this.prisma.coupon.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        event: { select: { id: true, title: true } },
        _count: { select: { orders: true } },
      },
    });
  }

  async findOne(id: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { id },
      include: {
        event: { select: { id: true, title: true } },
        _count: { select: { orders: true } },
      },
    });

    if (!coupon) {
      throw new NotFoundException('Coupon not found');
    }

    return coupon;
  }

  async validate(code: string, eventId?: string) {
    const coupon = await this.prisma.coupon.findUnique({
      where: { code },
    });

    if (!coupon || !coupon.isActive) {
      throw new NotFoundException('Invalid coupon code');
    }

    if (coupon.validUntil < new Date()) {
      throw new ConflictException('Coupon has expired');
    }

    if (coupon.maxUses && coupon.usedCount >= coupon.maxUses) {
      throw new ConflictException('Coupon usage limit reached');
    }

    if (coupon.eventId && coupon.eventId !== eventId) {
      throw new ConflictException('Coupon is not valid for this event');
    }

    return {
      id: coupon.id,
      code: coupon.code,
      type: coupon.type,
      value: coupon.value,
      minAmount: coupon.minAmount,
    };
  }

  async create(dto: CreateCouponDto) {
    const existing = await this.prisma.coupon.findUnique({
      where: { code: dto.code },
    });

    if (existing) {
      throw new ConflictException('Coupon with this code already exists');
    }

    return this.prisma.coupon.create({
      data: {
        ...dto,
        validUntil: new Date(dto.validUntil),
      },
      include: { event: { select: { id: true, title: true } } },
    });
  }

  async update(id: string, dto: UpdateCouponDto) {
    await this.findOne(id);

    if (dto.code) {
      const existing = await this.prisma.coupon.findFirst({
        where: { code: dto.code, id: { not: id } },
      });

      if (existing) {
        throw new ConflictException('Coupon with this code already exists');
      }
    }

    return this.prisma.coupon.update({
      where: { id },
      data: {
        ...dto,
        validUntil: dto.validUntil ? new Date(dto.validUntil) : undefined,
      },
      include: { event: { select: { id: true, title: true } } },
    });
  }

  async remove(id: string) {
    await this.findOne(id);

    const orderCount = await this.prisma.order.count({ where: { couponId: id } });

    if (orderCount > 0) {
      throw new ConflictException('Cannot delete coupon with associated orders');
    }

    return this.prisma.coupon.delete({ where: { id } });
  }
}
