import { describe, expect, it } from "vitest";
import {
  estimateCapacityUnitCostKrw,
  estimateUnitCostKrw,
  firstMonthRevenueDeltaKrw,
  formatPlanPriceKrw,
  PLANS,
  recommendPlanByWeeklyUploads,
} from "../plans";
import { resolvePresetById, SCRIPT_PRESETS } from "../presets";
import {
  evaluatePrePublishQuality,
  isValidScript,
  isValidTitle,
  splitScenesForPreview,
} from "../qualityGate";
import {
  createInitialRenderState,
  transitionRenderState,
} from "../renderMachine";
import { estimateSampleSizePerArm, EXPERIMENT_SPECS } from "../telemetry";

describe("ShortUs PE Prototype — Data & Business Logic Gates", () => {
  it("keeps observed prices separate from the simulated rights switch", () => {
    expect([PLANS.creator.monthlyPriceKrw, PLANS.pro.monthlyPriceKrw]).toEqual([
      8900, 19800,
    ]);
    expect(formatPlanPriceKrw("creator")).toBe("8,900원");
    expect(formatPlanPriceKrw("studio")).toBe("99,000원");
  });
  it("never recommends 0 shorts/month on billing screen (M-2 personalized recommender)", () => {
    const recZero = recommendPlanByWeeklyUploads(0);
    expect(recZero.monthlyShorts).toBeGreaterThan(0);
    expect(recZero.recommendedPlan).toBe("creator");

    const recDaily = recommendPlanByWeeklyUploads(7);
    expect(recDaily.monthlyShorts).toBe(28);
    expect(recDaily.recommendedPlan).toBe("pro");
  });

  it("guarantees 0 credit deduction on stall/failure and deducts only on completion (S-1 Silent Failure Guard)", () => {
    let state = createInitialRenderState(50);
    state = transitionRenderState(state, { type: "START" });
    state = transitionRenderState(state, { type: "SIMULATE_STALL" });
    expect(state.status).toBe("stalled");
    expect(state.remainingCredits).toBe(50);
    expect(state.actualDeducted).toBe(0);

    state = transitionRenderState(state, { type: "RETRY" });
    expect(state.status).toBe("rendering");
    expect(state.retryCount).toBe(1);
    expect(state.remainingCredits).toBe(50);

    state = transitionRenderState(state, {
      type: "COMPLETE",
      actualCredits: 5,
    });
    expect(state.status).toBe("completed");
    expect(state.remainingCredits).toBe(45);
    expect(state.actualDeducted).toBe(5);
  });

  it("reports the selected caption position and required title", () => {
    const beforeFix = evaluatePrePublishQuality({
      title: "AI 코딩 에이전트 오류 80% 줄이는 3단계 루프",
      script: "첫 장면\n둘째 장면\n셋째 장면\n넷째 장면",
      safeZone: false,
      actualDeducted: 5,
    });
    expect(beforeFix.items.find((c) => c.id === "title")?.passed).toBe(true);
    expect(beforeFix.items.find((c) => c.id === "caption_safe")?.passed).toBe(
      false,
    );

    const afterFix = evaluatePrePublishQuality({
      title: "AI 코딩 에이전트 오류 80% 줄이는 3단계 루프",
      script: "첫 장면\n둘째 장면\n셋째 장면\n넷째 장면",
      safeZone: true,
      actualDeducted: 5,
    });
    expect(afterFix.allPassed).toBe(true);
  });

  it("enforces ITT denominator and valid statistical sample-size/MDE for both A/B experiments", () => {
    expect(EXPERIMENT_SPECS.satisfaction.assignmentUnit).toBe("account");
    expect(EXPERIMENT_SPECS.monetization.assignmentUnit).toBe("account");
    expect(EXPERIMENT_SPECS.monetization.primaryMetric).toContain(
      "assigned_user",
    );
    expect(EXPERIMENT_SPECS.monetization.primaryMetric).not.toContain(
      "/ render_complete",
    );

    // Verify two-proportion z-test sample size sanity (alpha=0.05, power=80%)
    expect(EXPERIMENT_SPECS.satisfaction.requiredSamplePerArm).toBeGreaterThan(
      1000,
    );
    expect(EXPERIMENT_SPECS.monetization.requiredSamplePerArm).toBeGreaterThan(
      10000,
    );
    // A proxy is only diagnostic and cannot decide the payment experiment.
    expect(estimateSampleSizePerArm(0.12, 0.2)).toBeLessThan(3500);
  });
});

const start = () =>
  transitionRenderState(createInitialRenderState(), { type: "START" });
