'use strict';

(function initWaitPage() {
  const { createWaitPair, transitionWaitCard } = window.ShortUsModel;
  const query = (selector) => document.querySelector(selector);
  const modal = query('dialog');
  const readout = query('#readout');

  const STAGE_PROGRESS = { early: 37, late: 65, done: 100 };
  const STAGE_LABELS = {
    early: '장면을 고르고 있어요',
    late: '영상을 만들고 있어요',
    done: '영상이 완성됐어요',
    fail: '제작을 마치지 못했어요',
    edit: '편집을 선택했어요',
  };

  let activeStage = 'early';
  let states = createWaitPair('early');
  let selectedCardIndex = 0;

  function renderSwitchRow(actionName, label, checked) {
    return (
      '<div class="row">' +
        '<span>' + label + '</span>' +
        '<button aria-label="' + label + '" data-action="' + actionName + '" role="switch" aria-checked="' + checked + '">' +
          '<i aria-hidden="true"></i>' +
        '</button>' +
      '</div>'
    );
  }

  function renderPromo(cardIndex, cardState) {
    if (cardIndex === 0 && cardState.fold) {
      return '<div style="padding-top:16px"><button data-action="fold">첫 구독 혜택 펼치기</button></div>';
    }
    const isFloating = cardIndex === 0 && !cardState.fold;
    const foldButton = cardIndex === 0
      ? '<button data-action="fold">' + (cardState.fold ? '펼치기' : '접기') + '</button>'
      : '';
    return (
      '<div class="offer ' + (isFloating ? 'floating' : '') + '">' +
        '<div><b>Pro 첫 구독 혜택</b><span>첫 두 달 월평균 9,900원</span></div>' +
        foldButton +
      '</div>'
    );
  }

  function renderPrimaryLine(cardState) {
    if (cardState.mode === 'early') {
      return renderSwitchRow('preview', '완성 전 미리 보기', false);
    }
    if (cardState.mode === 'late') {
      if (cardState.expired) {
        return '<p role="alert" style="color:#883524;font-weight:700">확인 중 편집 기한이 끝났어요. 자동 완성을 계속합니다.</p>';
      }
      return '<p>영상 조합이 시작되어 편집 전환이 끝났어요.</p>';
    }
    if (cardState.mode === 'edit') {
      return '<p><a href="' + (location.protocol === 'file:' ? (location.pathname.includes('/public/occlusion-demo/') ? '../../ShortUs.html' : '../ShortUs.html') : '../') + '?edit=1" style="display:inline-block;color:#1749b0;font-weight:800;padding:7px 0">장면별 자막 편집하기 →</a></p>';
    }
    if (cardState.mode === 'done') {
      return '<p>22.4초 · 5크레딧 사용 · 남은 40크레딧</p>';
    }
    return '<p>다시 시작하면 이 시연의 처음으로 돌아갑니다.</p>';
  }

  function renderCard(cardIndex) {
    const cardState = states[cardIndex];
    const mode = cardState.mode;
    const progress = STAGE_PROGRESS[mode];
    const isRunning = mode === 'early' || mode === 'late';
    const progressMarkup = progress
      ? '<div class="meter"><progress max="100" value="' + progress + '" aria-label="진행률"></progress><b>' + progress + '%</b></div>'
      : '';
    const secondaryAction = isRunning
      ? renderSwitchRow('notify', '브라우저 알림', cardState.notify)
      : '<button data-action="retry">처음부터 시연</button>';
    const statusText = cardState.notify && isRunning
      ? '알림 켜짐 · 권한 요청 없는 시연'
      : mode === 'early'
        ? '자동 완성 진행 중'
        : '진행 단계 예시입니다.';
    const verdictMarkup =
      mode === 'early'
        ? cardIndex === 0
          ? cardState.fold
            ? '<div class="card-verdict warn">플로팅 팝업을 접어 임시로 노출됨 · 다시 펼치면 편집 스위치가 가려집니다.</div>'
            : '<div class="card-verdict bad">A · 현재: 우측 플로팅 Pro 팝업이 편집 스위치를 가려 바로 누를 수 없습니다.</div>'
          : '<div class="card-verdict ok">B · 개선안: Pro 팝업이 선택지 아래에 있어 68.3초 기한 내 즉시 조작할 수 있습니다.</div>'
        : '';

    return (
      '<article id="w' + cardIndex + '">' +
        '<h2><b>' + (cardIndex ? 'B' : 'A') + '</b>' + (cardIndex ? '선택지 아래에 배치 (개선안)' : '우측 플로팅 Pro 팝업 (현재)') + '</h2>' +
        '<div class="body">' +
          '<div class="step">' +
            '<small>자동 완성　/　진행 상황</small>' +
            '<h3>' + STAGE_LABELS[mode] + '</h3>' +
            progressMarkup +
          '</div>' +
          '<div class="choices">' +
            renderPrimaryLine(cardState) +
            secondaryAction +
            renderPromo(cardIndex, cardState) +
          '</div>' +
          '<small role="status">' + statusText + '</small>' +
          verdictMarkup +
        '</div>' +
      '</article>'
    );
  }

  function draw() {
    readout.replaceChildren();
    document.querySelectorAll('[data-stage]').forEach((btn) => {
      btn.setAttribute('aria-pressed', btn.dataset.stage === activeStage);
    });
    query('.twins').innerHTML = renderCard(0) + renderCard(1);
  }

  function start(stageKey) {
    activeStage = stageKey;
    states = createWaitPair(stageKey);
    draw();
  }

  function refocus(cardIndex, actionName) {
    const target = query('#w' + cardIndex + ' [data-action="' + actionName + '"]') || query('#w' + cardIndex + ' button');
    if (target) target.focus({ preventScroll: true });
  }

  function measureSwitch(cardIndex) {
    const switchBtn = query('#w' + cardIndex + ' [data-action=preview]');
    const label = cardIndex ? 'B' : 'A';
    if (!switchBtn) {
      return label + '　현재 단계에는 편집 스위치가 없습니다.';
    }
    const rect = switchBtn.getBoundingClientRect();
    let hit = 0;
    let out = 0;
    for (const rx of [0.12, 0.5, 0.88]) {
      for (const ry of [0.15, 0.5, 0.85]) {
        const topEl = document.elementFromPoint(rect.left + rect.width * rx, rect.top + rect.height * ry);
        if (!topEl) out += 1;
        else if (switchBtn.contains(topEl)) hit += 1;
      }
    }
    return (
      label + '　' + Math.round(rect.width) + ' × ' + Math.round(rect.height) + 'px　' +
      '도달 ' + hit + '/9 · 가림 ' + (9 - hit - out) + ' · 화면 밖 ' + out
    );
  }

  document.addEventListener('click', (event) => {
    const button = event.target.closest('button');
    if (!button) return;

    if (button.dataset.stage || button.id === 'reset') {
      start(button.dataset.stage || 'early');
      return;
    }

    const action = button.dataset.action;
    if (!action) return;
    const article = button.closest('article');
    if (!article) return;

    const cardIndex = Number(article.id.slice(1));
    if (action === 'preview') {
      selectedCardIndex = cardIndex;
      query('#simulate').checked = false;
      modal.returnValue = 'cancel';
      modal.showModal();
      return;
    }
    if (action === 'notify') {
      states = transitionWaitCard(states, cardIndex, { type: 'toggleNotify' });
      draw();
      refocus(cardIndex, 'notify');
      return;
    }
    if (action === 'fold') {
      states = transitionWaitCard(states, cardIndex, { type: 'toggleFold' });
      draw();
      refocus(cardIndex, 'fold');
      return;
    }
    if (action === 'retry') {
      states = transitionWaitCard(states, cardIndex, { type: 'retryCard' });
      draw();
      refocus(cardIndex, 'preview');
    }
  });

  modal.addEventListener('close', () => {
    const confirmed = modal.returnValue === 'edit';
    const expiredDuringConfirm = query('#simulate').checked;
    states = transitionWaitCard(states, selectedCardIndex, {
      type: 'resolvePreviewModal',
      confirmed,
      expiredDuringConfirm,
    });
    const updated = states[selectedCardIndex];
    if (!confirmed) {
      refocus(selectedCardIndex, 'preview');
      return;
    }
    draw();
    if (updated.mode === 'edit') {
      refocus(selectedCardIndex, 'retry');
    } else {
      refocus(selectedCardIndex, 'notify');
    }
  });

  query('#probe').addEventListener('click', () => {
    const nodes = [0, 1].map((idx) => {
      const span = document.createElement('span');
      span.textContent = measureSwitch(idx);
      return span;
    });
    readout.replaceChildren(...nodes);
  });

  window.addEventListener('resize', () => readout.replaceChildren());
  start('early');
})();
