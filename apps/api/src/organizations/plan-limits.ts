import { OrgPlan } from '@prisma/client';

export const PLAN_LIMITS: Record<
  OrgPlan,
  { monthlyEventLimit: number; maxActiveEvents: number }
> = {
  STARTER: { monthlyEventLimit: 5, maxActiveEvents: 3 },
  PRO: { monthlyEventLimit: 20, maxActiveEvents: 15 },
  ENTERPRISE: { monthlyEventLimit: 100, maxActiveEvents: 50 },
};

export function slugifyOrgName(name: string): string {
  return name
    .toLowerCase()
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-z0-9\s-]/g, '')
    .replace(/\s+/g, '-')
    .replace(/-+/g, '-')
    .replace(/^-|-$/g, '')
    .slice(0, 48);
}