it.each([
  { type: "SIMULATE_STALL" } as const,
  { type: "SIMULATE_FAIL", reason: "lost" } as const,
])("ignores late completion on $type", (action) => {
  const blocked = transitionRenderState(start(), action);
  expect(
    transitionRenderState(blocked, { type: "COMPLETE", actualCredits: 5 }),
  ).toBe(blocked);
  expect(transitionRenderState(blocked, { type: "ADVANCE" })).toBe(blocked);
  const retry = transitionRenderState(blocked, { type: "RETRY" });
  const done = transitionRenderState(retry, {
    type: "COMPLETE",
    actualCredits: 5,
  });
  expect(done.remainingCredits).toBe(45);
  expect(
    transitionRenderState(done, { type: "COMPLETE", actualCredits: 4 }),
  ).toBe(done);
  expect(transitionRenderState(done, { type: "RETRY" })).toBe(done);
});
it("rejects invalid amounts before any deduction", () => {
  const s = start();
  for (const n of [-1, 10, 2.3, NaN])
    expect(
      transitionRenderState(s, { type: "COMPLETE", actualCredits: n }),
    ).toBe(s);
  expect(
    transitionRenderState(createInitialRenderState(8), { type: "START" })
      .status,
  ).toBe("idle");
});
it("checks script boundaries by code point and requires a nonempty title", () => {
  expect(isValidScript("    ")).toBe(false);
  expect(isValidScript("🌊".repeat(20000))).toBe(true);
  expect(isValidScript("글".repeat(20001))).toBe(false);
  expect(isValidTitle(" ")).toBe(false);
  expect(isValidTitle("가".repeat(38))).toBe(true);
  expect(isValidTitle("가".repeat(39))).toBe(false);
});

it("recommends based on four weeks of expected volume", () => {
  expect(
    [4, 5, 10, 12, 20].map(
      (n) => recommendPlanByWeeklyUploads(n).recommendedPlan,
    ),
  ).toEqual(["creator", "pro", "pro", "studio", "studio"]);
});
it("calculates illustrative two-sided sample sizes for responses and accounts", () => {
  expect(EXPERIMENT_SPECS.satisfaction.requiredSamplePerArm).toBe(1266);
  expect(EXPERIMENT_SPECS.monetization.requiredSamplePerArm).toBe(13914);
});

it("falls back safely to Creator when weekly upload input is NaN, Infinity, or negative", () => {
  for (const bad of [Number.NaN, Number.POSITIVE_INFINITY, -3]) {
    expect(recommendPlanByWeeklyUploads(bad)).toEqual({
      monthlyShorts: 4,
      recommendedPlan: "creator",
    });
  }
});

it("returns Infinity instead of NaN for out-of-range sample-size inputs", () => {
  expect(estimateSampleSizePerArm(0, 0.2)).toBe(Infinity);
  expect(estimateSampleSizePerArm(1, 0.2)).toBe(Infinity);
  expect(estimateSampleSizePerArm(0.03, 0)).toBe(Infinity);
  expect(estimateSampleSizePerArm(Number.NaN, 0.2)).toBe(Infinity);
});

it("deducts credits exactly once even after consecutive stall and failure retries", () => {
  let s = start();
  s = transitionRenderState(s, { type: "SIMULATE_STALL" });
  s = transitionRenderState(s, { type: "RETRY" });
  s = transitionRenderState(s, { type: "SIMULATE_FAIL", reason: "timeout" });
  expect(s.remainingCredits).toBe(50);
  expect(s.actualDeducted).toBe(0);
  s = transitionRenderState(s, { type: "RETRY" });
  s = transitionRenderState(s, { type: "COMPLETE", actualCredits: 5 });
  expect(s.retryCount).toBe(2);
  expect(s.remainingCredits).toBe(45);
  expect(s.actualDeducted).toBe(5);
});

