import { Check } from "lucide-react";

interface ResetConfirmDialogProps {
  onReset: () => void;
}

export function ResetConfirmDialog({ onReset }: ResetConfirmDialogProps) {
  return (
    <>
      <h2>새 시연을 시작할까요?</h2>
      <p>
        현재 대본과 제목을 이어서 사용합니다. 모의 잔액은 50크레딧으로
        초기화됩니다.
      </p>
      <button className="btn primary" onClick={onReset}>
        새 시연 시작
      </button>
    </>
  );
}

interface DemoInfoDialogProps {
  onClose: () => void;
}

export function DemoInfoDialog({ onClose }: DemoInfoDialogProps) {
  return (
    <>
      <h2>시연 범위</h2>
      <p>
        완성된 예시로 시작합니다. ‘새 영상’에서 50크레딧으로 시작해 완성 후
        5크레딧을 한 번 차감하는 과정을 확인하세요.
      </p>
      <p>
        소재별로 준비한 세 가지 배경을 사용합니다. 대본에 맞춰 장면을 자동
        생성하지 않습니다. 입력한 첫 네 장면을 장면별로 23자까지 표시합니다.
        영상 생성과 결제는 모의 동작이며 무료 저장은 Chrome·Edge에서 실제 무음
        파일을 만듭니다.
      </p>
      <p>
        요금과 재제작 정책은 2026년 12월 9일·14일 두 차례 직접 체험 및 공식
        도움말 대조를 바탕으로 한 예시입니다. 실제 서버 권한과 프로모션은 출시
        전 확인이 필요합니다.
      </p>
      <button className="btn primary" onClick={onClose}>
        <Check />
        확인
      </button>
    </>
  );
}
