import { useState } from "react";
import {
  AlertTriangle,
  ArrowRight,
  CheckCircle2,
  FlaskConical,
  Scale,
  TrendingUp,
} from "lucide-react";
import { firstMonthRevenueDeltaKrw, PLANS } from "../domain/plans";
import { EXPERIMENT_SPECS } from "../domain/telemetry";

interface ExperimentComparePanelProps {
  onOpenPlans: () => void;
  onTryCompareMode: () => void;
  onTryControlMode: () => void;
}

const DIFF_ROWS = [
  {
    axis: "첫 결제 가격 인지",
    before: "완성 화면은 Pro(19,800원) 중심 · Creator 가격은 요금표에서 확인",
    after: "저장 선택지에 Creator 월 8,900원부터 명시",
    effect: "최소 요금을 정확히 찾는가?",
  },
  {
    axis: "기존 영상 재제작 조건",
    before: "“구독 후 다시 만들어야 해요”만 표시 → 추가 크레딧 차감 오해",
    after: "공식 도움말 기준 “같은 대본 재제작 시 추가 차감 0” 명시",
    effect: "추가 차감 조건을 이해하는가?",
  },
  {
    axis: "게시 전 품질·정체 신뢰",
    before: "자막 안전영역(유튜브 좋아요 겹침) 미검수 · 68% 정체 시 차감 불안",
    after: "4항목 품질 게이트(4/4) + 정체 시 0-크레딧 멱등 유지·원클릭 재시도",
    effect: "원하는 결과물을 만들었는가?",
  },
  {
    axis: "109초 지연 · 권한 정합",
    before: "한 편의 109초 중 디자인·조합 단계가 80.3초",
    after: "편집 스위치 가림 해소 · 병렬 처리와 권한 통합은 설계 단계",
    effect: "기한 내 편집에 성공하는가?",
  },
];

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
        <article className="ab-card ab-before">
          <div className="ab-head">
            <span className="ab-badge before">A · 현재 (Before)</span>
            <button
              type="button"
              className="link"
              onClick={onTryControlMode}
            >
              직접 조작해 보기 <ArrowRight size={14} />
            </button>
          </div>
          <h3>가격·조건이 숨겨진 저장 화면</h3>
          <div className="ab-mock">
            <div className="ab-mock-row">
              <div>
                <b>무료로 저장</b>
                <small>오른쪽 아래에 ShortUs 표시</small>
              </div>
              <strong>0원</strong>
            </div>
            <div className="ab-mock-row dim">
              <div>
                <b>워터마크 없이 저장</b>
                <small>구독 후 이 영상을 다시 만들어야 해요</small>
              </div>
              <strong>요금표 보기</strong>
            </div>
            <div className="ab-mock-miss">
              <AlertTriangle size={14} />
              Creator 8,900원 · 같은 대본 0차감 · 품질 검수 미노출
            </div>
          </div>
          <ul className="ab-points">
            <li>Pro(19,800원)를 최소 요금으로 오해할 수 있음</li>
            <li>재제작 시 추가 차감 여부를 알기 어려움</li>
            <li>390px 모바일 요금표 진입 시 하단 고정 퀘스트 팝업이 가격 가림</li>
          </ul>
        </article>

        <article className="ab-card ab-after">
          <div className="ab-head">
            <span className="ab-badge after">B · 개선안 (After)</span>
            <button
              type="button"
              className="link"
              onClick={onTryCompareMode}
            >
              직접 조작해 보기 <ArrowRight size={14} />
            </button>
          </div>
          <h3>최소 요금·0차감 조건·품질 게이트 통합</h3>
          <div className="ab-mock">
            <div className="ab-mock-row">
              <div>
                <b>무료로 저장</b>
                <small>오른쪽 아래에 ShortUs 표시</small>
              </div>
              <strong>0원</strong>
            </div>
            <div className="ab-mock-row highlight">
              <div>
                <b>워터마크 없이 저장</b>
                <small>Creator · 구독 후 같은 대본 재제작 시 추가 차감 0</small>
              </div>
              <strong>월 8,900원부터</strong>
            </div>
            <div className="ab-mock-pass">
              <CheckCircle2 size={14} />
              제목·자막 안전영역·23자 잘림·1회 차감 (4/4 통과)
            </div>
          </div>
          <ul className="ab-points">
            <li>무료 저장과 워터마크 비교 기능 유지</li>
            <li>한도 기준 단가와 실제 제작 편수 기준 단가를 구분</li>
            <li>68% 정체 시나리오에서 재시도 전 잔액과 비용 안내</li>
          </ul>
        </article>
      </div>

      <div className="ab-diff-card">
        <div className="ab-section-title">
          <FlaskConical size={16} />
          <h3>화면별 변경점과 검증할 질문</h3>
        </div>
        <div className="ab-table-wrap">
          <table className="ab-table">
            <thead>
              <tr>
                <th>비교 항목</th>
                <th>A · 현재 (Before)</th>
                <th>B · 개선안 (After)</th>
                <th>검증할 질문</th>
              </tr>
            </thead>
            <tbody>
              {DIFF_ROWS.map((row) => (
                <tr key={row.axis}>
                  <td>
                    <b>{row.axis}</b>
                  </td>
                  <td>{row.before}</td>
                  <td className="after-cell">{row.after}</td>
                  <td>
                    <span className="effect-chip">{row.effect}</span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>

      <div className="ab-bottom-grid">
        <div className="ab-panel">
          <div className="ab-section-title">
            <TrendingUp size={16} />
            <h3>효과 검증 계획 · 수치는 표본 계산 예시</h3>
          </div>
          <div className="metric-list">
            <div className="metric-item">
              <span className="metric-tag">유료 전환 · 14일 내 첫 구독률</span>
              <b>
                3.0% → 3.6% 가정 시 각 그룹에 약{" "}
                {EXPERIMENT_SPECS.monetization.requiredSamplePerArm.toLocaleString(
                  "ko-KR",
                )}
                명
              </b>
              <small>
                가림을 해소한 뒤 최저 요금 안내만 비교(B→C)
                · 14일 환불 반영 순매출은 마지막 배정 28일 뒤 확정
              </small>
            </div>
            <div className="metric-item">
              <span className="metric-tag">만족도 · 24시간 내 첫 완료 화면 도달률</span>
              <b>
                55.0% → 60.5% 가정 시 각 그룹에 약{" "}
                {EXPERIMENT_SPECS.activation.requiredSamplePerArm.toLocaleString(
                  "ko-KR",
                )}
                명
              </b>
              <small>
                편집 스위치를 양쪽 모두 노출하고 재시도 전 비용 안내만 비교 ·
                완료·중단 사용자의 5점 만족도 분포와 응답률 확인
              </small>
            </div>
          </div>
        </div>

        <div className="ab-panel">
          <div className="ab-section-title">
            <Scale size={16} />
            <h3>가드레일 시뮬레이터: 구독자가 늘어도 매출이 줄 수 있다</h3>
          </div>
          <p className="sim-desc">
            Creator(8,900원) 노출을 높여 구독자 수가 늘어도, Pro(19,800원)
            후보가 내려오면 첫 달 순매출이 역전될 수 있습니다. 직접 조합해
            보세요.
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
                ? "가드레일 경고: 구독자는 늘었지만 첫 달 매출은 감소했습니다 → ARPU 10% 하락 시 롤백"
                : "가드레일 통과: Pro 이탈을 상쇄하고 첫 달 순매출이 증가합니다."}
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
