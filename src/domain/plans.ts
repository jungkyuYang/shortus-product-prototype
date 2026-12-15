export type PlanId = "free" | "creator" | "pro" | "studio";

export interface PlanSpec {
  id: PlanId;
  name: string;
  monthlyPriceKrw: number;
  monthlyCredits: number;
  approxShortsPerMonth: number;
}

// Local pricing examples only. Do not infer production permissions.
export const PLANS: Record<PlanId, PlanSpec> = {
  free: {
    id: "free",
    name: "Free",
    monthlyPriceKrw: 0,
    monthlyCredits: 50,
    approxShortsPerMonth: 8,
  },
  creator: {
    id: "creator",
    name: "Creator",
    monthlyPriceKrw: 8900,
    monthlyCredits: 100,
    approxShortsPerMonth: 16,
  },
  pro: {
    id: "pro",
    name: "Pro",
    monthlyPriceKrw: 19800,
    monthlyCredits: 250,
    approxShortsPerMonth: 41,
  },
  studio: {
    id: "studio",
    name: "Studio",
    monthlyPriceKrw: 99000,
    monthlyCredits: 1300,
    approxShortsPerMonth: 216,
  },
};

export function recommendPlanByWeeklyUploads(uploadsPerWeek: number): {
  monthlyShorts: number;
  recommendedPlan: PlanId;
} {
  const normalized = Number.isFinite(uploadsPerWeek) ? uploadsPerWeek : 1;
  const safeWeekly = Math.max(1, Math.round(normalized));
  const monthlyShorts = safeWeekly * 4;
  if (monthlyShorts <= 16) {
    return {
      monthlyShorts,
      recommendedPlan: "creator",
    };
  }
  if (monthlyShorts <= 41) {
    return {
      monthlyShorts,
      recommendedPlan: "pro",
    };
  }
  return {
    monthlyShorts,
    recommendedPlan: "studio",
  };
}

/**
 * Computes transparent per-short KRW unit cost for the selected plan & 4-week volume.
 * Uses the lesser of plan capacity and user's expected volume when positive, floored at 1.
 */
export function estimateUnitCostKrw(
  planId: PlanId,
  monthlyShorts: number,
): number {
  const plan = PLANS[planId];
  if (plan.monthlyPriceKrw <= 0) return 0;
  const safeMonthly =
    Number.isFinite(monthlyShorts) && monthlyShorts > 0
      ? Math.round(monthlyShorts)
      : plan.approxShortsPerMonth;
  const effectiveShorts = Math.max(
    1,
    Math.min(plan.approxShortsPerMonth, safeMonthly),
  );
  return Math.round(plan.monthlyPriceKrw / effectiveShorts);
}

/**
 * Computes per-short KRW unit cost at the plan's full monthly capacity.
 * Kept distinct from user-volume unit cost to prevent "216 shorts · 8,250 KRW/short" UI confusion.
 */
export function estimateCapacityUnitCostKrw(planId: PlanId): number {
  const plan = PLANS[planId];
  if (plan.monthlyPriceKrw <= 0 || plan.approxShortsPerMonth <= 0) return 0;
  return Math.round(plan.monthlyPriceKrw / plan.approxShortsPerMonth);
}

/** Keep demand intact even when the plan cannot cover it. */
export function planFit(id: PlanId, weekly: number) {
  const { monthlyShorts: requested } = recommendPlanByWeeklyUploads(weekly);
  const capacity = PLANS[id].approxShortsPerMonth;
  const missing = Math.max(0, requested - capacity);
  return {
    requested,
    missing,
    unitCost: missing ? null : estimateUnitCostKrw(id, requested),
  };
}
export const PAID_PLAN_IDS = ["creator", "pro", "studio"] as const;
export type PaidPlanId = (typeof PAID_PLAN_IDS)[number];

export const WEEKLY_UPLOAD_OPTIONS = [
  1, 2, 3, 4, 5, 7, 10, 12, 16, 20,
] as const;

export const PLAN_FEATURE_SUMMARY: Record<PaidPlanId, string> = {
  creator: "워터마크 제거",
  pro: "4K · 화자 추적",
  studio: "여러 채널 운영",
};

export function formatPlanPriceKrw(planId: PlanId): string {
  return PLANS[planId].monthlyPriceKrw.toLocaleString("ko-KR") + "원";
}

/**
 * First-month gross subscription revenue delta (Creator count vs Pro count).
 * Demonstrates why higher subscriber count (2 Creator = 17,800) can yield lower revenue than 1 Pro (19,800).
 */
export function firstMonthRevenueDeltaKrw(
  proSubscribers: number,
  creatorSubscribers: number,
): number {
  return (
    creatorSubscribers * PLANS.creator.monthlyPriceKrw -
    proSubscribers * PLANS.pro.monthlyPriceKrw
  );
}
