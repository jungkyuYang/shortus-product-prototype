'use strict';

const assert = require('node:assert/strict');
const loaded = require('./model.js');
const {
  PLANS,
  createWaitPair,
  transitionWaitCard,
  classifyVisibility,
  firstMonthRevenueDelta,
} = loaded && loaded.createWaitPair ? loaded : globalThis.ShortUsModel;

const tests = [
  ['1. 초기 생성 시 A/B 두 카드가 독립된 early 상태로 초기화된다', () => {
    const pair = createWaitPair('early');
    assert.equal(pair.length, 2);
    assert.deepEqual(pair[0], { mode: 'early', notify: false, fold: false, expired: false });
    assert.deepEqual(pair[1], { mode: 'early', notify: false, fold: false, expired: false });
    assert.notEqual(pair[0], pair[1]);
  }],

  ['2. [회귀] 확인창에서 기한 만료 옵션을 켜고 취소/Esc로 닫으면 상태가 오염되지 않는다', () => {
    const initial = createWaitPair('early');
    const afterCancel = transitionWaitCard(initial, 1, {
      type: 'resolvePreviewModal',
      confirmed: false,
      expiredDuringConfirm: true,
    });
    assert.equal(afterCancel[1].mode, 'early');
    assert.equal(afterCancel[1].expired, false);
  }],

  ['3. 확인 중 기한이 만료된 상태에서 확정을 누르면 자동 완성(late)을 유지하고 이유를 표시한다', () => {
    const initial = createWaitPair('early');
    const afterExpiredConfirm = transitionWaitCard(initial, 1, {
      type: 'resolvePreviewModal',
      confirmed: true,
      expiredDuringConfirm: true,
    });
    assert.equal(afterExpiredConfirm[1].mode, 'late');
    assert.equal(afterExpiredConfirm[1].expired, true);
    assert.equal(afterExpiredConfirm[0].mode, 'early');
  }],

  ['4. 기한 내 정상 확정 시 해당 카드만 편집 상태(edit)로 전환된다', () => {
    const initial = createWaitPair('early');
    const afterConfirm = transitionWaitCard(initial, 1, {
      type: 'resolvePreviewModal',
      confirmed: true,
      expiredDuringConfirm: false,
    });
    assert.equal(afterConfirm[1].mode, 'edit');
    assert.equal(afterConfirm[1].expired, false);
    assert.equal(afterConfirm[0].mode, 'early');
  }],

  ['5. [회귀] 한쪽 카드의 처음부터 시연(retryCard)이 반대쪽 카드의 접힘·알림 상태를 지우지 않는다', () => {
    let pair = createWaitPair('early');
    pair = transitionWaitCard(pair, 0, { type: 'toggleFold' });
    pair = transitionWaitCard(pair, 0, { type: 'toggleNotify' });
    pair = transitionWaitCard(pair, 1, {
      type: 'resolvePreviewModal',
      confirmed: true,
      expiredDuringConfirm: false,
    });
    assert.equal(pair[0].fold, true);
    assert.equal(pair[0].notify, true);
    assert.equal(pair[1].mode, 'edit');

    pair = transitionWaitCard(pair, 1, { type: 'retryCard' });
    assert.equal(pair[1].mode, 'early');
    assert.equal(pair[0].fold, true);
    assert.equal(pair[0].notify, true);
  }],

  ['6. 완료(done)나 실패(fail) 상태에서는 알림 토글이 무시된다', () => {
    const donePair = createWaitPair('done');
    const next = transitionWaitCard(donePair, 0, { type: 'toggleNotify' });
    assert.equal(next[0].notify, false);
  }],

  ['7. 요금표 가시성 분류기가 화면 밖·퀘스트 팝업 가림·보임을 정확히 구분한다', () => {
    const viewport = { top: 0, bottom: 364 };
    const reward = { top: 254, bottom: 348 };
    assert.equal(classifyVisibility({ top: 400, bottom: 420 }, viewport, reward), '화면 밖');
    assert.equal(classifyVisibility({ top: 270, bottom: 295 }, viewport, reward), '퀘스트 팝업에 가림');
    assert.equal(classifyVisibility({ top: 120, bottom: 145 }, viewport, reward), '보임');
  }],

  ['8. Pro 1명(19,800원) 대비 Creator 2명(17,800원)의 첫 달 매출 역전(-2,000원)이 정합한다', () => {
    assert.equal(PLANS.creator.monthlyPriceKrw, 8900);
    assert.equal(PLANS.pro.monthlyPriceKrw, 19800);
    assert.equal(firstMonthRevenueDelta(1, 2), -2000);
  }],
];

let passed = 0;
for (const [name, fn] of tests) {
  fn();
  passed += 1;
}
console.log(`PASS ${passed}/${tests.length} ShortUs domain tests`);