describe("Bonus Feature Gates — 1:1 Presets, Pre-Publish Quality Gate, Unit Cost", () => {
  it("maps every script preset 1:1 by immutable id without cross-topic mismatch", () => {
    expect(SCRIPT_PRESETS).toHaveLength(3);
    const ids = new Set(SCRIPT_PRESETS.map((p) => p.id));
    expect(ids.size).toBe(3);

    for (const preset of SCRIPT_PRESETS) {
      const resolved = resolvePresetById(preset.id);
      expect(resolved).toEqual(preset);
      expect(resolved.title.trim().length).toBeGreaterThan(0);
      expect(resolved.script.trim().length).toBeGreaterThan(0);
    }
  });

  it("falls back deterministically to the first preset on unknown id", () => {
    expect(resolvePresetById("unknown-guest-item")).toEqual(SCRIPT_PRESETS[0]);
  });

  it("passes all 4 pre-publish quality checks for clean presets with safe zone enabled", () => {
    for (const preset of SCRIPT_PRESETS) {
      const report = evaluatePrePublishQuality({
        title: preset.title,
        script: preset.script,
        safeZone: true,
        actualDeducted: 5,
      });
      expect(report.totalCount).toBe(4);
      expect(report.passedCount).toBe(4);
      expect(report.allPassed).toBe(true);
      expect(report.clippedScenes).toEqual([]);
    }
  });

  it("flags caption safe-zone violation before publish when disabled", () => {
    const report = evaluatePrePublishQuality({
      title: SCRIPT_PRESETS[0].title,
      script: SCRIPT_PRESETS[0].script,
      safeZone: false,
      actualDeducted: 5,
    });
    expect(report.allPassed).toBe(false);
    expect(report.passedCount).toBe(3);
    expect(report.items.find((i) => i.id === "caption_safe")?.passed).toBe(
      false,
    );
  });

  it("detects exact scene numbers clipped beyond 23 characters", () => {
    const longScript = [
      "짧은 첫 번째 문장",
      "두 번째 장면은 스물세 글자를 훌쩍 넘어가서 말줄임표가 반드시 생깁니다",
      "세 번째 장면 정상",
      "네 번째 장면도 스물세 글자를 넘어가도록 작성해서 감지 여부를 검증합니다",
    ].join("\n");
    const preview = splitScenesForPreview(longScript);
    expect(preview[1].endsWith("…")).toBe(true);
    expect(preview[3].endsWith("…")).toBe(true);

    const report = evaluatePrePublishQuality({
      title: "긴 자막 검수",
      script: longScript,
      safeZone: true,
      actualDeducted: 5,
    });
    expect(report.allPassed).toBe(false);
    expect(report.clippedScenes).toEqual([2, 4]);
    expect(report.items.find((i) => i.id === "caption_clip")?.passed).toBe(
      false,
    );
  });

  it("flags blank title and out-of-range credit deduction in pre-publish gate", () => {
    const report = evaluatePrePublishQuality({
      title: "   ",
      script: SCRIPT_PRESETS[0].script,
      safeZone: true,
      actualDeducted: 12,
    });
    expect(report.passedCount).toBe(2);
    expect(report.items.find((i) => i.id === "title")?.passed).toBe(false);
    expect(report.items.find((i) => i.id === "credit_once")?.passed).toBe(
      false,
    );
  });

  it("computes transparent per-short KRW unit cost accurately for Creator/Pro/Studio", () => {
    // Creator 8,900 / 12 shorts = 741.67 -> 742
    expect(estimateUnitCostKrw("creator", 12)).toBe(742);
    // Pro 19,800 / 28 shorts = 707.14 -> 707
    expect(estimateUnitCostKrw("pro", 28)).toBe(707);
    // Free plan is always 0
    expect(estimateUnitCostKrw("free", 12)).toBe(0);
  });

  it("caps effective shorts at plan capacity and handles NaN/negative volume safely", () => {
    // Requesting 80 shorts on Creator (capacity 16) uses plan max 16: round(8900/16) = 556
    expect(estimateUnitCostKrw("creator", 80)).toBe(556);
    // NaN / negative falls back to plan capacity
    expect(estimateUnitCostKrw("creator", Number.NaN)).toBe(556);
    expect(estimateUnitCostKrw("creator", -10)).toBe(556);
  });

  it("keeps 4 scenes normalized even when script has fewer than 4 sentences", () => {
    const scenes = splitScenesForPreview("단 한 문장만 입력");
    expect(scenes).toEqual(["단 한 문장만 입력", "", "", ""]);
  });

  it("separates plan capacity unit cost from user-volume unit cost (prevents 216-shorts/8,250-KRW confusion)", () => {
    expect(estimateCapacityUnitCostKrw("free")).toBe(0);
    expect(estimateCapacityUnitCostKrw("creator")).toBe(556);
    expect(estimateCapacityUnitCostKrw("pro")).toBe(483);
    expect(estimateCapacityUnitCostKrw("studio")).toBe(458);
    expect(estimateUnitCostKrw("studio", 12)).toBe(8250);
  });

  it("captures Pro-to-Creator first-month revenue inversion guardrail (1 Pro 19,800 > 2 Creator 17,800)", () => {
    expect(firstMonthRevenueDeltaKrw(1, 2)).toBe(-2000);
    expect(firstMonthRevenueDeltaKrw(1, 3)).toBe(6900);
  });

  it("distinguishes withdrawal requests at day 28 from settled net revenue", () => {
    const rules = EXPERIMENT_SPECS.monetization.guardrailMetrics.join(" ");
    expect(rules).toContain("첫 결제자 중 결제 후 14일 내 청약철회 신청률");
    expect(rules).toContain("마지막 배정 28일 뒤");
    expect(rules).toContain("미처리");
    expect(rules).toContain("정산 후");
    expect(rules).not.toMatch(/28일 뒤 확정/);
  });

  it("aligns monetization experiment with 12/14 policy separation (B->C price hint after A->B occlusion fix)", () => {
    expect(EXPERIMENT_SPECS.monetization.orthogonalityRule).toContain("B→C");
    expect(EXPERIMENT_SPECS.monetization.orthogonalityRule).not.toContain(
      "워터마크 비교 UI만",
    );
    expect(EXPERIMENT_SPECS.monetization.primaryMetric).toContain("14일");
    expect(EXPERIMENT_SPECS.monetization.guardrailMetrics.join(" ")).toContain(
      "28일",
    );
    expect(
      EXPERIMENT_SPECS.monetization.guardrailMetrics.join(" "),
    ).not.toContain("21일");
    expect(
      EXPERIMENT_SPECS.monetization.guardrailMetrics.join(" "),
    ).not.toContain("< 15%");
    expect(
      EXPERIMENT_SPECS.satisfaction.guardrailMetrics.join(" "),
    ).not.toContain("< 1%");
  });
});

