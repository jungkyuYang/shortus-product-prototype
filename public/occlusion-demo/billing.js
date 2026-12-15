'use strict';

(function initBillingOcclusionDemo() {
  const { classifyVisibility } = window.ShortUsModel;
  const query = (selector) => document.querySelector(selector);
  const queryAll = (selector) => Array.from(document.querySelectorAll(selector));
  let cards = [];

  const MODAL_COPY = {
    reward: ['첫 제작 보상', '5크레딧 · 실제 지급되지 않습니다.'],
    pro: ['Pro 선택', '월 19,800원 · 첫 구독 시 둘째 달 0원 · 결제 전 시연 종료'],
    creator: ['Creator 선택', '월 8,900원 · 워터마크 제거 · 결제 전 시연 종료'],
  };

  function renderCardMarkup(index, showHintComparison) {
    const isFixed = !showHintComparison && index === 0;
    const showPriceHint = showHintComparison && index === 1;
    const badgeIndex = (showHintComparison ? 1 : 0) + index;
    const badge = badgeIndex === 0 ? 'A' : badgeIndex === 1 ? 'B' : 'C';
    const headingText = isFixed
      ? '하단 고정'
      : showPriceHint
        ? '목록 아래 + 저장 안내'
        : '목록 아래';
    const rewardMarkup =
      '<div class="reward ' + (isFixed ? 'fixed' : '') + '">' +
        '<span><b>퀘스트</b>글·링크로 쇼츠 만들기 완료</span>' +
        '<button data-act="reward">5크레딧 받기</button>' +
      '</div>';

    return (
      '<article id="v' + index + '">' +
        '<h2><b>' + badge + '</b>' + headingText + '</h2>' +
        '<button class="context">' +
          '<b>워터마크 없이 저장</b>' +
          '<span>구독 후 이 영상을 다시 만들어야 해요.</span>' +
          '<span style="min-height:23px;color:#1d4ed8">' + (showPriceHint ? 'Creator 월 8,900원부터' : '') + '</span>' +
        '</button>' +
        '<div class="view">' +
          '<div class="sheet" tabindex="0" aria-label="' + (index ? '오른쪽' : '왼쪽') + ' 요금표">' +
            '<div class="tariff pro">' +
              '<h3>Pro　추천</h3>' +
              '<p>매일 1편 이상 · 월 250크레딧</p>' +
              '<strong>19,800원/월</strong>' +
              '<em>첫 구독 시 둘째 달 0원<br>셋째 달부터 월 19,800원<br>화자 따라가기 · 원본 자막 가리기</em>' +
              '<button data-act="pro">한 달 더 받고 Pro 시작</button>' +
              '<small>첫 달에 환불하면 선물 한 달은 없어요</small>' +
            '</div>' +
            '<div class="tariff creator">' +
              '<h3>Creator</h3>' +
              '<p>내 채널 이름으로, 내 목소리로</p>' +
              '<strong>8,900원/월</strong>' +
              '<small>월 100크레딧 · 약 16편</small>' +
              '<em>워터마크 제거</em>' +
              '<button data-act="creator">Creator 구독하기</button>' +
            '</div>' +
            (isFixed ? '' : rewardMarkup) +
            '<div class="space"></div>' +
          '</div>' +
          (isFixed ? rewardMarkup : '') +
        '</div>' +
        '<small class="status"></small>' +
      '</article>'
    );
  }

  function pillClass(stateText) {
    if (stateText === '보임') return 'ok';
    if (stateText === '퀘스트 팝업에 가림') return 'bad';
    return 'out';
  }

  function updateStatus(cardEl) {
    const rectOf = (selector) => cardEl.querySelector(selector).getBoundingClientRect();
    const viewRect = rectOf('.view');
    const rewardRect = rectOf('.reward');
    const priceState = classifyVisibility(rectOf('.creator strong'), viewRect, rewardRect);
    const featureState = classifyVisibility(rectOf('.creator em'), viewRect, rewardRect);
    const statusEl = cardEl.querySelector('.status');
    statusEl.className = 'status verdict-row';
    statusEl.innerHTML =
      '<span class="vpill ' + pillClass(priceState) + '">Creator 가격: ' + priceState + '</span>' +
      '<span class="vpill ' + pillClass(featureState) + '">워터마크 제거 조건: ' + featureState + '</span>';
  }

  function syncStepButtons() {
    queryAll('[data-y]').forEach((btn) => {
      const targetY = Number(btn.dataset.y);
      const allMatched = cards.every(
        (card) => Math.abs(card.querySelector('.sheet').scrollTop - targetY) < 1,
      );
      btn.setAttribute('aria-pressed', allMatched);
    });
  }

  function scrollBothTo(scrollY) {
    for (const card of cards) {
      card.querySelector('.sheet').scrollTop = scrollY;
      updateStatus(card);
    }
    syncStepButtons();
  }

  function renderComparison(showHintComparison) {
    query('#layout').setAttribute('aria-pressed', !showHintComparison);
    query('#hint').setAttribute('aria-pressed', showHintComparison);
    query('.note').textContent = showHintComparison
      ? '두 안에서 퀘스트 팝업은 목록 아래에 있습니다. 재제작 안내는 같습니다. 플랜 이름과 월 요금을 미리 보여주면 적합한 플랜을 더 쉽게 찾을 수 있을까요?'
      : '첫 화면에서 Creator 가격을, 120px 아래에서는 워터마크 제거 조건을 찾아보세요. 퀘스트 보상(5크레딧)은 동일하게 유지했습니다.';
    query('.duo').innerHTML = [0, 1]
      .map((index) => renderCardMarkup(index, showHintComparison))
      .join('');
    cards = queryAll('article');

    for (const card of cards) {
      const sheet = card.querySelector('.sheet');
      sheet.addEventListener('scroll', () => {
        updateStatus(card);
        syncStepButtons();
      });
      card.querySelector('.context').addEventListener('click', () => {
        sheet.scrollTop = 175;
        sheet.focus({ preventScroll: true });
        sheet.scrollIntoView({ block: 'nearest' });
      });
      card.addEventListener('click', (event) => {
        const actionKey = event.target.dataset.act;
        if (!actionKey || !MODAL_COPY[actionKey]) return;
        const [title, detail] = MODAL_COPY[actionKey];
        query('#title').textContent = title;
        query('#detail').textContent = detail;
        query('dialog').showModal();
      });
      sheet.addEventListener('focusin', (event) => {
        if (!event.target.matches('button:focus-visible')) return;
        const btnRect = event.target.getBoundingClientRect();
        const sheetRect = sheet.getBoundingClientRect();
        if (btnRect.top < sheetRect.top || btnRect.bottom > sheetRect.bottom - 112) {
          sheet.scrollTop += btnRect.top - sheetRect.top - 110;
        }
      });
    }
    scrollBothTo(175);
  }

  queryAll('[data-y]').forEach((btn) => {
    btn.addEventListener('click', () => scrollBothTo(Number(btn.dataset.y)));
  });
  query('#layout').addEventListener('click', () => renderComparison(false));
  query('#reset').addEventListener('click', () => renderComparison(false));
  query('#hint').addEventListener('click', () => renderComparison(true));
  renderComparison(false);
})();
