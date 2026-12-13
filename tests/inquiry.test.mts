import assert from 'node:assert/strict';
import test from 'node:test';
import { buildInquiry, validArea, jobs, places } from '../app/content.ts';

test('area in square metres is optional, finite and strictly positive', () => {
  for (const value of ['', ' ', '1', '19.5', '20,25', ' 0,1 ']) assert.ok(validArea(value), value);
  for (const value of ['0', '0.00', '-2', 'NaN', 'Infinity', '0,0', '2,5.1', '1e3', '4 м²', '1'.repeat(320)]) {
    assert.equal(validArea(value), false, value);
  }
});

test('each job and location produces an editable, local and unambiguous draft', () => {
  for (const job of jobs) {
    for (const place of places) {
      const row = { task: job.id, place: place.id, area: ' 19.5 ', details: '  Два окна  ' };
      const draft = buildInquiry(row);
      assert.ok(draft.includes(job.request));
      assert.ok(draft.includes(place.name));
      assert.match(draft, /19,5 м²/);
      assert.ok(draft.endsWith('Два окна'));
      assert.ok(!buildInquiry(row, []).includes(place.name));
    }
  }
  const short = buildInquiry({task: 'select', place: '', area: ' ', details: ''}, []);
  assert.ok(!short.includes('Помещение:') && !short.includes('м²'));
  assert.ok(buildInquiry({task: 'service', place: 'other', area: '', details: ''}).includes('Другое'));
});
