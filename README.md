# ShortUs Product Prototype

[![CI & Deploy](https://github.com/jungkyuYang/shortus-product-prototype/actions/workflows/deploy.yml/badge.svg)](https://github.com/jungkyuYang/shortus-product-prototype/actions/workflows/deploy.yml)
[![Live Demo](https://img.shields.io/badge/Live%20Demo-GitHub%20Pages-2563eb?logo=githubpages&logoColor=white)](https://jungkyuyang.github.io/shortus-product-prototype/)
[![Tests](https://img.shields.io/badge/Automated%20Tests-34%2F34%20Passing-0f766e)](#5-로컬-실행-및-검증)
[![TypeScript](https://img.shields.io/badge/TypeScript-Strict-3178c6?logo=typescript&logoColor=white)](tsconfig.json)
[![Audit](https://img.shields.io/badge/npm%20audit-0%20vulnerabilities-16a34a)](#5-로컬-실행-및-검증)

쇼더스(ShortUs) 실제 서비스(`shortus.viewus.co.kr`)의 **E2E 서비스 플로우 · AI 파이프라인 109초 지연 분해(후반 2단계 73.7% 편중) · 백엔드 권한/단위경제성 · 반응형 UI/UX** 개선 가설을 검증하기 위해 구현한 풀스택 Product Engineer 프로토타입입니다.
*(열람 링크 전용 임시 공개 · 검색엔진 비노출 `noindex` · 검토 종료 후 비공개 전환 예정)*

> **1클릭 라이브 체험 (설치·로그인 불필요)**
> | 시연 화면 | 검증 가설 | 바로가기 |
> |---|---|---|
> | **00 · 스튜디오 · 요금 · 정체 복구** | H1·H2·H5·H6 통합 시연 · A vs B 나란히 비교 · ARPU 시뮬레이터 (22초 실제 WebM 저장 포함) | [라이브 열기 ↗](https://jungkyuyang.github.io/shortus-product-prototype/) |
> | **01 · 390px 모바일 요금표 가림 검증** | H1 (하단 고정 퀘스트 팝업 하단 배치 A→B · 최소 요금 안내 B→C 분리) | [라이브 열기 ↗](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/index.html) |
> | **02 · 1524px 대기 스위치 가림 검증** | H5 (우측 플로팅 Pro 팝업 하단 배치 · 9점 실시간 검사 · 확인 모달 기한 만료 분기) | [라이브 열기 ↗](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/wait.html) |
> | **03 · 직접 체험 실측 데이터** | 12/14 실측 표 · 원본 CSV 3종 (`billing` · `switches` · `timeline` 113회) | [라이브 열기 ↗](https://jungkyuyang.github.io/shortus-product-prototype/occlusion-demo/evidence.html) |

---

## 1. 시연 녹화 (20초 A/B 비교 전체 흐름)

실제 배포된 GitHub Pages에서 **A(현재) → B(개선안) 즉시 전환 → A vs B 나란히 비교 & 매출 역전(ARPU) 시뮬레이터 → 월간 요금 계산기 → 390px/1524px 가림 판정 뱃지 및 9점 실시간 검사**까지 직접 동작시킨 녹화입니다.

![ShortUs Prototype Live Walkthrough](docs/demo-walkthrough.gif)

> 고화질 원본 영상(H.264 MP4, 960×634, 24fps): [`docs/demo-walkthrough.mp4`](docs/demo-walkthrough.mp4)

---

## 2. 핵심 화면 미리보기

### A vs B 나란히 비교 · 체감 차이 · 매출 역전(ARPU) 시뮬레이터
<img src="docs/05-ab-compare.png" alt="A vs B 이전 이후 화면 비교 및 ARPU 매출 역전 시뮬레이터" width="100%" />

<table>
  <tr>
    <td width="50%">
      <img src="docs/01-studio-export.png" alt="스튜디오 완성 및 A/B 즉시 전환 바" />
      <br /><b>① 스튜디오 완성 · A/B 즉시 전환 · 품질 게이트</b><br />
      상단 A/B 바로 <code>A · 현재(Before)</code>와 <code>B · 개선안(After)</code>을 1클릭 전환하며 <code>Creator 월 8,900원부터 · 같은 대본 추가 차감 0</code>과 4항목 품질 검수를 바로 체감할 수 있습니다.
    </td>
    <td width="50%">
      <img src="docs/02-plans-modal.png" alt="4주 제작량 계산기 및 단가 분리 요금 모달" />
      <br /><b>② 4주 제작량 계산기 · 한도/체감 단가 분리 모달</b><br />
      ‘월 0편’ 초기값 문제를 해소하고, <code>한도 편당 단가(458~556원)</code>와 <code>내 제작량 기준 체감 단가</code>를 분리 표기합니다.
    </td>
  </tr>
  <tr>
    <td width="50%">
      <img src="docs/03-occlusion-billing.png" alt="390px 모바일 요금표 A/B 가림 비교 및 판정 뱃지" />
      <br /><b>③ 390px 모바일 요금표 퀘스트 팝업 가림 A/B &amp; 판정 뱃지</b><br />
      하단 고정 퀘스트 팝업이 Creator 가격·제거 조건을 가리는 문제(A)와 목록 아래 배치(B)의 차이를 실시간 판정 뱃지·결과 비교 카드로 보여줍니다.
    </td>
    <td width="50%">
      <img src="docs/04-occlusion-wait.png" alt="1524px 대기 중 플로팅 Pro 팝업 가림 A/B 및 9점 실시간 검사" />
      <br /><b>④ 1524px 대기 중 편집 스위치 가림 A/B &amp; 9점 실시간 검사</b><br />
      우측 플로팅 Pro 팝업을 선택지 아래로 옮겨 <code>도달 0/9 → 9/9</code>와 카드별 판정 안내를 즉시 검증하고, 편집 전환 확인 모달 중 기한 만료(68.3초) 시 자동 완성을 안전하게 유지합니다.
    </td>
  </tr>
</table>

---

## 3. Product Engineer 4대 분석 축 & 구현 범위 (4시간 스코프 컷)

단순 UI 수정에 그치지 않고 **서비스 플로우·백엔드 권한 정합·AI 파이프라인 109초 지연 분해(디자인 39.6초 + 영상 조합 40.7초 = 후반 73.7%)·운영 안정성(조용한 실패 5항목)**까지 통합 진단한 뒤, 4시간 안에 직접 검증할 수 있는 최소 단위부터 배포했습니다.

| 주제 | 가설 & 풀스택 설계 | 구현 완료 (라이브에서 직접 확인 가능) | 중기 아키텍처 제안 / 의도적 스코프 컷 |
|---|---|---|---|
| **지정 주제**<br>유료 전환율 | **H1** 하단 고정 퀘스트 팝업 하단 이동 + 최소 요금·0차감 안내<br>**H2** 4주 제작량 계산기 + 한도/체감 단가 분리 모달 | • 기존 워터마크 비교 토글 보존 + B/C 가격 안내 전환(`시연 설정`)<br>• 390px 퀘스트 팝업 A/B 배치 및 B/C 가격 문구 분리 비교기<br>• 4주 추천 계산기 + 한도/체감 단가 분리 + Pro→Creator 매출 역전(ARPU) 시뮬레이터 | • **단일 `GET /entitlement-policy` API**로 프론트 문구·권한 드리프트 제거<br>• 온보딩 7문항 → 요금 계산기 프로필 연동<br>• 실제 PG 결제 · A/B 트래픽 배정 서버 |
| **자유 주제**<br>제품 만족도 | **H5** 우측 플로팅 Pro 팝업 하단 배치 + 기한·정체 0-크레딧 가드<br>**H6** 4항목 품질 게이트 + 게스트 1:1 프리셋 | • 1524px Pro 팝업 A/B 비교 + 9점 실시간 포인터 가림 검사(`0/9 → 9/9`)<br>• 편집 전환 확인 모달 기한 만료·취소/Esc 안전 상태 모듈(`model.js`)<br>• 68% 정체/실패 시 `job_id` 0-크레딧 유지, 원클릭 재시도<br>• 4항목 품질 게이트(Safe-Zone 포함), 게스트 1:1 프리셋, 22초 WebM 저장 | • **장면별 TTS∥스톡 병렬 팬아웃**으로 후반 73.7% 실지연 단축<br>• **워터마크 재제작 에셋 캐시**로 LLM·TTS 중복 원가 절감<br>• **Queue vs Stage p50/p90** 분리 계측 및 조용한 실패 5항목(`Safe-Zone`·무음·정지·중복 차감·오버레이) 자동 경보 |

---

## 4. 아키텍처 및 코드 설계 포인트

프레임워크 비의존 **순수 도메인 계층(`src/domain/`)**과 **60fps 캔버스 재생 격리(`VideoStage`)**, 그리고 **무의존성 기하·상태 검증기(`public/occlusion-demo/`)**로 책임을 분리했습니다.

```mermaid
flowchart LR
  subgraph UI["React 19 + TypeScript UI (src/components/)"]
    App["App.tsx<br/>조합 루트 · Header · ModeBar"]
    Hook["hooks/useStudioController.ts<br/>상태·타이머·텔레메트리 제어"]
    Stage["VideoStage.tsx<br/>60fps Canvas 격리"]
    Panels["Script / Render / Export<br/>dialogs/* (4개 모달 분리)"]
  end

  subgraph Media["Canvas & WebM Adapter (src/media/)"]
    Renderer["shortPreviewRenderer.ts<br/>4장면 540×960 결정적 렌더"]
    Exporter["webmExporter.ts<br/>22초 무음 WebM 저장"]
  end

  subgraph Domain["Pure Domain Layer (src/domain/)"]
    Plans["plans.ts<br/>4티어 단가·포맷·ARPU 역전"]
    Machine["renderMachine.ts<br/>정체 0차감·완료 1회 차감"]
    Gate["qualityGate.ts<br/>제목·대본·장면분할·안전영역"]
    Tele["telemetry.ts<br/>이벤트 로그·표본 크기 산출"]
  end

  subgraph Verifier["Occlusion A/B Verifier (public/occlusion-demo/)"]
    Billing["index.html + billing.js<br/>390px 요금표 A/B · B/C"]
    Wait["wait.html + wait.js + model.js<br/>1524px 9점 검사 · 기한 분기"]
    CSV["billing / switches / timeline CSV"]
  end

  App --> Hook
  App --> Stage
  App --> Panels
  Stage --> Renderer
  Hook --> Exporter
  Exporter --> Renderer
  Hook --> Machine
  Hook --> Gate
  Hook --> Tele
  Panels --> Plans
  Panels --> Gate
  App -.->|상단 내비| Billing
  App -.->|상단 내비| Wait
  Wait --> CSV
```

### 주요 엔지니어링 디테일
- **Strict TypeScript:** `strict`, `noUnusedLocals`, `noUnusedParameters`, `noFallthroughCasesInSwitch` 활성화 (`tsconfig.json`).
- **60fps 리렌더 격리:** Canvas 애니메이션 루프를 `VideoStage` 내부로 격리해 재생 중에도 폼·요금 패널이 불필요하게 재렌더링되지 않습니다.
- **순수 상태 머신 + 회귀 테스트 34건:**
  - `src/domain/__tests__/prototype.test.ts` (**Vitest 26건**): 정체/실패 시 0-크레딧 보호, 완료 시 1회 차감, `firstMonthRevenueDeltaKrw(1, 2) === -2000` ARPU 역전 방어, 한도 vs 체감 단가 분리 계산, `NaN` 입력 방어, 표본 크기 산출(13,914 / 1,266 / 3,122명).
  - `public/occlusion-demo/test.cjs` (**Node 무의존성 8건**): 편집 전환 확인 모달 취소/Esc 시 기한 만료 오발동 차단, 기한 만료 확정 시 자동 완성 유지, 단일 카드 초기화 격리, 9점 가시성 분류.
- **오프라인 안전 경계:** 외부 API 호출, 실제 결제, 로컬 스토리지 쓰기를 모두 `0건`으로 제한했습니다.

---

## 5. 로컬 실행 및 검증

```bash
npm ci
npm run check     # TypeScript 검사 + 자동 테스트 34건(Vitest 26 + Node 8) + 프로덕션 빌드
npm run dev       # 로컬 개발 서버 실행 (http://localhost:5173)
```

| 명령어 | 수행 내용 |
|---|---|
| `npm run typecheck` | `tsc --noEmit` 타입 무결성 검사 |
| `npm test` | Vitest 26건 + `public/occlusion-demo/test.cjs` 8건 (총 34건) |
| `npm run build` | 타입 검사 + GitHub Pages 배포용 `dist/` 빌드 |
| `npm run build:singlefile` | 오프라인 단독 실행용 `dist/ShortUs.html` 번들 생성 |
| `npm run check` | `typecheck` → `test` → `build` 1커맨드 전체 검증 (CI 동일) |

---

## 6. AI 도구 활용 및 직접 교정한 결함

- **본인 주도:** 쇼더스 7단계 퍼널 2회 직접 체험, 공식 도움말·경쟁 가격(OpusClip) 대조, 세그먼트 분리 및 우선순위·스코프 컷 확정.
- **AI 활용 (Codex/에이전트):** 반복 계측 기록, React/TypeScript 컴포넌트 및 단위 테스트 초안 작성, 독립 레드팀 반박 검토.
- **직접 잡아낸 대표 결함 3건:**
  1. **초기 가설 재검증 철회:** 1차 체험의 ‘워터마크 토글 부재·장면 66% 소실’ 추정을 2차 재체험·공식 도움말 대조로 반증해 철회.
  2. **요금 모달 단가 착시 교정:** `Studio 최대 216편` 옆에 내 12편 기준 단가(`8,250원`)를 붙여 혼동을 주던 문제를 한도 단가(`458원`) vs 체감 단가(`8,250원`) 분리 표기 + Vitest 회귀 테스트로 잠금.
  3. **경계 상태·성능 버그 수정:** 편집 전환 확인 모달 취소/Esc 시 기한 만료 경고가 오발동하던 버그와 60fps 전체 리렌더 병목을 `model.js`·`VideoStage`로 격리 해결.

---

## License

MIT License — see [`LICENSE`](LICENSE). 본 저장소는 채용 사전 과제용 프로토타입이며 쇼더스(ShortUs)의 실제 소스 코드나 비공개 데이터를 포함하지 않습니다.
