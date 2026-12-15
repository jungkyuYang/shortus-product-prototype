import {
  ArrowRight,
  Check,
  ChevronDown,
  Download,
  Subtitles,
  TriangleAlert,
} from "lucide-react";
import { formatPlanPriceKrw } from "../domain/plans";
import { evaluatePrePublishQuality } from "../domain/qualityGate";
import type { ExperimentVariant } from "../types";
import { TitleField } from "./TitleField";

interface ExportDecisionPanelProps {
  mode: ExperimentVariant;
  verified: boolean;
  canCompare: boolean;
  showClean: boolean;
  saving: boolean;
  progress: number | null;
  notice: string;
  title: string;
  body: string;
  actualDeducted: number;
  titleValid: boolean;
  safe: boolean;
  captionValid: boolean;
  rating: number;
  onSelectFree: () => void;
  onSelectClean: () => void;
  onOpenPlans: () => void;
  onSaveFree: () => void;
  onTitleChange: (value: string) => void;
  onTitleBlur: () => void;
  onToggleSafe: () => void;
  onRate: (value: number) => void;
  onSwitchToCompare?: () => void;
}

export function ExportDecisionPanel({
  mode,
  verified,
  canCompare,
  showClean,
  saving,
  progress,
  notice,
  title,
  body,
  actualDeducted,
  titleValid,
  safe,
  captionValid,
  rating,
  onSelectFree,
  onSelectClean,
  onOpenPlans,
  onSaveFree,
  onTitleChange,
  onTitleBlur,
  onToggleSafe,
  onRate,
  onSwitchToCompare,
}: ExportDecisionPanelProps) {
  const creatorPrice = formatPlanPriceKrw("creator");
  const quality = evaluatePrePublishQuality({
    title,
    script: body,
    safeZone: safe,
    actualDeducted,
  });

  return (
    <>
      <p>
        {canCompare
          ? "같은 영상에서 워터마크 차이를 확인하세요."
          : "무료 영상에는 ShortUs 표시가 포함됩니다."}
      </p>
      {!titleValid && (
        <em>‘제목·자막 및 품질 검수’에서 영상 제목을 입력하세요.</em>
      )}
      <div className="options" role="group" aria-label="저장 방식">
        <button
          className={"choice " + (!showClean ? "chosen" : "")}
          disabled={saving}
          aria-pressed={!showClean}
          onClick={onSelectFree}
        >
          <span className="radio" />
          <div>
            <b>무료로 저장</b>
            <small>오른쪽 아래에 ShortUs 표시</small>
          </div>
          <strong>0원</strong>
        </button>
        <button
          className={"choice " + (showClean ? "chosen" : "")}
          disabled={!verified || saving}
          aria-pressed={showClean}
          onClick={canCompare ? onSelectClean : onOpenPlans}
        >
          <span className="radio" />
          <div>
            <b>워터마크 없이 저장</b>
            <small>
              {!verified
                ? "이용 조건을 확인하고 있어요"
                : mode !== "control"
                  ? "Creator · 구독 후 같은 대본 재제작 시 추가 차감 0"
                  : "구독 후 이 영상을 다시 만들어야 해요"}
            </small>
          </div>
          <strong>
            {!verified
              ? "확인 중"
              : mode !== "control"
                ? "월 " + creatorPrice + "부터"
                : "요금표 보기"}
          </strong>
        </button>
      </div>
      {showClean ? (
        <button
          className="btn primary"
          disabled={!titleValid}
          onClick={onOpenPlans}
        >
          Creator 요금 확인 <ArrowRight />
        </button>
      ) : (
        <button
          className="btn primary"
          disabled={saving || !titleValid}
          onClick={onSaveFree}
        >
          <Download />
          {saving ? "저장 준비 중 · " + progress + "%" : "무료 영상 저장"}
        </button>
      )}
      {!verified ? (
        <p className="note">유료 저장은 권한 확인 후 이용할 수 있습니다.</p>
      ) : (
        <button
          disabled={saving}
          className="secondary"
          onClick={showClean ? onSelectFree : onOpenPlans}
        >
          {showClean ? "무료 버전으로 돌아가기" : "전체 요금제 보기"}
          <ArrowRight />
        </button>
      )}
      {saving && <p className="note">22초 동안 이 탭을 열어 두세요.</p>}
      <div aria-live="polite">
        {notice && <p className="note">{notice}</p>}
      </div>
      {mode === "control" ? (
        <div className="before-callout">
          <div>
            <b>A · 현재 쇼더스 기준 (Before)</b>
            <small>
              최소 요금(Creator 8,900원), 같은 대본 무료 재제작 조건, 게시 전
              품질 검수가 보이지 않아 결제·게시를 망설이게 됩니다.
            </small>
          </div>
          {onSwitchToCompare && (
            <button
              type="button"
              className="link"
              onClick={onSwitchToCompare}
            >
              A vs B 비교 <ArrowRight size={14} />
            </button>
          )}
        </div>
      ) : (
        <details open={!titleValid ? true : undefined}>
          <summary>
            <Subtitles />
            제목·자막 및 품질 검수
            <span className={"qbadge" + (quality.allPassed ? "" : " warn")}>
              {quality.passedCount}/{quality.totalCount}{" "}
              {quality.allPassed ? "통과" : "확인"}
            </span>
            <ChevronDown />
          </summary>
          <div className="qgate" aria-label="게시 전 품질 게이트">
            {quality.items.map((item) => (
              <div
                key={item.id}
                className={"qitem" + (item.passed ? "" : " fail")}
              >
                <b>
                  {item.passed ? (
                    <Check size={13} />
                  ) : (
                    <TriangleAlert size={13} />
                  )}
                  {item.label}
                </b>
                <span>{item.detail}</span>
              </div>
            ))}
          </div>
          <TitleField
            title={title}
            disabled={saving}
            isValid={titleValid}
            onChange={onTitleChange}
            onBlur={onTitleBlur}
          />
          <button
            type="button"
            disabled={saving}
            className="link"
            onClick={onToggleSafe}
          >
            {safe ? "자막 위치를 하단으로 이동" : "자막을 안전 영역으로 올리기"}
          </button>
          {!captionValid && (
            <em>아래쪽 자막이 영상 표시와 겹칠 수 있어요.</em>
          )}
        </details>
      )}
      <div className="survey">
        <span>제작 과정이 어땠나요? · 5점 만점</span>
        {rating ? (
          <button className="link" onClick={() => onRate(0)}>
            {rating}점 · 변경
          </button>
        ) : (
          <div>
            {[1, 2, 3, 4, 5].map((n) => (
              <button
                key={n}
                aria-label={n + "점"}
                onClick={() => onRate(n)}
              >
                {n}
              </button>
            ))}
          </div>
        )}
      </div>
    </>
  );
}
