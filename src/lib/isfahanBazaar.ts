const { sin, cos, round, PI } = Math;
type Box = (x: number, y: number, w: number, h: number, color: string) => void;
type Line = (x: number, y: number, x2: number, y2: number, color: string, size?: number) => void;

// One pixel per stitch. The counter, shelf and posts share the carpet
// seller's wood tones; the light inside the recess comes through the gaps.
export function drawArcade(ctx: CanvasRenderingContext2D, night: boolean, compact: boolean) {
  const { width, height } = ctx.canvas;
  ctx.clearRect(0, 0, width, height);
  const colors: Record<string, string> = {
    s: night ? '#531c29' : '#512b36', w: night ? '#9a3921' : '#873f25',
    c: night ? '#ed7021' : '#c96228', o: night ? '#ffa433' : '#eb903c',
    g: night ? '#ffd465' : '#ffbd62', h: night ? '#fff1aa' : '#ffe5aa',
    b: night ? '#35336b' : '#293c7a', t: night ? '#3d92ae' : '#0b83b9',
    a: night ? '#96d4c5' : '#6cd1dd', i: night ? '#fff4bd' : '#fff3cd',
    r: '#c63239', p: '#fc6350', l: '#91a640', v: '#446647',
  };
  const rect: Box = (x, y, w, h, color) => {
    ctx.fillStyle = colors[color] ?? color;
    ctx.fillRect(x, y, w, h);
  };
  function pixels(x: number, y: number, rows: string[]) {
    rows.forEach((row, j) => {
      for (let i = 0; i < row.length; i++) {
        if (row[i] !== ' ') rect(x + i, y + j, 1, 1, row[i]);
      }
    });
  }

  function counter(x: number, y: number) {
    ctx.setTransform(1, 0, 0, 1, x - 15, y);
    rect(1, 0, 29, 15, night ? '#58152899' : '#341d3399');
    rect(-1, 24, 33, 2, '#64253b66');
    rect(1, 16, 29, 9, 's');
    rect(4, 18, 23, 6, 'w');
    rect(6, 19, 19, 4, '#a35526');
    rect(6, 19, 19, 1, '#cf7730');
    for (const seam of [10, 15, 20]) {
      rect(seam, 19, 1, 4, 'w');
      rect(seam + 1, 20, 1, 2, '#b76129');
    }
    rect(6, 23, 19, 1, '#602c23');
    for (const post of [1, 28]) {
      rect(post, 0, 2, 25, 'w');
      rect(post, 1, 1, 22, '#cc7931');
      rect(post - 1, 17, 4, 2, 's');
      rect(post, 19, 2, 5, 'c');
    }
    rect(0, 0, 31, 2, '#33163680');
    rect(0, 15, 31, 2, 'w');
    rect(1, 15, 29, 1, 'g');
    rect(3, 16, 25, 1, 'c');
  }

  ctx.save();
  counter(compact ? 80 : 197, 2);
  // Hanging pans, a copper ewer and a lidded pot.
  pixels(4, 1, [
    '  w    w        g     w',
    '  g    c       ghc    g',
    '  c   ogc       c     c',
    ' ggc  ghc    cw gc   ogc',
    'ohgoc occ   o  ogc  ohgoc',
    'ogocc  w    c  ogc  ogocc',
    ' coc         wcogcc  coc',
    '      g       cogc c',
    '     hgc     coghw',
    '   ggggoc   coghow  ggg',
    '  wcohhocw  cogocw   co',
    '   ohgocc    cooc   oggc',
    '   ogoccw     cc    occw',
    '    cccw     gggc   cccw',
  ]);
  counter(compact ? 702 : 1075, 1);
  // A scalloped enamel plate, small flanking vases and a woven runner.
  pixels(9, 2, [
    '    aaaaa',
    '   ibtttbi',
    '  atbaiabta',
    ' itbitbtibti',
    'abbiititiibba',
    'atattbibttata',
    'atibiigiibita',
    'atattbibttata',
    'abbiititiibba',
    ' itbitbtibti',
    '  atbaiabta',
    '   ibtttbi',
    '    aaaaa',
  ]);
  for (const x of [3, 23]) {
    pixels(x, 6, [' iii', '  t', '  a', ' ata', 'itbti', 'abiba', ' tab', '  b', ' iti']);
  }
  pixels(8, 15, [
    'iiiiiiiiiiiiiii',
    'bttbttbibttbttb',
    'btabbtiaitbbatb',
    'bttbttbibttbttb',
    'baaaaaaaaaaaaab',
    ' ibbbbbbbbbbbi',
    ' i i i i i i i',
  ]);
  counter(compact ? 1036 : 1615, 2);
  // Stagger the fruit in shallow slatted crates below the awning.
  for (const [x, y] of [[4, 8], [16, 10], [4, 16]]) {
    rect(x, y + 3, 11, 5, 'w');
    rect(x + 1, y + 5, 9, 1, 'o');
    rect(x + 1, y + 7, 9, 1, 'c');
    const fruit = y === 10 ? [' vg', 'gho', 'ocw'] : [' vl', 'pgr', 'rrw'];
    for (const dx of [2, 6]) pixels(x + dx, y - 2, fruit);
    for (const dx of [0, 4, 8]) pixels(x + dx, y + 1, fruit);
  }
  ctx.restore();
}

function stringLights(width: number, compact: boolean) {
  const strip = document.createElement('canvas');
  strip.width = width;
  strip.height = 15;
  const pen = strip.getContext('2d')!;
  const strings = compact
    ? [[15, 58], [129, 162], [290, 355], [469, 496]]
    : [[21, 100], [177, 253], [467, 547], [592, 656], [780, 855]];
  for (const [left, right] of strings) {
    for (let x = left; x <= right; x++) {
      const sag = round(6 * sin((x - left) * PI / (right - left)));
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
  return strip;
}

export function createBazaar(ctx: CanvasRenderingContext2D, night: boolean, compact: boolean, box: Box, line: Line) {
  const { width } = ctx.canvas;
  const lights = night ? stringLights(width, compact) : null;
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
    if (lights) ctx.drawImage(lights, 0, base - 49);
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

  return { upstairs, courier, rooftops };
}
