(function initShortUsModel(root, factory) {
  const api = factory();
  root.ShortUsModel = api;
  if (typeof module === 'object' && module.exports) {
    module.exports = api;
  }
})(typeof globalThis !== 'undefined' ? globalThis : this, function createModel() {
  'use strict';

  const PLANS = Object.freeze({
    free: Object.freeze({ id: 'free', name: 'Free', monthlyPriceKrw: 0, monthlyCredits: 50, approxShorts: 8 }),
    creator: Object.freeze({ id: 'creator', name: 'Creator', monthlyPriceKrw: 8900, monthlyCredits: 100, approxShorts: 16 }),
    pro: Object.freeze({ id: 'pro', name: 'Pro', monthlyPriceKrw: 19800, monthlyCredits: 250, approxShorts: 41 }),
    studio: Object.freeze({ id: 'studio', name: 'Studio', monthlyPriceKrw: 99000, monthlyCredits: 1300, approxShorts: 216 }),
  });

  const VALID_STAGES = new Set(['early', 'late', 'done', 'fail']);

  function createWaitCard(stage) {
    const safeStage = VALID_STAGES.has(stage) ? stage : 'early';
    return {
      mode: safeStage,
      notify: false,
      fold: false,
      expired: false,
    };
  }

  function createWaitPair(stage) {
    return [createWaitCard(stage), createWaitCard(stage)];
  }

  /**
   * Pure state transition for a single A/B card in the rendering-wait demo.
   *
   * Key invariants:
   *  1. Cancelling or pressing Esc in the confirmation dialog NEVER triggers
   *     the deadline-expired alert, even if the expiry simulation option was ticked.
   *  2. Confirming edit after deadline expiry preserves auto-complete ("late")
   *     and surfaces an explicit reason instead of switching into broken edit state.
   *  3. Retrying a single card resets ONLY that card without wiping the sibling card.
   */
  function transitionWaitCard(states, cardIndex, action) {
    if (!Array.isArray(states) || cardIndex < 0 || cardIndex >= states.length) {
      return states;
    }

    const next = states.map((item) => ({ ...item }));
    const current = next[cardIndex];

    switch (action.type) {
      case 'toggleNotify':
        if (current.mode === 'early' || current.mode === 'late') {
          current.notify = !current.notify;
        }
        return next;

      case 'toggleFold':
        current.fold = !current.fold;
        return next;

      case 'resolvePreviewModal': {
        if (!action.confirmed) {
          return next;
        }
        if (current.mode !== 'early' || action.expiredDuringConfirm) {
          current.mode = 'late';
          current.expired = true;
          return next;
        }
        current.mode = 'edit';
        current.expired = false;
        return next;
      }

      case 'retryCard':
        next[cardIndex] = createWaitCard('early');
        return next;

      default:
        return next;
    }
  }

  function classifyVisibility(targetRect, viewportRect, blockerRect) {
    if (targetRect.top < viewportRect.top || targetRect.bottom > viewportRect.bottom) {
      return '화면 밖';
    }
    if (blockerRect && targetRect.top < blockerRect.bottom && targetRect.bottom > blockerRect.top) {
      return '퀘스트 팝업에 가림';
    }
    return '보임';
  }

  function firstMonthRevenueDelta(proCount, creatorCount) {
    return creatorCount * PLANS.creator.monthlyPriceKrw - proCount * PLANS.pro.monthlyPriceKrw;
  }

  return {
    PLANS,
    createWaitCard,
    createWaitPair,
    transitionWaitCard,
    classifyVisibility,
    firstMonthRevenueDelta,
  };
});
