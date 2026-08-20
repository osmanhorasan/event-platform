import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { OrgPlan } from '@prisma/client';
import { PrismaService } from '../prisma/prisma.service';
import { PLAN_LIMITS, slugifyOrgName } from './plan-limits';
import { ApplyOrganizerDto } from './dto/apply-organizer.dto';
import { UpdateOrganizationDto } from './dto/update-organization.dto';
import { RequestPayoutDto } from './dto/request-payout.dto';

@Injectable()
export class OrganizationsService {
  constructor(private readonly prisma: PrismaService) {}

  async getMine(userId: string) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: { userId },
      include: {
        organization: {
          include: {
            members: {
              include: {
                user: {
                  select: { id: true, email: true, firstName: true, lastName: true },
                },
              },
            },
            payouts: { orderBy: { createdAt: 'desc' }, take: 20 },
          },
        },
      },
      orderBy: { createdAt: 'asc' },
    });

    if (!membership) {
      return null;
    }

    return {
      membershipRole: membership.role,
      organization: membership.organization,
    };
  }

  async updateMine(userId: string, dto: UpdateOrganizationDto) {
    const membership = await this.requireOwnerOrAdmin(userId);
    return this.prisma.organization.update({
      where: { id: membership.organizationId },
      data: {
        name: dto.name,
        taxId: dto.taxId,
        legalName: dto.legalName,
        billingEmail: dto.billingEmail,
      },
    });
  }

  async apply(userId: string, dto: ApplyOrganizerDto) {
    const existingPending = await this.prisma.organizerApplication.findFirst({
      where: { userId, status: 'PENDING' },
    });
    if (existingPending) {
      throw new ConflictException('You already have a pending application');
    }

    const existingMember = await this.prisma.organizationMember.findFirst({
      where: { userId },
    });
    if (existingMember) {
      throw new ConflictException('You already belong to an organization');
    }

    return this.prisma.organizerApplication.create({
      data: {
        userId,
        companyName: dto.companyName,
        taxId: dto.taxId,
        phone: dto.phone,
        message: dto.message,
      },
    });
  }

  async myApplications(userId: string) {
    return this.prisma.organizerApplication.findMany({
      where: { userId },
      orderBy: { createdAt: 'desc' },
    });
  }

  async requestPayout(userId: string, dto: RequestPayoutDto) {
    const membership = await this.requireOwnerOrAdmin(userId);
    const org = await this.prisma.organization.findUnique({
      where: { id: membership.organizationId },
    });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    if (org.status !== 'ACTIVE') {
      throw new BadRequestException('Organization is not active');
    }

    const amount = dto.amount;
    if (amount <= 0) {
      throw new BadRequestException('Amount must be positive');
    }
    if (amount > Number(org.balance)) {
      throw new BadRequestException('Insufficient balance');
    }

    const pending = await this.prisma.payoutRequest.findFirst({
      where: { organizationId: org.id, status: 'PENDING' },
    });
    if (pending) {
      throw new ConflictException('A pending payout request already exists');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: org.id },
        data: { balance: { decrement: amount } },
      });

      return tx.payoutRequest.create({
        data: {
          organizationId: org.id,
          amount,
          note: dto.note,
          status: 'PENDING',
        },
      });
    });
  }

  // ── Admin ──────────────────────────────────────────────

  async listApplications(status?: string) {
    return this.prisma.organizerApplication.findMany({
      where: status ? { status: status as any } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        user: {
          select: { id: true, email: true, firstName: true, lastName: true, role: true },
        },
        organization: true,
      },
    });
  }

  async approveApplication(applicationId: string) {
    const app = await this.prisma.organizerApplication.findUnique({
      where: { id: applicationId },
      include: { user: true },
    });
    if (!app) {
      throw new NotFoundException('Application not found');
    }
    if (app.status !== 'PENDING') {
      throw new BadRequestException('Application is not pending');
    }

    const baseSlug = slugifyOrgName(app.companyName) || `org-${Date.now().toString(36)}`;
    let slug = baseSlug;
    let i = 0;
    while (await this.prisma.organization.findUnique({ where: { slug } })) {
      i += 1;
      slug = `${baseSlug}-${i}`;
    }

    const limits = PLAN_LIMITS.STARTER;

    return this.prisma.$transaction(async (tx) => {
      const org = await tx.organization.create({
        data: {
          name: app.companyName,
          slug,
          status: 'ACTIVE',
          plan: 'STARTER',
          taxId: app.taxId,
          legalName: app.companyName,
          billingEmail: app.user.email,
          monthlyEventLimit: limits.monthlyEventLimit,
          maxActiveEvents: limits.maxActiveEvents,
          members: {
            create: {
              userId: app.userId,
              role: 'OWNER',
            },
          },
        },
      });

      await tx.user.update({
        where: { id: app.userId },
        data: { role: 'ORGANIZER', isActive: true },
      });

      await tx.organizerApplication.update({
        where: { id: applicationId },
        data: {
          status: 'APPROVED',
          reviewedAt: new Date(),
          organizationId: org.id,
        },
      });

      return org;
    });
  }

  async rejectApplication(applicationId: string) {
    const app = await this.prisma.organizerApplication.findUnique({
      where: { id: applicationId },
    });
    if (!app) {
      throw new NotFoundException('Application not found');
    }
    if (app.status !== 'PENDING') {
      throw new BadRequestException('Application is not pending');
    }

    return this.prisma.organizerApplication.update({
      where: { id: applicationId },
      data: { status: 'REJECTED', reviewedAt: new Date() },
    });
  }

  async listOrganizations() {
    return this.prisma.organization.findMany({
      orderBy: { createdAt: 'desc' },
      include: {
        members: {
          include: {
            user: { select: { id: true, email: true, firstName: true, lastName: true } },
          },
        },
        _count: { select: { events: true, orders: true, payouts: true } },
      },
    });
  }

  async setPlan(organizationId: string, plan: OrgPlan) {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    const limits = PLAN_LIMITS[plan];
    return this.prisma.organization.update({
      where: { id: organizationId },
      data: {
        plan,
        monthlyEventLimit: limits.monthlyEventLimit,
        maxActiveEvents: limits.maxActiveEvents,
        status: org.status === 'PENDING' ? 'ACTIVE' : org.status,
      },
    });
  }

  async setStatus(organizationId: string, status: 'PENDING' | 'ACTIVE' | 'SUSPENDED') {
    const org = await this.prisma.organization.findUnique({ where: { id: organizationId } });
    if (!org) {
      throw new NotFoundException('Organization not found');
    }
    return this.prisma.organization.update({
      where: { id: organizationId },
      data: { status },
    });
  }

  async listPayouts(status?: string) {
    return this.prisma.payoutRequest.findMany({
      where: status ? { status: status as any } : undefined,
      orderBy: { createdAt: 'desc' },
      include: {
        organization: { select: { id: true, name: true, slug: true, balance: true } },
      },
    });
  }

  async markPayoutPaid(payoutId: string, note?: string) {
    const payout = await this.prisma.payoutRequest.findUnique({ where: { id: payoutId } });
    if (!payout) {
      throw new NotFoundException('Payout not found');
    }
    if (payout.status !== 'PENDING') {
      throw new BadRequestException('Payout is not pending');
    }

    return this.prisma.payoutRequest.update({
      where: { id: payoutId },
      data: {
        status: 'PAID',
        paidAt: new Date(),
        note: note ?? payout.note,
      },
    });
  }

  async rejectPayout(payoutId: string, note?: string) {
    const payout = await this.prisma.payoutRequest.findUnique({ where: { id: payoutId } });
    if (!payout) {
      throw new NotFoundException('Payout not found');
    }
    if (payout.status !== 'PENDING') {
      throw new BadRequestException('Payout is not pending');
    }

    return this.prisma.$transaction(async (tx) => {
      await tx.organization.update({
        where: { id: payout.organizationId },
        data: { balance: { increment: payout.amount } },
      });

      return tx.payoutRequest.update({
        where: { id: payoutId },
        data: {
          status: 'REJECTED',
          note: note ?? payout.note,
        },
      });
    });
  }

  private async requireOwnerOrAdmin(userId: string) {
    const membership = await this.prisma.organizationMember.findFirst({
      where: {
        userId,
        role: { in: ['OWNER', 'ADMIN'] },
      },
      orderBy: { createdAt: 'asc' },
    });
    if (!membership) {
      throw new ForbiddenException('Organization membership required');
    }
    return membership;
  }
}
