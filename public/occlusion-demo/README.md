# 요금표와 편집 화면 비교

[스튜디오로 돌아가기](https://jungkyuyang.github.io/shortus-product-prototype/) · [프로젝트 설명](../../README.md) · [실측 기록](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/evidence.html)

이 폴더의 HTML은 브라우저에서 바로 열 수 있습니다. ZIP을 받았다면 먼저 전체를 풀어 주세요. 버튼을 눌러도 결제, 보상 지급, 알림 권한 요청은 발생하지 않습니다.

## 01 · [모바일 요금표](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/index.html)

**퀘스트 팝업 위치 비교 (A→B)** 에서 ‘요금표 진입’, ‘+120px’, ‘+240px’를 차례로 누릅니다. 390×844 기준으로 A에서 관찰한 결과입니다.

| 진입점에서 이동 | Creator 가격 | 워터마크 제거 조건 |
| --- | --- | --- |
| 0px | 팝업에 가림 | 화면 밖 |
| 120px | 보임 | 팝업에 가림 |
| 240px | 보임 | 보임 |

B에서는 퀘스트 팝업을 목록 아래로 옮깁니다. 화면 밖에 있던 정보와 팝업이 덮은 정보는 구분해서 판정합니다. 재현 화면의 [billing.js](billing.js)는 각 요소의 경계를 읽고 [model.js](model.js)가 가림을 분류합니다.

**최소 요금 안내 비교 (B→C)** 에서는 두 화면 모두 팝업이 목록 아래에 있습니다. 재제작 안내를 유지하고 C의 저장 버튼에만 ‘Creator 월 8,900원부터’를 더합니다. 이 비교에서 추가 차감 조건은 바꾸지 않습니다.

## 02 · [생성 중 편집 스위치](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/wait.html)

1. 초기 상태에서 **가림 직접 검사**를 누릅니다. [wait.js](wait.js)가 스위치 안의 3×3 지점마다 가장 위에 있는 요소를 확인합니다. A는 0/9, 팝업을 아래로 옮긴 B는 9/9가 예상됩니다.
편집을 선택한 뒤 **장면별 자막 편집하기**로 이동하면 두 번째 장면의 자막을 고치고 완성할 수 있습니다. [편집기로 바로 이동](https://jungkyuyang.github.io/shortus-product-prototype/?edit=1)

2. A의 팝업을 접고 다시 검사합니다. 두 카드 모두 9/9가 되면 팝업 위치에 따른 차이를 확인할 수 있습니다. ‘화면 밖’이 표시되면 스위치가 보이도록 스크롤한 뒤 다시 검사합니다.
3. B에서 편집 스위치를 누르고 **확인 중 편집 기한 만료**를 체크한 뒤 **미리보기 선택**을 누릅니다. 자동 완성이 유지됩니다. 취소 또는 Esc로 닫을 때는 만료 처리가 실행되지 않습니다.
4. 한쪽 카드의 **처음부터 시연**을 누르면 다른 카드의 선택은 유지됩니다.

확인창과 기한 처리는 로컬에서 재현합니다. 실서비스에서는 확정 시점에 서버가 편집 가능 여부를 다시 판단해야 합니다.

## 03 · 실측 자료 읽는 법

[evidence.html](evidence.html)에서 12월 14일 무료 계정 한 개로 수집한 세 표와 CSV를 확인할 수 있습니다.

| 파일 | 관찰 단위 | 해석 |
| --- | --- | --- |
| [billing.csv](billing.csv) | 3개 화면 크기 × 3개 스크롤 위치 | 390px 진입점은 Y=175입니다. +120px, +240px는 각각 Y=295, Y=415입니다. |
| [switches.csv](switches.csv) | 각 화면 상태에서 스위치별 9개 지점 | 1524px에서는 팝업을 접기 전후가 달랐고, 768px에서는 처음부터 9개 지점 모두에 도달했습니다. |
| [timeline.csv](timeline.csv) | 한 편의 화면 상태 113회 | 생성 시작 후 68.3초에 편집 기회가 끝나고 109초에 완성됐습니다. 내부 서버의 처리 시간은 확인하지 못했습니다. |

## 로컬 실행과 검증

저장소 루트에서 `public/occlusion-demo/index.html`을 열거나, 이 폴더로 이동한 뒤 아래 명령을 실행합니다. Node.js 외에 별도 패키지가 필요하지 않습니다.

```bash
node test.cjs
```

[test.cjs](test.cjs)는 확인 취소와 기한 만료, 카드별 초기화, 가시성 분류, 첫 달 요금 계산을 검사합니다. 화면에 실제로 포인터가 닿는지는 위의 브라우저 절차로 확인합니다.

- [index.html](index.html)과 [billing.js](billing.js)에서 가격과 팝업 위치를 비교합니다.
- [wait.html](wait.html)과 [wait.js](wait.js)에서 편집 상태를 전환합니다.
- [model.js](model.js)는 두 화면과 테스트가 공유하는 규칙을, [style.css](style.css)는 화면 배치를 정의합니다.
