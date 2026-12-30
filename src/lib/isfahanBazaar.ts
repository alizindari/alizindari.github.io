// Coordinates are in the two skyline illustrations' pixel grids.
export const workshops = [
  {
    id: 'copper', name: 'Copper engraver', x: 99, mobileX: 37, color: '#b95220', tile: [0, 1],
    scene: 'An engraver taps his punch with a hammer, adding a bright floral pattern to a copper vessel.',
  },
  {
    id: 'rugs', name: 'Persian carpet shop', x: 218, mobileX: 137, color: '#ba2042', tile: [0, 0], cat: [81, 79],
    scene: 'The carpet seller sips his tea while a kitten bats a ball of yarn from inside a rolled carpet.',
  },
  {
    id: 'enamel', name: 'Minakari Workshop', x: 517, mobileX: 333, color: '#1262bb', tile: [1, 0],
    scene: 'An artist dips a brush in blue pigment and paints flowers across an enamel plate.',
  },
  {
    id: 'sweets', name: 'Saffron ice cream shop', x: 807, mobileX: 474, color: '#008678', tile: [1, 1],
    scene: 'An ice cream seller passes a saffron cone to a boy, who takes a lick and gets a dab of ice cream on his nose.',
  },
] as const;

const { sin, cos, round, PI } = Math;
type Box = (x: number, y: number, w: number, h: number, color: string) => void;
type Line = (x: number, y: number, x2: number, y2: number, color: string, size?: number) => void;

// Cache the woven borders, stock and scalloped sunshades in one narrow strip.
function stalls(width: number, compact: boolean, night: boolean) {
  const strip = document.createElement('canvas');
  strip.width = width;
  strip.height = 52;
  const pen = strip.getContext('2d')!;
  const ink = '#481d36';
  const cream = night ? '#ffdc87' : '#fff3ce';
  const brass = '#ffa735';
  const copper = '#d86a29';
  const blue = '#14499e';
  const tile = '#51e0ee';
  if (night) {
    const strings = compact
      ? [[15, 58], [129, 162], [290, 355], [469, 496]]
      : [[21, 100], [177, 253], [467, 547], [592, 656], [780, 855]];
    for (const [left, right] of strings) {
      for (let x = left; x <= right; x++) {
        const sag = Math.round(6 * sin((x - left) * PI / (right - left)));
        pen.fillStyle = '#341c39';
        pen.fillRect(x, 2 + sag, 1, 1);
        if ((x - left) % 9 === 4) {
          pen.fillStyle = '#ff97304d';
          pen.fillRect(x - 2, sag + 1, 6, 6);
          pen.fillStyle = '#ffb028';
          pen.fillRect(x, 3 + sag, 2, 3);
          pen.fillStyle = '#fffcc3';
          pen.fillRect(x, 3 + sag, 2, 2);
        }
      }
    }
  }
  for (const shop of workshops) {
    const x = compact ? shop.mobileX : shop.x;
    const rect: Box = (dx, dy, w, h, color) => {
      pen.fillStyle = color;
      pen.fillRect(x + dx, 28 + dy, w, h);
    };
    // A small rug, plants or a pair of flower boxes over the upstairs sill.
    rect(-7, -5, 15, 2, '#90432d');
    for (const i of [-6, -4, 4, 6]) {
      rect(i - 1, -7, 3, 3, '#387240');
      rect(i, -7 - (i > 0 ? 1 : 0), 2, 2, i % 3 ? '#ff6587' : cream);
      rect(i - 1, -4, 1, 2, '#569034');
    }
    if (shop.id === 'rugs') {
      rect(-3, -6, 7, 8, ink);
      rect(-2, -6, 5, 7, shop.color);
      rect(-2, -1, 5, 1, brass);
      rect(-1, -4, 3, 2, cream);
      rect(0, -5, 1, 4, brass);
    }

    rect(-9, 5, 19, 16, '#6d332d');
    rect(-8, 6, 17, 14, night ? '#cd5028' : ink);
    rect(-7, 8, 15, 11, night ? '#ff943e' : '#773233');
    rect(-10, 20, 21, 2, '#793436');
    rect(-9, 20, 19, 1, '#e58a42');
    for (const i of [-9, 8]) {
      rect(i, 7, 1, 13, '#ffbe5e');
      rect(i - 1, 8, 3, 4, ink);
      rect(i, 8, 1, 3, cream);
    }

    if (shop.id === 'rugs') {
      rect(-7, 8, 8, 12, '#ffc35d');
      rect(-6, 8, 6, 11, '#8e1736');
      rect(-5, 9, 4, 9, '#e33236');
      rect(-5, 12, 4, 3, cream);
      rect(-4, 11, 2, 5, brass);
      rect(-4, 13, 2, 1, blue);
    } else if (shop.id === 'copper') {
      for (const i of [-5, -1]) {
        rect(i, 7, 1, 6, brass);
        rect(i - 2, 11, 5, 3, ink);
        rect(i - 1, 10, 3, 5, copper);
        rect(i - 1, 11, 2, 2, cream);
      }
      rect(-7, 16, 8, 4, copper);
      rect(-6, 16, 6, 1, cream);
      rect(-5, 17, 2, 2, brass);
    } else if (shop.id === 'enamel') {
      rect(-7, 10, 9, 6, blue);
      rect(-6, 9, 7, 8, blue);
      rect(-5, 10, 5, 6, tile);
      rect(-6, 11, 7, 4, tile);
      rect(-5, 12, 5, 2, cream);
      rect(-3, 10, 1, 6, cream);
      rect(-3, 12, 1, 2, blue);
      rect(-7, 17, 8, 3, blue);
      rect(-6, 17, 6, 1, cream);
      rect(-5, 18, 4, 1, tile);
    } else {
      for (const i of [-6, -3, 0]) {
        rect(i - 1, 9, 3, 4, '#a02c3e');
        rect(i, 8, 1, 4, cream);
        rect(i - 1, 11, 3, 2, i ? brass : '#ffc7c6');
      }
      rect(-7, 16, 9, 4, '#31a99e');
      rect(-7, 15, 3, 2, '#ffcd30');
      rect(-4, 14, 3, 3, '#ff8e9f');
      rect(-1, 15, 3, 2, '#abdb74');
      rect(-7, 17, 9, 1, cream);
    }
    rect(2, 16, 6, 4, ink);
    rect(2, 16, 6, 1, brass);
    rect(3, 17, 4, 2, copper);

    rect(-9, 0, 19, 2, ink);
    rect(-10, 2, 21, 3, ink);
    rect(-11, 5, 23, 3, ink);
    for (let i = -3; i <= 3; i++) {
      const color = i % 2 ? shop.color : cream;
      rect(2 * i - 1, 1, 3, 2, color);
      rect(round(2.5 * i) - 1, 3, 3, 2, color);
      rect(3 * i - 1, 5, 3, 3, color);
      rect(3 * i, 8, 1, 1, color);
    }
    rect(-10, 5, 21, 1, '#fff4ab99');
    rect(-10, 6, 21, 1, '#470c2e55');
  }
  return strip;
}

