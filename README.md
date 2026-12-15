# ShortUs · 게시 전 두 가지 결정, 자막 수정과 첫 구독

[![GitHub Actions 빌드 및 배포](https://github.com/jungkyuYang/shortus-product-prototype/actions/workflows/deploy.yml/badge.svg?branch=main)](https://github.com/jungkyuYang/shortus-product-prototype/actions/workflows/deploy.yml)

쇼더스에서 영상 두 편을 만들며 팝업이 사용자의 선택을 가리는 두 화면을 발견했습니다. 모바일에서는 **가격과 워터마크 제거 조건**을 한눈에 보기 어려웠고, PC에서는 **편집을 선택할 수 있는 시간**이 흐르는 동안 스위치가 가려졌습니다.

두 가지를 먼저 구현했습니다. 완성 화면에서는 기존 워터마크 비교와 무료 저장을 유지하고 최저 요금만 따로 비교합니다. 제작 중에는 편집 기회를 놓치지 않고 원하는 자막을 고친 뒤 완성할 수 있게 했습니다.

**[요금표 비교](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/index.html) · [편집 스위치 검사](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/wait.html) · [통합 스튜디오](https://jungkyuyang.github.io/shortus-product-prototype/) · [실측 기록](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/evidence.html)**

설치나 로그인 없이 열 수 있는 공개 프론트엔드 프로토타입입니다. 실제 결제, 서버 영상 생성, 고객 대상 실험은 실행하지 않습니다.

## 직접 해보기

1. **[완성한 영상의 요금 확인](https://jungkyuyang.github.io/shortus-product-prototype/)**　A와 B에서 ‘워터마크 없이 저장’을 눌러 보세요. 둘 다 미리보기가 바뀝니다. B에서만 선택지 옆에 최저 요금을 보여 줍니다. 요금제 확인에서 주 3편과 주 20편을 번갈아 선택해 보세요. 주 20편이면 4주 80편입니다. Creator는 약 64편이 부족하므로 결제 확인 전에 제작량이나 요금제를 다시 선택해야 합니다.
2. **[완성 전 자막 편집](https://jungkyuyang.github.io/shortus-product-prototype/?edit=1)**　장면 2의 자막을 바꾸고 ‘자막 적용하고 완성하기’를 누르세요. 완성 뒤 ‘장면별 자막 수정’에서 변경을 확인할 수 있습니다. 새 영상에서는 여행, 테크, 크리에이터 소재를 바꿔 보세요. 배경은 소재별로 준비한 세 가지 예시이며, 임의 대본에 맞춰 생성하지 않습니다.

![두 번째 장면 자막을 변경한 편집 화면](docs/06-edit.png)

## 화면 가림과 요금 합계 확인

| 화면 | 직접 해보기 | 확인할 결과 |
| --- | --- | --- |
| [01 모바일 요금표](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/index.html) | 요금표 진입 → +120px → +240px | A에서는 팝업이 가격과 제거 조건을 차례로 가립니다. B에서는 팝업이 목록 아래로 이동합니다. |
| [02 생성 대기](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/wait.html) | **가림 직접 검사**를 누른 뒤 A의 팝업을 접고 다시 검사 | 처음에는 A 0/9, B 9/9입니다. A의 팝업을 접으면 양쪽 모두 9/9입니다. |
| [00 통합 스튜디오](https://jungkyuyang.github.io/shortus-product-prototype/) | **나란히 비교 · 매출 계산**에서 Pro 감소 1명으로 두고 Creator를 2명에서 3명으로 변경 | 첫 달 요금 합계 변화가 −2,000원에서 +6,900원으로 바뀝니다. 할인과 환불을 제외한 예시입니다. |

![모바일 요금표와 편집 스위치의 변경 전후를 비교하는 시연](docs/demo-walkthrough.gif)

[시연 영상 열기 · MP4](docs/demo-walkthrough.mp4) · [세부 조작법과 원본 CSV](public/occlusion-demo/README.md)

## 무엇을 확인했나

**관찰 범위**　무료 계정 1개로 12월 9일과 14일에 영상 두 편을 만들고 결제 직전까지 진행했습니다. 아래 수치는 특정 화면에서 재현한 결과입니다. 사용자 전체의 발생률, 실제 구독률과 만족도 변화는 측정하지 않았습니다.

### 1. 유료 전환 · 가격을 찾는 데 드는 수고 줄이기

390×844 화면에서 요금표에 들어가자 퀘스트 팝업이 Creator 가격을 덮었습니다. 120px 더 내리면 가격은 보이지만 워터마크 제거 조건이 가려졌습니다. 240px 내린 지점에서 두 정보가 함께 보였습니다.

![퀘스트 팝업을 하단 고정에서 요금제 목록 아래로 옮긴 비교](docs/03-occlusion-billing.png)

- **A → B**　팝업 위치만 바꿉니다. 가격을 찾기 쉬워지는지 확인합니다.
- **B → C**　배치와 재제작 안내는 그대로 두고 C에만 ‘Creator 월 8,900원부터’를 추가합니다.
- **통합 시연**　스튜디오의 A/B는 요금표의 B/C와 같은 가격 문구 비교입니다. 기존 서비스 화면을 그대로 복제한 실험군은 아닙니다.　통합 스튜디오에서 같은 대본의 재제작 비용과 4주 제작량별 단가를 설명합니다. 온보딩 응답 자동 연동과 서버 권한 조회는 제안 단계입니다.

무료 혜택을 줄이면 기존 사용자가 이탈할 수 있습니다. 우선 가격을 이해하기 쉽게 만들고, 저가 요금제 안내가 Pro 매출에 미치는 영향도 살피기로 했습니다.

### 2. 제품 만족도 · 편집 기한 전에 선택할 수 있게 하기

두 번째 영상은 109초에 완성됐고, 68.3초에 영상 조합이 시작되면서 편집 선택이 끝났습니다. 1524px 화면에서는 그 전에 팝업이 스위치를 덮었습니다. 같은 검사에서 768px 화면의 스위치는 정상적으로 조작할 수 있었습니다.

![팝업을 스위치 아래로 옮기기 전후의 포인터 도달 검사](docs/04-occlusion-wait.png)

- **0/9 → 9/9**　38×22px 스위치 위 9개 지점에서 포인터가 스위치에 닿는지 확인한 결과입니다. 사용자를 대상으로 한 성공률은 별도 측정이 필요합니다.
- **확인 중 기한 만료**　편집을 확정할 때 기한이 지났다면 자동 완성을 유지합니다. 취소나 Esc로 닫으면 만료 처리를 하지 않습니다.
- **109초와 68%**　한 편의 진행 상태를 113회 기록했습니다. 디자인과 영상 조합이 80.3초를 차지했습니다. 스튜디오의 진행률 68% 정체는 복구 과정을 보여 주기 위해 만든 상황입니다.

편집 확인 뒤 **장면별 자막 편집하기**를 누르면 미리보기가 열립니다. 처음 네 문장을 사용하며 빈 장면과 23자 초과 여부를 표시합니다. 자막 위치 설정과 모의 차감량 점검은 게시 앱의 실제 겹침이나 서버 원장을 검사하지 않습니다.

대기 시간 예측과 병렬 처리의 효과를 판단하려면 서버 대기열과 단계별 처리 시간을 따로 측정해야 합니다. 먼저 화면에서 확인할 수 있는 편집 기회와 재시도 동작을 다뤘습니다.

## 효과를 어떻게 판정할까

먼저 신규 사용자 5명에게 월 12편을 만들 때의 최소 요금과 재제작 조건을 찾아 설명하고, 제한 시간 안에 편집을 선택한 뒤 재시도 비용을 확인해 달라고 요청합니다. 어디서 막히는지 관찰하고 결과물을 그대로 게시할지도 묻습니다. 이 단계에서는 구독률 변화를 추정하지 않습니다.

가림은 먼저 고칩니다. 요금표 데모에서 A→B는 위치 변경을 재현합니다. 실제 서비스에서 다음 두 실험을 진행한다면 서로 다른 무료 계정을 실험별로 1:1 무작위 배정하고 재방문 시 배정을 유지합니다.

| 주제와 변경점 | 행동 지표 | 함께 확인할 지표 |
| --- | --- | --- |
| 유료 전환 · 첫 완성 화면에서 최저 요금 안내만 변경(B→C). 재제작 안내는 동일 | 배정 계정 중 14일 내 서버에서 첫 구독을 확인한 비율 | 마지막 배정 28일 뒤 환불을 반영한 계정당 순매출, 요금제 구성, 환불률 |
| 만족도 · 첫 생성 진입 시 배정하고 편집이 가능한 시점에 대한 안내만 변경. 스위치와 재시도 비용은 양쪽 모두 동일 | 배정 계정 중 24시간 내 첫 완료 화면에 도달한 비율 | 완료·중단 사용자 모두에게 묻는 5점 만족도 분포와 응답률, 7일 내 두 번째 제작률 |

[표본 계산 코드](src/domain/telemetry.ts)의 값은 예시입니다. 실제 기준율과 유입량, 사업적으로 의미 있는 최소 차이를 확인한 뒤 모집 규모를 정합니다.

중복 차감, 권한 오류 또는 핵심 조작 가림이 재현되면 즉시 원복합니다. 정산 후 대조군 대비 계정당 순매출이 10% 이상 줄거나 환불률이 5%p 이상 오르면 변경을 되돌립니다.

<details>
<summary><strong>통합 스튜디오 화면 3장 · 단가 계산과 저장 전 검수</strong></summary>

![개선안과 기존 화면을 나란히 비교하고 요금 합계를 바꾸는 화면](docs/05-ab-compare.png)

![자막 편집과 요금 안내가 있는 통합 완성 화면](docs/01-studio-export.png)

![최대 제작량 기준과 실제 제작량 기준의 편당 비용을 구분하는 계산기](docs/02-plans-modal.png)

Studio 월 99,000원은 약 216편 기준 약 458원, 월 12편 기준 8,250원입니다. 두 값의 분모를 화면에 분리했습니다.

</details>

## 코드에서 확인할 설계

```mermaid
flowchart TD
  App["App.tsx"] --> Hook["useStudioController"]
  App --> UI["패널과 다이얼로그"]
  App --> Stage["VideoStage"]
  Hook --> State["renderMachine · qualityGate · telemetry"]
  UI --> Editor["CaptionEditor · 장면별 자막"]
  UI --> Plans["plans · 단가 계산"]
  Hook --> Export["webmExporter"]
  Stage --> Canvas["shortPreviewRenderer"]
  Export --> Canvas
  App --> Nav["StudioHeader"]
  Nav --> Billing["index.html · billing.js"]
  Nav --> Wait["wait.html · wait.js"]
  Nav --> Evidence["evidence.html"]
  Billing --> Model["model.js"]
  Wait --> Model
  Evidence --> CSV["billing · switches · timeline CSV"]
```

| 코드 | 구현 범위와 한계 |
| --- | --- |
| [App](src/App.tsx) · [컨트롤러](src/hooks/useStudioController.ts) · [다이얼로그](src/components/dialogs) | 화면 조합, 상태·타이머, 모달 동작을 분리했습니다. |
| [재생](src/components/VideoStage.tsx) · [미디어](src/media) | Canvas 재생 루프를 분리했습니다. 재생 속도는 기기에 따라 달라집니다. 지원 브라우저에서 540×960, 약 22초의 무음 WebM을 저장합니다. |
| [크레딧 상태](src/domain/renderMachine.ts) · [품질 검사](src/domain/qualityGate.ts) | 정체·실패 중에는 잔액을 유지하고 완료 뒤 늦게 도착한 이벤트를 무시합니다. 로컬 상태 처리입니다. 운영에서는 서버 원장이 같은 `job_id`에 한 번만 차감을 확정해야 합니다. |
| [요금과 대기 화면](public/occlusion-demo/README.md) | 요금표는 요소의 겹침을 계산하고, 대기 화면은 브라우저의 `elementFromPoint`로 직접 검사합니다. 실측 자료는 `evidence.html`에서 내려받습니다. |

## 실행과 검증

저장소 루트에서 Node.js 22와 npm을 사용합니다.

```bash
npm ci
npm run check
npm run dev
```

- [GitHub Actions](.github/workflows/deploy.yml)는 타입 검사, [Vitest](src/domain/__tests__/prototype.test.ts), [Node 테스트](public/occlusion-demo/test.cjs), Vite 빌드를 수행합니다. main 브랜치에 푸시하면 검증 후 GitHub Pages에 배포합니다.
- [요금표와 대기 화면](public/occlusion-demo/README.md)의 실제 가림은 브라우저에서 확인합니다. 단위 테스트는 이를 판정하는 규칙과 상태 전이를 검증합니다.
- `npm run build:singlefile`은 스튜디오를 `dist/ShortUs.html`로 만듭니다. 빌드 후에는 `dist` 전체를 사용하세요. 소스 백업 ZIP에서는 압축을 푼 뒤 최상위 `ShortUs.html`을 열고 `public/occlusion-demo/` 폴더도 유지하세요.

## 작업 과정

두 차례의 체험과 문제 분석, 초기 시연 검토에 약 4시간을 집중해 썼습니다. 이후 비교 조건과 편집 흐름을 추가로 보완했습니다. Codex를 화면 계측, React·TypeScript 구현, 테스트 작성과 문서 검토에 활용했습니다.

두 번째 체험에서 워터마크 비교 기능이 이미 있다는 것을 확인해 신규 기능 제안을 철회했습니다. 단가 계산의 분모 혼동과 모달 취소 후 잘못된 만료 처리는 수정하고 재발 방지 테스트를 추가했습니다.

[MIT 라이선스](LICENSE) · 쇼더스 실제 서비스와 별도로 만든 시연용 코드입니다.
