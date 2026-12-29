import assert from 'node:assert/strict';
import test from 'node:test';
import { createGarden, flowers, grassTop, rugCenter } from '../src/lib/isfahanGarden.ts';

for (const width of [512, 864]) {
  test(`each insect rests on both petals and grass (${width}px)`, () => {
    const sample = createGarden(width);
    const blooms = flowers(width);
    const insects = sample(0).insects;
    const petals = new Set();
    const grass = new Set();
    for (let t = 0; t < 60; t += 0.25) {
      sample(t).insects.forEach(({ x, y, still }, i) => {
        if (still !== 1) return;
        assert.ok(y + 4 >= grassTop);
        const onFlower = blooms.some(flower => x === flower.x && y + 4 === flower.y);
        (onFlower ? petals : grass).add(i);
      });
    }
    assert.equal(petals.size, insects.length);
    assert.equal(grass.size, insects.length);
  });

  test(`the cat pounces, misses a fish and gets back to the rug (${width}px)`, () => {
    const sample = createGarden(width);
    const home = sample(0).cat;
    assert.ok(home.sit === 1 && home.x > rugCenter(width) - 50);
    let pounced = false;
    let impact;
    let returned = false;
    let previous = home;
    for (let t = 1 / 16; t < 50; t += 1 / 16) {
      const { cat, insects, splash } = sample(t);
      assert.ok(Math.hypot(cat.x - previous.x, cat.ground - previous.ground) < 8);
      previous = cat;
      if (!splash && cat.ground > grassTop && cat.jump > 0.99) {
        const paw = cat.x + cat.direction * 25;
        assert.ok(insects.some(bug => Math.hypot(bug.x - paw, bug.y - (cat.ground - 43)) < 2));
        pounced = true;
      }
      if (splash && splash.since >= 0 && !impact) impact = t - splash.since;
      if (impact && cat.sit === 1 && cat.x === home.x) {
        returned = true;
        break;
      }
    }
    assert.ok(pounced && impact && returned);
    const before = sample(impact - 0.3);
    const after = sample(impact + 0.4);
    const fishGap = ({ fish, splash }) => Math.abs(fish[Math.floor(fish.length / 2)].x - splash.x);
    assert.ok(fishGap(before) < 10 && fishGap(after) > 25);
    assert.ok(after.cat.ground < 269 && sample(impact + 1.6).cat.ground >= 274);
    // Rebuilding the renderer for a theme change must not restart the action.
    assert.deepEqual(createGarden(width)(impact + 0.4), after);
  });
}
