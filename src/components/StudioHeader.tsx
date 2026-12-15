import { Coins, FlaskConical, Play } from "lucide-react";

interface StudioHeaderProps {
  remainingCredits: number;
  isLabDisabled: boolean;
  onOpenInfo: () => void;
  onOpenLab: () => void;
}

/**
 * Unified top header and 5-pill sub-navigation shared identically across Routes 00~03.
 */
export function StudioHeader({
  remainingCredits,
  isLabDisabled,
  onOpenInfo,
  onOpenLab,
}: StudioHeaderProps) {
  const standalone = location.protocol === "file:";
  const demos =
    standalone && !location.pathname.includes("/dist/")
      ? "./public/occlusion-demo/"
      : "./occlusion-demo/";
  return (
    <header>
      <div className="head">
        <div className="logo">
          <span>
            <Play size={17} fill="white" />
          </span>
          ShortUs
        </div>
        <div className="beta">프로토타입</div>
        <div className="tools">
          <button type="button" className="credit" onClick={onOpenInfo}>
            <Coins />
            {remainingCredits}
            <span> 크레딧</span>
          </button>
          <button
            type="button"
            className="lab"
            onClick={onOpenLab}
            disabled={isLabDisabled}
          >
            <FlaskConical />
            시연 설정
          </button>
        </div>
      </div>
      <nav className="subnav" aria-label="프로토타입 시연 메뉴">
        <div className="subnav-inner">
          <a
            className="active"
            aria-current="page"
            href={standalone ? "./ShortUs.html" : "./"}
          >
            00 · 스튜디오 · 요금 · 정체 복구
          </a>
          <a href={demos + "index.html"}>01 · 390px 요금표 가림 검증</a>
          <a href={demos + "wait.html"}>02 · 1524px 대기 스위치 검증</a>
          <a href={demos + "evidence.html"}>03 · 실측 데이터</a>
          <a
            className="repo-link"
            href="https://github.com/jungkyuYang/shortus-product-prototype"
            target="_blank"
            rel="noreferrer"
          >
            GitHub ↗
          </a>
        </div>
      </nav>
    </header>
  );
}
