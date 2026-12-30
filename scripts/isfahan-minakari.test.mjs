import assert from 'node:assert/strict';
import test from 'node:test';
import { brushLength, elbow, minakariPose, paintingPeriod } from '../src/lib/isfahanMinakari.ts';

test('the Minakari grip stays on the painted hand and the brush stays rigid', () => {
  // Reference points on the 360px tile: rolled cuff and the fingers holding the brush.
  assert.deepEqual(elbow, { x: 105, y: 267 });
  for (let frame = 0; frame < 60 * paintingPeriod; frame++) {
    const { arm, gripX, gripY, tipX, tipY } = minakariPose(frame / 60);
    const x = gripX - elbow.x;
    const y = gripY - elbow.y;
    // Undo the rotation to check the grip against the original sprite, not just its radius.
    assert.ok(Math.abs(elbow.x + x * Math.cos(arm) + y * Math.sin(arm) - 153) < 1e-8);
    assert.ok(Math.abs(elbow.y - x * Math.sin(arm) + y * Math.cos(arm) - 239) < 1e-8);
    assert.ok(Math.abs(Math.hypot(tipX - gripX, tipY - gripY) - brushLength) < 1e-8);
  }
});

test('the brush dips in pigment, paints inside the plate and loops without a jump', () => {
  let prev = minakariPose(0);
  let dipped = false;
  let strokes = 0;
  for (let frame = 1; frame <= 16 * paintingPeriod; frame++) {
    const pose = minakariPose(frame / 16);
    const { tipX, tipY, painting } = pose;
    assert.ok(Math.hypot(tipX - prev.tipX, tipY - prev.tipY) < 6);
    if (tipX > 123 && tipX < 154 && tipY >= 304 && tipY <= 309) dipped = true;
    if (painting) {
      assert.ok(dipped);
      assert.ok(tipX > 150 && tipX < 205 && tipY > 244 && tipY < 286);
      if (!prev.painting) strokes++;
    }
    prev = pose;
  }
  assert.equal(strokes, 3);
  assert.deepEqual(prev, minakariPose(0));
});