import { planFit as fit } from "../plans";
import { captionIssue as issue } from "../qualityGate";
describe("제작량과 편집 피드백", () => {
  it("80편을 16편으로 바꾸지 않는다", () => {
    expect(fit("creator", 20)).toEqual({
      requested: 80,
      missing: 64,
      unitCost: null,
    });
    expect(fit("studio", 20).unitCost).toBe(1238);
  });
  it("12편 단가와 한도 직후의 부족분을 구분한다", () => {
    expect(fit("creator", 3).unitCost).toBe(742);
    expect(fit("creator", 4).missing).toBe(0);
    expect(fit("creator", 5).missing).toBe(4);
    expect(fit("pro", 12).missing).toBe(7);
  });
  it("빈 장면을 4장면 정상으로 표시하지 않는다", () => {
    for (const script of [
      "비 오는 날의 서울입니다.",
      "첫째.둘째.셋째.",
      "1.2.3.4.5",
    ]) {
      const r = evaluatePrePublishQuality({
        title: "서울",
        script,
        safeZone: true,
        actualDeducted: 5,
      });
      expect(r.allPassed).toBe(false);
    }
  });
  it("수정한 자막 네 개를 누락 없이 보존한다", () => {
    const lines = ["장면 하나", "두 번째 수정", "세 번째", "끝"];
    expect(issue(lines)).toBe("");
    expect(splitScenesForPreview(lines.join("\n"))).toEqual(lines);
    expect(issue([" ", "하나", "둘", "셋"])).toBeTruthy();
    expect(issue(["가".repeat(24), "하나", "둘", "셋"])).toBeTruthy();
  });
});

describe("장면별 자막 보존", () => {
  it("소수점이 있는 대본의 네 번째 장면을 잃지 않는다", () => {
    const lines = [
      "서울까지 2.5시간입니다.",
      "열차를 탑니다.",
      "강이 보입니다.",
      "도착했습니다.",
    ];
    expect(splitScenesForPreview(lines.join("\n"))).toEqual(lines);
    expect(splitScenesForPreview(lines.join(" "))).toEqual(lines);
  });
  it("편집한 자막의 문장부호와 장면 경계를 지킨다", () => {
    const lines = [
      "출발! 좋아요.",
      "서울까지 2.5시간",
      "비가 오나요?",
      "드디어 도착했어요!",
    ];
    expect(issue(lines)).toBe("");
    expect(splitScenesForPreview(lines.join("\n"))).toEqual(lines);
    expect(issue(["가".repeat(23) + "!", "A", "B", "C"])).not.toBe("");
  });
  it("한 줄에 붙여 쓴 질문과 느낌표를 보존한다", () => {
    expect(splitScenesForPreview("출발!갈까요?도착했어요。끝.")).toEqual([
      "출발!",
      "갈까요?",
      "도착했어요。",
      "끝.",
    ]);
  });
});

it("tests direct editing and separates survey respondents from assigned accounts", () => {
  const { satisfaction: s, monetization: m } = EXPERIMENT_SPECS;
  expect(s.orthogonalityRule).toContain("장면별 자막 편집 직행");
  expect(s.primaryMetric).toContain("응답자 중 4~5점");
  expect(s.leadingProxyMetric).toContain("24시간");
  expect(s.guardrailMetrics.join(" ")).toContain("응답률");
  expect(m.orthogonalityRule).toContain("결제 이력 없는");
  expect(m.primaryMetric).toContain("첫 구독");
});