export function createBazaar(ctx: CanvasRenderingContext2D, night: boolean, compact: boolean, box: Box, line: Line) {
  const { width } = ctx.canvas;
  const strip = stalls(width, compact, night);
  const base = compact ? 202 : 200;
  const ink = night ? '#211535' : '#3a2436';
  const shadow = night ? '#18134194' : '#6e393b68';
  const skin = night ? '#ffbc77' : '#ffca8c';
  const cream = night ? '#ffe4a3' : '#fff9e4';
  const windows = compact ? [16, 59, 159, 311, 354, 494] : [29, 76, 196, 263, 477, 537, 621, 640, 784, 850];

  function upstairs(t: number) {
    // Occasional figures pass behind the lit, recessed windows.
    for (const [i, x] of windows.entries()) {
      const age = (t + i * 7) % (14 + i);
      if (age > 5) continue;
      const dx = i % 2 ? 1 : -1;
      const px = x + dx * round(4 * (Math.max(0, age - 4) - Math.max(0, 1 - age)));
      const rise = round(8 * Math.min(1, age, 5 - age));
      const y = base - 25 - rise;
      if (rise > 3) box(px - 2, y + 3, 5, rise - 3, night ? '#75354a' : i % 2 ? '#ee694e' : '#48cbbe');
      box(px - 1, y, 3, Math.min(3, rise), night ? '#a64c38' : skin);
      if (rise) box(px - 2, y, 4, 1, ink);
    }
  }

  function market(t: number, paused: boolean) {
    upstairs(t);
    ctx.drawImage(strip, 0, base - 49);
    for (const [i, shop] of workshops.entries()) {
      const x = compact ? shop.mobileX : shop.x;
      // The visitor in the window is also hiding somewhere inside the shop.
      const visitTime = t % 12;
      if (shop.id === 'rugs' && visitTime < 4) {
        const rise = round(8 * Math.min(1, visitTime * 2, (4 - visitTime) * 2));
        const y = base - 26 - rise;
        const glance = round(sin(visitTime * 2));
        if (rise > 2) box(x - 3, y + 2, 7, rise - 2, '#fa9038');
        for (const side of [-1, 1]) {
          if (rise) box(x + side * 3, y, 1, 3, '#d45120');
          if (rise > 2) box(x + side * 2, y + 1, 1, 2, '#fa9038');
          if (rise > 4 && visitTime % 2 > 0.2) box(x + side * 2 + glance, y + 4, 1, 1, ink);
          if (rise > 6) box(x + side * 2 - 1, base - 27, 2, 2, '#fff3da');
        }
        if (rise > 5) box(x - 1 + glance, y + 5, 3, 1, '#fff3da');
      }
      // Each buyer walks up, waits for a handover, then leaves with their purchase.
      const period = 16 + i * 1.7;
      const clock = t + [4, 12, 0, 6][i];
      const visit = Math.floor(clock / period);
      const age = clock % period;
      const handover = age > 5.2 && age < 6.2;
      const looksOut = age > 3 && age < 6;
      const head = x + (looksOut ? 3 : 4);
      box(x + 2, base - 8, 5, 3, i % 2 ? '#36acb5' : cream);
      box(head - 1, base - 11, 3, 3, skin);
      box(head - 2, base - 12, 5, 2, i === 1 ? '#c1c3de' : ink);
      box(head - 1, base - 10, 1, 1, ink);
      const arm = handover ? -1 : 3 + round(sin(t * 3 + i));
      line(x + 3, base - 7, x + arm, base - 6, skin);
      // A tiny moving glint helps distinguish the four open shops from the other bays.
      const gleam = (t + 1.7 * i) % 6.8;
      if (paused || gleam < 1.2) {
        const r = paused ? 2 : round(3 * sin(PI * gleam / 1.2));
        box(x + 8 - r, base - 22, 2 * r + 1, 1, '#fff89d');
        box(x + 8, base - 23 - r, 1, 2 * r + 3, '#fff');
      }

      if (age >= 10) continue;
      const side = visit % 2 ? -1 : 1;
      const along = Math.min(0, age - 4) + Math.max(0, age - 6);
      const travel = Math.abs(along) / 4;
      const step = sin(along * 7);
      const bx = x + round(side * along * 7);
      const y = base + 5 - round(travel * 4);
      const child = shop.id === 'sweets';
      const waist = y - (child ? 4 : 5);
      const neck = waist - (child ? 4 : 5) - round(Math.abs(step));
      const shirt = ['#fc6465', '#55cbbc', '#9775e2', '#ffbe42'][(visit + i) % 4];
      ctx.save();
      ctx.globalAlpha = Math.min(1, (1 - travel) * 3);
      box(bx - 3, y, 7, 1, shadow);
      for (const d of [-1, 1]) line(bx, waist, bx + d * step * 2, y - 1, ink);
      box(bx - 2, neck, 4, waist - neck + 1, shirt);
      box(bx - 2, neck - 4, 4, 4, skin);
      box(bx - 2, neck - 4, 4, 2, ink);
      box(bx - 2 * side, neck - 3, 1, (visit + i) % 2 ? 5 : 2, ink);
      const handX = bx + side * (along ? 3 : 2);
      line(bx, neck + 1, handX, waist - 1, skin);
      if (age > 5.6) {
        if (child) {
          const lick = sin(t * 4) > 0 ? 2 : 0;
          box(handX, waist - 3 - lick, 1, 3, '#d78a3f');
          box(handX - 1, waist - 5 - lick, 3, 3, cream);
          box(handX, waist - 5 - lick, 2, 2, '#ffc02d');
        } else {
          box(handX - 1, waist - 1, 3, 2, ink);
          box(handX - 2, waist, 5, 4, '#ffc055');
          box(handX - 1, waist, 1, 4, '#d95432');
        }
      }
      ctx.restore();
    }
  }

  function courier(t: number) {
    // Alternate directions and deliveries. The flock takes off just ahead of the front wheel.
    const period = 34;
    const crossing = compact ? 15 : 22;
    const clock = t + crossing * (compact ? 0.365 : 0.35);
    const pass = Math.floor(clock / period);
    const age = clock % period;
    const distance = (width + 60) * age / crossing - 30;
    ctx.save();
    if (pass % 2) {
      ctx.translate(width, 0);
      ctx.scale(-1, 1);
    }
    if (age <= crossing) {
      ctx.save();
      ctx.translate(round(distance), 221);
      const pedal = t * 7;
      const frame = '#cb3343';
      box(-15, 0, 30, 1, shadow);
      for (const x of [-9, 9]) {
        for (const d of [-1, 1]) {
          box(x - 2, -5 + d * 5, 5, 1, ink);
          box(x + d * 5, -7, 1, 5, ink);
          for (const v of [-1, 1]) {
            line(x + d * 3, -5 + v * 4, x + d * 4, -5 + v * 3, ink);
          }
          line(x, -5, x + 4 * sin(pedal) * d, -5 + 4 * cos(pedal) * d, '#fff3d4a0');
        }
      }
      line(-9, -5, -4, -11, frame);
      line(-9, -5, 0, -5, frame);
      line(-4, -11, 6, -11, frame);
      line(0, -5, 6, -11, frame);
      line(9, -5, 5, -15, ink);
      box(4, -15, 5, 1, ink);
      if (night) {
        box(8, -14, 2, 2, cream);
        for (let i = 0; i < 10; i++) box(10 + i, -14 - (i >> 2), 1, 2 + (i >> 1), '#ffdf7b50');
      }
      // Wicker pannier with flowers, a rolled carpet or fresh fruit.
      box(-14, -15, 9, 5, '#904121');
      box(-13, -14, 7, 3, '#e19335');
      box(-14, -13, 9, 1, '#ffc367');
      if (pass % 3 === 1) {
        line(-16, -18, -8, -17, '#8a1633', 4);
        box(-15, -17, 7, 2, '#ec4740');
        box(-12, -18, 1, 5, cream);
      } else {
        const flowers = pass % 3 === 0;
        for (let i = 0; i < 5; i++) {
          const x = -15 + 2 * i;
          const y = -17 - (flowers ? 3 + sin(i * 5 + t * 2) : 0) - i % 2 * 2;
          line(x + 1, y + 1, -10, -15, '#217337', 2);
          box(x, y, 3, 3, i % 2 ? '#ffb916' : flowers ? '#e52566' : '#dd3827');
          box(x + 1, y, 1, 1, cream);
        }
      }
      for (const side of [-1, 1]) {
        const foot = 2 * side * cos(pedal);
        const y = -6 + 2 * side * sin(pedal);
        const jeans = side < 0 ? ink : '#394d86';
        line(-4, -12, foot + 2, y - 5, jeans, 2);
        line(foot + 2, y - 5, foot, y, jeans, 2);
        box(foot, y + 1, 3, 1, ink);
      }
      const bob = round(sin(pedal * 2) * 0.65);
      const shirt = pass % 2 ? '#f68931' : '#1da5ac';
      line(-5, -15, -2, -20 + bob, shirt, 4);
      line(0, -19 + bob, 6, -16, skin, 2);
      line(-1, -19 + bob, 2, -17, shirt, 2);
      box(-2, -24 + bob, 5, 5, skin);
      box(2, -22 + bob, 1, 1, ink);
      box(-3, -25 + bob, 6, 2, ink);
      box(-3, -24 + bob, 2, 4, ink);
      line(-4, -24 + bob, -8, -23 + sin(t * 9), ink, 2);
      box(-4, -24 + bob, 1, 2, '#f64a44');
      ctx.restore();
    }
    for (let i = 0; i < 5; i++) {
      const start = width * (pass % 2 ? 0.31 : 0.69) + i * 8 - 16;
      const since = age - crossing * (start + 8) / (width + 60);
      const u = Math.max(0, Math.min(1, since / (6 + i * 0.7)));
      const lift = sin(PI * u);
      const flap = sin(15 * t + i);
      const x = start + (85 + 9 * i) * sin(2 * PI * u) * (1 - 0.6 * u);
      const y = 219 + i % 3 - (55 + i * 14) * lift;
      const plumage = i % 2 ? '#91a4cd' : cream;
      const peck = lift < 0.01 && sin(5 * t + 2 * i) > 0;
      box(x - 3, y - 2, 6, 2, '#53527c');
      box(x - 2, y - 3, 5, 2, plumage);
      box(x + 2, y - (peck ? 2 : 5), 2, 2, plumage);
      box(x + 4, y - (peck ? 1 : 4), 1, 1, '#e98029');
      if (lift > 0.01) {
        line(x, y - 3, x - 4, y - 4 + 5 * flap, plumage, 2);
      } else {
        box(x - 3, y, 6, 1, shadow);
      }
    }
    ctx.restore();
  }

  function rooftops(t: number) {
    const roof = compact ? 159 : 155;
    const left = compact ? 286 : 464;
    const right = compact ? 351 : 646;
    const span = right - left;
    const cycle = t % 32;
    const perch = (x: number, y: number, facing: number, flying: boolean, phase: number) => {
      ctx.save();
      ctx.translate(round(x), round(y));
      ctx.scale(facing, 1);
      const flap = round(5 * sin(t * 15 + phase));
      const nod = !flying && sin(t * 3 + phase) > 0.6 ? 2 : 0;
      box(-5, -4, 5, 2, ink);
      box(-3, -4, 6, 4, '#433552');
      box(-2, -3, 5, 2, '#c99776');
      box(1, -7 + nod, 4, 5, '#394574');
      box(3, -6 + nod, 1, 1, cream);
      box(5, -5 + nod, 2, 1, '#e98624');
      if (flying) line(0, -4, -4, -6 + flap, '#607ca5', 2);
      else box(-3, -4, 4, 2, '#7186a8');
      ctx.restore();
    };

    // One sparrow watches from the blue dome. The second risks a visit to the roof.
    const hop = Math.max(0, sin(t * 2.4)) ** 9;
    perch((compact ? 303 : 494) + 2 * hop, 93 - 3 * hop, -1, false, 1);
    const trip = Math.min(1, Math.max(0, (cycle - 4) / 5), Math.max(0, (17 - cycle) / 4));
    const dome = compact ? 82 : 115;
    const onRoof = trip === 1;
    const birdX = dome + (right - dome) * trip;
    const birdY = 112 + (roof - 112) * trip - 90 * sin(PI * trip);
    perch(birdX, birdY, cycle > 12.9 && trip > 0 ? -1 : 1, trip > 0 && !onRoof, 3);

    // The cat stalks, springs just too late, sits for a moment, then heads back.
    const outbound = Math.min(1, Math.max(0, (cycle - 1) / 12));
    const returning = Math.min(1, Math.max(0, (cycle - 18) / 11));
    const spring = Math.max(0, 1 - ((cycle - 13.45) / 0.55) ** 2);
    const ahead = Math.min(1, Math.max(0, cycle - 12.9));
    const x = (span - 18) * outbound + 18 * ahead - span * returning;
    const sitting = cycle < 1 || (cycle >= 14 && cycle < 18) || cycle >= 29;
    const crouch = cycle > 12 && cycle < 12.9 ? 2 : 0;
    const stride = sitting ? 0 : round(2 * sin(x * 0.58));
    const fur = night ? '#241337' : '#382534';
    const bib = '#fff1cc';
    ctx.save();
    ctx.translate(left + round(x), roof - round(14 * spring));
    ctx.scale(cycle >= 17.7 && cycle < 30 ? -1 : 1, 1);
    const back = sitting ? -3 : -6;
    const neck = sitting ? -10 : -7 + crouch;
    const tail = sitting ? 0 : -9 + sin(t * 3) * 2;
    line(back, -4, back - 4, tail - 1, fur, 2);
    line(back - 4, tail - 1, back - 7, tail + sin(t * 4), fur, 2);
    box(back - 7, tail + sin(t * 4), 2, 2, bib);
    box(back, neck, 5 - back, -neck - 2, fur);
    box(3, neck + 1, 2, 4, bib);
    for (const side of [-1, 1]) {
      const foot = side * stride + round(5 * spring);
      const leg = side > 0 ? 3 : back + 1;
      line(leg, -4, leg + foot, -2 - spring * 2, fur, 2);
      box(leg + foot, -1 - spring * 2, 3, 1, bib);
    }
    box(1, neck - 5, 7, 6, fur);
    box(1, neck - 7, 2, 3, fur);
    box(6, neck - 7, 2, 3, fur);
    box(6, neck - 3, 1, 1, '#ffdf53');
    box(7, neck - 1, 2, 1, '#f78291');
    ctx.restore();
  }

  return { market, courier, rooftops };
}
