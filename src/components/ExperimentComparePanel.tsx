import { useState } from "react";
import { ArrowRight, Scale, TrendingUp } from "lucide-react";
import { firstMonthRevenueDeltaKrw, PLANS } from "../domain/plans";

interface ExperimentComparePanelProps {
  onOpenPlans: () => void;
  onTryCompareMode: () => void;
  onTryControlMode: () => void;
}

export function ExperimentComparePanel({
  onOpenPlans,
  onTryCompareMode,
  onTryControlMode,
}: ExperimentComparePanelProps) {
  const [proLost, setProLost] = useState(1);
  const [creatorGained, setCreatorGained] = useState(2);

  const revenueDelta = firstMonthRevenueDeltaKrw(proLost, creatorGained);
  const isInverted = revenueDelta < 0;

  return (
    <section className="ab-wrap" aria-label="A/B 이전 이후 화면 및 결과 비교">
      <div className="ab-grid">
        {[false, true].map((priced) => (
          <article
            key={String(priced)}
            className={"ab-card " + (priced ? "ab-after" : "ab-before")}
          >
            <div className="ab-head">
              <span className={"ab-badge " + (priced ? "after" : "before")}>
                {priced ? "B · 요금 안내" : "A · 기본 안내"}
              </span>
              <button
                type="button"
                className="link"
                onClick={priced ? onTryCompareMode : onTryControlMode}
              >
                직접 보기 <ArrowRight size={14} />
              </button>
            </div>
            <h3>저장할 영상을 골라 보세요</h3>
            <div className="ab-mock">
              <div className="ab-mock-row">
                <div>
                  <b>무료로 저장</b>
                  <small>오른쪽 아래에 ShortUs 표시</small>
                </div>
                <strong>0원</strong>
              </div>
              <div className="ab-mock-row">
                <div>
                  <b>워터마크 없이 저장</b>
                  <small>구독 후 같은 대본으로 다시 만들면 추가 차감 0</small>
                </div>
                <strong>{priced ? "Creator 월 8,900원부터" : ""}</strong>
              </div>
            </div>
          </article>
        ))}
      </div>
      <p className="sim-desc">
        통합 시연은 최저 요금 문구만 비교합니다. 두 화면에서 미리보기와 요금
        계산기를 똑같이 쓸 수 있습니다. 요금표 데모의 B와 C에 해당합니다.
      </p>
      <div className="ab-grid">
        <div className="ab-panel">
          <div className="ab-section-title">
            <TrendingUp size={16} />
            <h3>무엇을 확인할까요?</h3>
          </div>
          <div className="metric-list">
            <div className="metric-item">
              <b>무료 사용자의 첫 구독</b>
              <p>최저 요금과 재제작 조건을 설명할 수 있나요?</p>
              <small>
                14일 내 첫 구독과 환불 반영 계정당 순매출을 함께 봅니다.
              </small>
            </div>
            <div className="metric-item">
              <b>편집을 마친 경험</b>
              <p>원하는 장면을 고쳐 완성할 수 있나요?</p>
              <small>
                기한 내 편집 선택과 수정 반영을 확인하고 완료·중단 사용자
                모두에게 만족도를 묻습니다.
              </small>
            </div>
          </div>
        </div>

        <div className="ab-panel">
          <div className="ab-section-title">
            <Scale size={16} />
            <h3>첫 달 요금 합계 계산</h3>
          </div>
          <p className="sim-desc">
            두 요금제의 가입자 수 변화를 선택하세요. 할인·환불을 제외한
            예시입니다.
          </p>
          <div className="sim-controls">
            <div>
              <span className="sim-label">Pro 이탈 (19,800원)</span>
              <div className="sim-pills">
                {[1, 2].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={proLost === n ? "active" : ""}
                    onClick={() => setProLost(n)}
                  >
                    {n}명
                  </button>
                ))}
              </div>
            </div>
            <div>
              <span className="sim-label">Creator 신규 전환 (8,900원)</span>
              <div className="sim-pills">
                {[1, 2, 3, 4, 5].map((n) => (
                  <button
                    key={n}
                    type="button"
                    className={creatorGained === n ? "active" : ""}
                    onClick={() => setCreatorGained(n)}
                  >
                    {n}명
                  </button>
                ))}
              </div>
            </div>
          </div>
          <div className={"sim-result " + (isInverted ? "bad" : "ok")}>
            <div>
              <span>
                Creator {creatorGained}명 (
                {(creatorGained * PLANS.creator.monthlyPriceKrw).toLocaleString(
                  "ko-KR",
                )}
                원) − Pro {proLost}명 (
                {(proLost * PLANS.pro.monthlyPriceKrw).toLocaleString("ko-KR")}
                원)
              </span>
              <strong>
                {revenueDelta >= 0 ? "+" : ""}
                {revenueDelta.toLocaleString("ko-KR")}원
              </strong>
            </div>
            <small>
              {isInverted
                ? "이번 조합에서는 요금 합계가 줄어듭니다."
                : "이번 조합에서는 요금 합계가 늘어납니다."}
            </small>
          </div>
          <button
            type="button"
            className="secondary"
            style={{ marginTop: 10 }}
            onClick={onOpenPlans}
          >
            4주 제작량 요금 계산기 열어 보기 <ArrowRight size={14} />
          </button>
        </div>
      </div>
    </section>
  );
}
