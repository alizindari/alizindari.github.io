import { createBazaar } from './isfahanBazaar';
import { createGarden, flowers, grassTop, rugCenter, type GardenFrame } from './isfahanGarden';

const { round, sin, cos, PI } = Math;
const wrap = (n: number, length: number) => ((n % length) + length) % length;
export type SquareTap = { x: number; y: number; at: number };

const wingColors = [
  ['#1564b3', '#28dfff', '#a8fff3'],
  ['#b42762', '#ff568e', '#ffb9cf'],
  ['#c54b0d', '#ff9821', '#ffe158'],
  ['#6633c4', '#b57aff', '#f4caff'],
  ['#057577', '#13dfae', '#a3fff7'],
  ['#c87110', '#ffcd27', '#fffaad'],
  ['#9a2c83', '#ff5cd8', '#ffc8f4'],
];

// Paint the mirrored pixel sprites once. Each row of the sheet is one color.
function makeButterflies() {
  const wing = [
    '     ###',
    '   ##*d#',
    '  #looo#',
    ' #llood#',
    '#llood*#',
    '#ooodd#',
    '#dd###',
    '#oodd#',
    '#lold#',
    ' #l*#',
    '  ##',
  ];
  const sheet = document.createElement('canvas');
  sheet.width = 17;
  sheet.height = 11 * wingColors.length;
  const pen = sheet.getContext('2d')!;
  wingColors.forEach(([d, o, l], i) => {
    const palette: Record<string, string> = { '#': '#30203c', '*': '#fff9cd', d, o, l };
    wing.forEach((row, y) => {
      for (let x = 0; x < row.length; x++) {
        if (row[x] === ' ') continue;
        pen.fillStyle = palette[row[x]];
        pen.fillRect(7 - x, i * 11 + y, 1, 1);
        pen.fillRect(9 + x, i * 11 + y, 1, 1);
      }
    });
  });
  return sheet;
}

export function drawBank(ctx: CanvasRenderingContext2D, night: boolean) {
  const { width, height } = ctx.canvas;
  const greens = night
    ? ['#121b34', '#12353b', '#1d473e', '#21424c', '#32624e', '#598666']
    : ['#284b12', '#396116', '#52761b', '#72932a', '#8cac36', '#a8bd45'];
  // Keep the tufts and flowers in the same places at both times of day.
  let seed = 41;
  const random = (n: number) => {
    seed = (seed * 16807) % 2147483647;
    return seed % n;
  };
  ctx.clearRect(0, 0, width, height);
  ctx.fillStyle = greens[0];
  ctx.fillRect(0, 5, width, height - 5);
  for (let y = 6; y < height + 5; y += 3) {
    for (let x = 0; x < width; x += 2) {
      const color = random(5);
      const h = 2 + random(5);
      ctx.fillStyle = greens[color];
      ctx.fillRect(x, y - h, 2 + random(4), h);
      ctx.fillStyle = greens[color + 1];
      ctx.fillRect(x + 1, y - h, 2, 1 + random(2));
    }
  }

  const petals = night ? ['#df83a6', '#afb5ed', '#ae8bd6'] : ['#fa7794', '#fffdeb', '#ffcc3e'];
  for (const { x, y, color } of flowers(width)) {
    const row = y - grassTop;
    ctx.fillStyle = greens[1];
    ctx.fillRect(x, row, 1, 5);
    ctx.fillStyle = petals[color];
    ctx.fillRect(x - 2, row, 5, 1);
    ctx.fillRect(x - 1, row - 1, 3, 3);
    ctx.fillStyle = night ? '#856199' : color === 2 ? '#db5925' : '#f6bc36';
    ctx.fillRect(x, row, 1, 1);
  }
}

export function squareRenderer(ctx: CanvasRenderingContext2D, night: boolean, compact: boolean) {
  const { width, height } = ctx.canvas;
  const ink = night ? '#160f2e' : '#39273b';
  const skin = night ? '#f0a470' : '#ffbd82';
  const shadow = night ? '#130d3c88' : '#86465067';
  const gold = night ? '#ffdd83' : '#ffbe46';

  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), w, h);
  }

  // Integer steps keep the silhouettes crisp, even when a limb turns diagonally.
  function line(x: number, y: number, endX: number, endY: number, color: string, size = 1) {
    const n = Math.ceil(Math.max(Math.abs(x - endX), Math.abs(y - endY), 1));
    ctx.fillStyle = color;
    for (let i = 0; i <= n; i++) {
      ctx.fillRect(round(x + (endX - x) * i / n), round(y + (endY - y) * i / n), size, size);
    }
  }

  function walker(x: number, y: number, step: number, shirt: string, ponytail: boolean, child = false) {
    const stride = sin(step);
    const bounce = round(Math.abs(stride) * (child ? 2 : 1));
    const waist = -(child ? 5 : 8) - bounce;
    const neck = waist - (child ? 5 : ponytail ? 7 : 9);
    box(x - 5, y, 11, 1, shadow);
    ctx.save();
    ctx.translate(round(x), y);
    const jeans = night ? '#443f76' : '#344e80';
    for (const side of [-1, 1]) {
      const foot = side * stride * 3;
      const lift = Math.max(0, side * cos(step)) * (child ? 3 : 2);
      const knee = foot / 2 + lift;
      const color = side < 0 ? ink : jeans;
      line(-1, waist, knee - 1, waist / 2 - lift, color, 2);
      line(knee - 1, waist / 2 - lift, foot - 1, -2 - lift, color, 2);
      box(foot - 1, -1 - lift, 3, 1, ink);
    }
    box(-2, neck, 5, waist - neck + 1, shirt);
    box(2, neck + 1, 1, waist - neck - 1, '#fff3cb88');
    box(-2, neck + 1, 1, waist - neck, '#341f4a44');
    if (child) box(-2, neck + 2, 5, 1, '#fff5cb');
    line(-1, neck + 1, -1 - stride * 2, waist - 1, skin, 2);
    line(-1, neck + 1, -1 - stride, neck + 2, shirt, 2);
    box(-2, neck - 5, 5, 5, skin);
    box(2, neck - 3, 1, 1, ink);
    box(-2, neck - 6, 4, 1, ink);
    box(-3, neck - 5, 6, 2, ink);
    box(-3, neck - 4, 2, 3, ink);
    box(-2, neck - 5, 3, 1, '#865140');
    if (ponytail) {
      box(-4, neck - 5, 1, 2, gold);
      line(-5, neck - 4, -5 - stride, neck, ink, 2);
    }
    ctx.restore();
  }

  function stroll(t: number, start: number, speed: number, y: number, group: 'family' | 'couple' | 'solo') {
    const x = wrap(width * start + speed * t + 44, width + 88) - 44;
    const step = Math.abs(speed) * t * 0.45 + start * 8;
    ctx.save();
    ctx.translate(round(x), y);
    ctx.scale(Math.sign(speed), 1);
    if (group === 'solo') {
      walker(0, 0, step, '#ae92ea', true);
      box(-5, -14, 4, 6, '#963c28');
      box(-5, -12, 3, 2, gold);
    } else {
      walker(0, 0, step, group === 'family' ? '#ef5460' : '#f5ae33', true);
      walker(-12, -1, step + 1.7, group === 'family' ? '#308cba' : '#f7ede0', false);
    }
    if (group === 'family') {
      const skip = 16 + sin(t * 1.4) * 5;
      walker(skip, 1, step * 1.7, '#51d1a2', false, true);
      // On alternate crossings the balloon slips free and drifts above the domes.
      const lap = Math.floor((width * start + speed * t + 44) / (width + 88));
      const free = lap % 2 === 0 ? Math.max(0, (x - width * 0.41) / speed) : 0;
      if (free < 12) {
        const bx = skip - 5 + sin(t * 2) * 2 - 5 * free + 7 * sin(free);
        const by = -26 + sin(t * 2.7) - 21 * free;
        const slack = Math.min(1, free * 2);
        const endX = skip + 2 + slack * (bx - skip - 2 + 4 * sin(t * 4));
        const endY = -6 + slack * (by + 26);
        line(endX, endY, bx, by + 3, night ? '#ffca84' : '#9d5354');
        box(bx - 3, by - 2, 7, 5, '#d63352');
        box(bx - 2, by - 3, 5, 7, '#ff5465');
        box(bx - 1, by - 2, 2, 2, '#fff4bd');
        if (free > 0 && free < 1.8) line(skip, -9, skip - 4 + sin(t * 10), -16, skin, 2);
      }
    }
    ctx.restore();
  }

  function flyKite(t: number, right: boolean) {
    // Keep the two flights in open sky, clear of the sun and each other.
    const speed = right ? 9 : 11;
    const start = width * (right ? 0.54 : compact ? 0.15 : 0.115);
    const span = width * (compact ? 0.17 : 0.22);
    const walk = wrap(t * speed + span * (right ? 1.32 : 0.36), 2 * span);
    const alongPath = (d: number) => start + span - Math.abs(wrap(d, 2 * span) - span);
    const position = alongPath(walk);
    const x = round(position);
    const step = t * speed * 0.45;
    const bounce = round(2 * Math.abs(sin(step)));
    const breeze = t * 0.94 + (right ? 3 : 0);
    const handX = x + 6;
    const handY = 218 - bounce + round(cos(breeze));

    // Smooth the last few steps so the sail coasts through a turn. A fixed
    // string length makes it dip as it swings farther from the child's hand.
    const lag = 0.65 * speed;
    const trail = (position + 2 * alongPath(walk - lag) + alongPath(walk - 2 * lag)) / 4;
    const reach = width * (right ? (compact ? 0.025 : 0.04) : 0.17);
    const dx = reach + trail - position + 6 * sin(breeze) + 2 * sin(t * 1.9);
    const lift = Math.sqrt(184 ** 2 + reach ** 2 - dx ** 2);
    const kx = round(position + 6 + dx);
    const ky = round(217 - lift + 3 * cos(breeze));
    const bright = right ? '#ffb52e' : '#ff4656';
    const dark = right ? '#007987' : '#b12254';
    const pale = right ? '#68eee1' : '#ffcd5c';
    const tilt = 0.18 * sin(breeze * 1.5) - 0.3 * dx / lift;

    ctx.save();
    ctx.beginPath();
    ctx.moveTo(handX, handY);
    ctx.quadraticCurveTo((handX + kx) / 2 + 5 * sin(breeze), (ky + handY) / 2 + 12, kx, ky);
    ctx.strokeStyle = night ? '#ffedd9a6' : '#462e4f90';
    ctx.lineWidth = compact ? 1.25 : 0.85;
    ctx.stroke();
    ctx.restore();

    // Each row of the sail leans in the wind; the bows follow with a delay.
    for (let y = -9; y <= 13; y++) {
      const mid = kx + round(y * tilt);
      const w = 9 - round(Math.abs(y) * (y < 0 ? 1 : 9 / 13));
      box(mid - w, ky + y, w, 1, y < 0 ? pale : dark);
      box(mid, ky + y, w + 1, 1, y < 0 ? bright : pale);
      box(mid, ky + y, 1, 1, '#fff3bd');
    }
    box(kx - 9, ky, 19, 1, '#fff5cb');
    let tail = kx + round(13 * tilt);
    for (let i = 1; i <= 23; i++) {
      tail += 0.5 + 0.8 * sin(3 * t - i / 3);
      const y = ky + 13 + i;
      box(tail, y, 1, 1, dark);
      if (i % 7 === 4) {
        box(tail - 2, y - 1, 2, 3, bright);
        box(tail + 1, y - 1, 2, 3, dark);
        box(tail, y, 1, 1, '#fff5cb');
      }
    }
    ctx.save();
    ctx.translate(x, 229);
    ctx.scale(walk < span ? 1 : -1, 1);
    walker(0, 0, step, right ? '#359abc' : '#fe7257', !right, true);
    ctx.restore();
    line(x + 1, 221 - bounce, handX, handY, skin, 2);
    box(handX, handY - 1, 2, 2, ink);
  }

  function bench(x: number, t: number, pair: boolean) {
    ctx.save();
    ctx.translate(round(x), 220);
    box(-18, 0, 37, 2, shadow);
    for (const post of [-15, 13]) box(post, -13, 2, 14, ink);
    for (const board of [-13, -10, -6]) {
      box(-17, board, 34, 3, '#753e29');
      box(-17, board, 34, 1, '#e39957');
    }
    for (const side of [-1, 1]) {
      box(side * 16, -9, 2, 5, ink);
      if (side === 1 && !pair) continue;
      const seat = side * 6;
      const lean = round(sin(t + side) * 0.65);
      box(seat - 3, -13, 7, 7, side < 0 ? '#3d709f' : '#f67567');
      box(seat - 2 + lean, -18, 5, 5, skin);
      box(seat - 2 + lean, -19, 5, 2, ink);
      box(seat + side * 2 + lean, -18, 2, side > 0 ? 7 : 3, ink);
      box(seat - side + lean, -16, 1, 1, ink);
      line(seat - 2, -11, seat - 2 * side, -8, skin, 2);
      for (const leg of [-2, 1]) {
        const toe = seat + leg + round(cos(t * 1.8 + side) * 0.7);
        line(seat + leg, -6, toe, -2, '#302940', 2);
        box(toe - 1, 0, 3, 1, ink);
      }
      if (!pair) {
        box(seat - 4, -10, 9, 4, '#fff2bf');
        box(seat, -10, 1, 4, '#ae7157');
      }
    }
    ctx.restore();
  }

  function wheel(x: number, radius: number, angle: number) {
    ctx.save();
    ctx.translate(x, -radius);
    for (let i = 0; i < 8; i++) {
      const a = angle + i * PI / 4;
      line(0, 0, cos(a) * radius, sin(a) * radius, gold);
    }
    for (let i = 0; i < 44; i++) {
      const a = i * PI / 22;
      box(cos(a) * radius, sin(a) * radius, 1, 1, ink);
      box(cos(a) * (radius - 1), sin(a) * (radius - 1), 1, 1, '#b83632');
    }
    box(-1, -1, 3, 3, ink);
    box(0, 0, 1, 1, gold);
    ctx.restore();
  }

  function horse(distance: number, silver: boolean) {
    const phase = silver ? distance * PI / 11 + 1.4 : distance * PI / 10;
    const bob = round(Math.abs(sin(phase)));
    const coat = silver ? (night ? '#d9dcf5' : '#fff8e6') : (night ? '#ad563a' : '#c96c39');
    const mane = silver ? '#424362' : (night ? '#271831' : '#552a30');
    const shade = silver ? '#999ebc' : '#86402e';
    // Opposite diagonal pairs lift together at a trot.
    for (const leg of [8, 24, 11, 27]) {
      const a = phase + (leg === 8 || leg === 27 ? 0 : PI);
      const lift = Math.max(0, -cos(a)) * 4;
      const dx = sin(a) * 4;
      const knee = leg + dx / 2 + (leg < 20 ? -lift : 2);
      const color = leg === 8 || leg === 24 ? mane : coat;
      line(leg, -11, knee, -6 - lift / 2, color, 2);
      line(knee, -6 - lift / 2, leg + dx, -2 - lift, color, 2);
      box(leg + dx - 1, -1 - lift, 3, 2, ink);
    }
    ctx.save();
    ctx.translate(0, -bob);
    line(28, -16, 33, -14, mane, 3);
    line(33, -14, 36 + sin(phase), -6 + 2 * cos(phase), mane, 3);
    box(7, -17, 22, 7, coat);
    box(9, -18, 19, 9, coat);
    box(11, -11, 14, 2, shade);
    box(15, -18, 9, 6, gold);
    box(15, -18, 9, 4, silver ? '#008b93' : '#a92236');
    line(6, -23, 10, -16, mane, 6);
    line(4, -23, 8, -15, coat, 5);
    line(5, -24, 0, -18, coat, 4);
    box(4, -26, 2, 4, coat);
    box(0, -17, 4, 3, mane);
    box(1, -17, 3, 1, silver ? '#ddd4e2' : '#f2b979');
    box(4, -21, 2, 2, ink);
    box(4, -21, 1, 1, '#ffeac2');
    box(14, -18, 1, 9, ink);
    line(1, -18, 5, -16, gold);
    if (silver) {
      box(24, -16, 3, 2, shade);
      box(26, -13, 2, 1, shade);
    }
    line(4, -16, 36, -17, mane);
    line(15, -12, 49, -10, ink, 2);
    ctx.restore();
  }

  function carriage(t: number, silver: boolean) {
    // Vary the leading team's pace without letting the carriages intersect.
    const distance = t * 22 + (silver ? 12 * sin(t * 0.35) : 0);
    const start = width * (silver ? 0.22 : 0.56);
    const x = wrap(start - distance + 86, width + 96) - 86;
    const paint = silver ? '#087885' : '#b32741';
    ctx.save();
    ctx.translate(round(x), silver ? 226 : 229);
    box(6, 0, 68, 2, shadow);
    horse(distance, silver);
    // Driver, open passenger cabin and scalloped canopy.
    box(39, -12, 31, 5, ink);
    box(47, -16, 23, 8, paint);
    box(48, -12, 21, 2, gold);
    box(39, -20, 5, 8, silver ? '#873652' : '#21667c');
    line(40, -18, 36, -17, skin, 2);
    box(38, -24, 5, 5, skin);
    box(38, -25, 6, 2, ink);
    box(42, -24, 2, 4, ink);
    box(60, -19, 5, 5, silver ? '#ec805e' : '#55a69d');
    box(59, -23, 5, 5, skin);
    box(59, -24, 6, 2, ink);
    box(63, -23, 2, 6, ink);
    for (const post of [48, 67]) {
      box(post, -28, 2, 14, ink);
      box(post, -26, 1, 10, gold);
      box(post - 1, -17, 3, 3, '#ffe194');
    }
    box(45, -29, 27, 3, ink);
    box(47, -31, 23, 4, paint);
    box(50, -32, 17, 2, silver ? '#48cdbb' : '#ed5650');
    for (let i = 46; i < 71; i += 4) box(i, -27, 3, 2, gold);
    wheel(45, 5, -distance / 5);
    wheel(66, 7, -distance / 7);
    ctx.restore();
  }

  // Centers of the openings between the columns of Ali Qapu in each panorama.
  const balcony = compact ? [377, 395, 404, 409, 418, 423, 435] : [681, 701, 712, 717, 729, 736, 748];
  const shirts = ['#fa675a', '#fce5b5', '#3799ae', '#ffc350', '#fe7c90', '#fff4cd', '#4bb99f'];
  let photographer = Math.random() < 0.5 ? 1 : 5;
  let shutterTime = 0.8 + Math.random() * 0.6;
  function terrace(t: number, paused: boolean) {
    // Schedule once per photo, not per frame. Sometimes the same person
    // takes a quick second shot before the other camera comes up.
    if (t >= shutterTime + 0.55) {
      const retake = Math.random() < 0.3;
      if (!retake) photographer = photographer === 1 ? 5 : 1;
      shutterTime = t + (retake ? 0.65 + Math.random() * 0.4 : 1.05 + Math.random() * 1.25);
    }
    const shot = t - shutterTime;
    for (const [i, x] of balcony.entries()) {
      const rail = (compact ? 145 : 142) - (i > 3 ? 1 : 0);
      const neck = rail - (i === 3 ? 4 : 6);
      const glance = round(sin(t * 0.9 + i * 4) * 0.7);
      box(x - 2, neck, 4, rail - neck, shirts[i]);
      box(x + 1, neck + 1, 1, rail - neck - 1, '#371f5055');
      box(x - 2 + glance, neck - 4, 4, 4, skin);
      box(x - 2 + glance, neck - 5, 4, 2, ink);
      box(x - 2 + glance, neck - 5, 2, 1, '#80503e');
      box(x - 2 + glance, neck - 4, 1, i % 2 ? 2 : 5, ink);
      if (i === 2 || i === 4) box(x - 3 + glance, neck - 4, 1, 5, ink);
      if (i === 6 && sin(t * 1.4) > 0) {
        line(x + 1, neck + 2, x + 3, neck, skin);
        line(x + 3, neck, x + 3 + sin(t * 9), neck - 4, skin);
      } else if (i === 1 || i === 5) {
        const raised = i === photographer && shot >= -0.55;
        const cameraY = neck + (raised ? -2 : 2);
        box(x - 2, cameraY, 5, 3, ink);
        box(x, cameraY + 1, 1, 1, '#daffff');
        if (!paused && raised && shot >= 0 && shot < 0.3) {
          ctx.save();
          ctx.globalAlpha = 1 - shot / 0.3;
          box(x - 5, cameraY - 5, 11, 11, '#fffac54d');
          line(x - 4, cameraY - 4, x + 4, cameraY + 4, '#aaffff');
          line(x + 4, cameraY - 4, x - 4, cameraY + 4, '#aaffff');
          box(x - 8, cameraY, 17, 1, '#fff');
          box(x, cameraY - 8, 1, 17, '#fff');
          box(x - 2, cameraY - 2, 5, 5, '#fff');
          ctx.restore();
        }
      } else {
        box(x - 2, rail - 1, 1, 1, skin);
      }
    }
  }

  const bazaar = createBazaar(ctx, night, compact, box, line);
  const garden = createGarden(width);
  const butterflies = night ? null : makeButterflies();

  const glow = ctx.createRadialGradient(0, 0, 1, 0, 0, 14);
  glow.addColorStop(0, '#fff337');
  glow.addColorStop(0.35, '#ffd829a8');
  glow.addColorStop(1, '#ffbd2100');

  function firefly(x: number, y: number, phase: number, still: number) {
    const pulse = 0.5 + 0.5 * sin(phase);
    ctx.save();
    ctx.translate(x, y);
    ctx.globalAlpha = 0.32 + 0.68 * pulse;
    ctx.fillStyle = glow;
    ctx.fillRect(-14, -14, 28, 28);
    ctx.globalAlpha = 1;
    box(-1, -5, 3, 4, ink);
    const flap = round(sin(phase * 5) * (1 - still) + still);
    for (const side of [-1, 1]) {
      box(side * 3 - 1, -4 + flap, 3, 2, '#aeebfc');
      box(side * 4, -5 + flap, 2, 1, '#e6fff7');
    }
    box(-2, -1, 5, 3, '#ffcd27');
    box(-1, -2, 3, 5, '#ffef51');
    box(-1, -1, 3, 3, pulse > 0.4 ? '#ffffd3' : '#fff686');
    ctx.restore();
  }

  function meadow(t: number, insects: GardenFrame['insects']) {
    ctx.save();
    ctx.imageSmoothingEnabled = false;
    insects.forEach((bug, i) => {
      const x = round(bug.x);
      const y = round(bug.y);
      if (butterflies) {
        const flap = sin(t * (12 + i * 0.7) + i * 3);
        const folded = 3.5 + sin(2 * t + i);
        const half = round((6 + 2.4 * flap) * (1 - bug.still) + folded * bug.still);
        ctx.drawImage(butterflies, 0, i * 11, 17, 11, x - half, y - 6, 2 * half + 1, 11);
        box(x, y - 3, 1, 7, ink);
        box(x - 1, y - 3, 3, 2, ink);
        box(x - 2, y - 4, 1, 1, ink);
        box(x + 2, y - 4, 1, 1, ink);
      } else {
        firefly(x, y, t * (2.1 + 0.11 * i) + i * 2.45, bug.still);
      }
    });
    ctx.restore();
  }

  const foam = night ? '#c1f3ff' : '#f5ffff';
  const water = night ? '#418ce3' : '#20bde0';

  function droplets(x: number, y: number, age: number, shake: boolean) {
    for (let i = 0; i < (shake ? 12 : 20); i++) {
      const progress = (age - (i % 5) * 0.035) / (shake ? 0.36 : 0.56 + i % 4 * 0.06);
      if (progress < 0 || progress > 1) continue;
      const side = i % 2 ? 1 : -1;
      const spread = 12 + i * 17 % 30;
      const rise = 10 + i * 7 % 23;
      const dx = x + side * (6 + progress * spread * (shake ? 0.55 : 1));
      const dy = y - rise * 4 * progress * (1 - progress) * (shake ? 0.48 : 1);
      const size = shake || i % 3 ? 2 : 3;
      box(dx, dy, size, size + 1, water);
      box(dx, dy, size - 1, size, foam);
    }
  }

  function splash(x: number, y: number, age: number, scale = 1) {
    if (age < 0 || age > 1.18) return;
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.scale(scale, scale);
    // Two widening rings and a short crown of foam at the point of impact.
    for (const delay of [0, 0.28]) {
      const u = (age - delay) / 0.9;
      if (u < 0 || u > 1) continue;
      ctx.globalAlpha = 1 - u;
      for (let i = 0; i < 36; i++) {
        const angle = i * PI / 18;
        const rx = cos(angle) * (12 + 30 * u);
        const ry = sin(angle) * (2 + 6 * u);
        box(rx - 2, ry, 5, 1, i % 3 ? foam : water);
      }
    }
    ctx.globalAlpha = 1;
    if (age < 0.48) {
      const u = age / 0.48;
      for (const side of [-1, 1]) {
        for (let i = 0; i < 9; i++) {
          const dx = side * (4 + 1.6 * i + u * 10);
          const h = (9 + i * 5 % 12) * sin(PI * (0.18 + u * 0.82));
          line(dx, 0, dx + side * 4, -h, water, 3);
          line(dx, 0, dx + side * 3, -h * 0.7, '#82edff', 2);
          box(dx + side * 4, -h, 3, 3, foam);
        }
      }
    }
    droplets(0, 0, age, false);
    ctx.restore();
  }

  function cat(t: number, frame: GardenFrame) {
    const fur = night ? '#de763b' : '#f5943e';
    const stripe = night ? '#913e32' : '#bc5029';
    const light = night ? '#ffbe6a' : '#ffe4a0';
    const white = '#fff1cb';
    const { x, ground, direction, jump, sit, stride, crouch, resting, stalk, land } = frame.cat;
    const since = frame.splash?.since ?? -2;
    const swim = Math.max(0, Math.min(1, since / 0.12, (1.15 - since) / 0.3));
    const scramble = Math.max(0, 1 - ((since - 1.15) / 0.19) ** 2);
    const shake = Math.max(0, 1 - ((since - 1.6) / 0.29) ** 2);
    const shiver = round(3 * shake * sin(32 * since));
    const bob = round((resting ? 0 : Math.abs(sin(stride)) * (1 - jump)) - 4 * crouch - 2 * land);
    ctx.save();
    ctx.translate(round(x), round(ground));
    ctx.scale(direction, 1);
    const shade = 13 - round(6 * jump);
    if (since < -0.5 || since > 1.13) box(-shade, 0, 2 * shade, 1, shadow);
    // Hide the submerged body, then lift the cat over the lip of the pool.
    if (swim > 0) {
      ctx.beginPath();
      ctx.rect(-36, -60, 72, 60);
      ctx.clip();
    }
    const dip = swim * (9 + 12 * Math.max(0, 1 - ((since - 0.13) / 0.15) ** 2) + sin(15 * since));
    ctx.translate(shiver, round(dip - 22 * jump - 7 * scramble));
    for (let i = 0; i < 16; i++) {
      const curl = sin(2.6 * t - i * 0.18) + stalk * sin(t * 27);
      const tailX = -10 - (0.5 + 0.6 * jump) * i + curl * i / 5 - 4 * sit;
      const tailY = -12 - i * (1 - jump - swim * 1.5) + (8 + 0.75 * i) * sit + 2 * curl;
      box(tailX, tailY, 4, 4, i > 12 ? white : i % 5 === 0 ? stripe : fur);
    }
    for (const hip of [-8, 5, -5, 8]) {
      const phase = stride + (hip === -8 || hip === 8 ? PI : 0);
      const walk = resting ? 0 : 3 * (1 - jump) * (1 - stalk);
      const foot = hip + walk * sin(phase) + jump * (hip > 0 ? 12 : -5) - scramble * 5;
      const reach = frame.splash ? 5 : hip === 8 ? 17 : 10;
      const lift = Math.max(0, walk * cos(phase)) + jump * (hip > 0 ? reach : 4);
      line(hip, -8, foot, -3 - lift, hip === -8 || hip === 5 ? stripe : fur, 3);
      box(foot, -2 - lift, 4, 2, white);
    }
    box(-10, -15 - bob, 20, 9, fur);
    box(-8, -16 - bob, 17, 1, light);
    box(-6, -8 - bob, 12, 2, light);
    box(-10, -11, 9, 6 + round(5 * sit), fur);
    box(6, -13 - bob, 4, 8, white);
    for (const dx of [-7, -2, 3]) box(dx, -15 - bob, 2, 4, stripe);
    // Turn toward the viewer when sitting, then look back along the ledge.
    ctx.translate(round(10 - 5 * sit - swim * 9 + shiver), -16 - bob - round(4 * sit + 3 * jump));
    const look = sit > 0.9 || swim > 0.5;
    for (const side of [-1, 1]) {
      const flick = swim > 0.5 || (side === 1 && sin(t * 3.2) > 0.97) ? 2 : 0;
      line(side * 6 - 1, -9 + flick, side * 3 - 1, -4, stripe, 3);
      box(side * 6, -8 + flick, 2, 5 - flick, light);
    }
    box(-6, -5, 13, 10, fur);
    box(-7, -3, 15, 6, fur);
    for (const dx of [-3, 0, 3]) box(dx, -5, 1, dx ? 2 : 3, stripe);
    const blink = shake > 0.1 || land > 0.5 || (!jump && cos(t * 2.4 + 1) > 0.985);
    if (swim > 0.5) {
      for (const eye of [-5, 2]) {
        box(eye, -2, 3, 4, ink);
        box(eye, -2, 1, 1, '#fff');
      }
    } else {
      box(3, -1 - round(jump), 2, blink ? 1 : 3, ink);
      if (look) box(-4, -1, 2, blink ? 1 : 3, ink);
    }
    box(look ? -3 : 3, 2, 7, 3, white);
    box(look ? 0 : 8, 2, 2, 1, ink);
    box(6, 3, 6, 1, white);
    if (look) box(-10, 3, 6, 1, white);
    ctx.restore();

    if (frame.splash) {
      splash(frame.splash.x, frame.splash.y, since);
      if (swim > 0.5) {
        for (const side of [-1, 1]) {
          const paw = x + side * (8 + 2 * sin(16 * since));
          const y = ground - 2 + side * sin(16 * since);
          box(paw - 2, y, 4, 3, white);
          box(paw - 5, ground, 10, 1, foam);
          box(paw - 2, ground + 1, 6, 1, water);
        }
      }
      if (shake > 0) droplets(x, ground - 14, since - 1.33, true);
    }
  }

  function shootingStar(t: number, x: number) {
    if (t < 0 || t > 1.45) return;
    ctx.save();
    for (let i = 0; i < 13; i++) {
      const age = t - i / 30;
      if (age < 0 || age > 1) continue;
      ctx.globalAlpha = sin(PI * age) * (1 - i / 13);
      box(x - 138 * age, 11 + 55 * age, 5, i < 3 ? 2 : 1, i < 4 ? '#fffde4' : '#9cdfff');
    }
    ctx.restore();
  }

  function sky(t: number) {
    if (night) {
      const age = (t + 16) % 29;
      const start = width * (0.66 + 0.19 * cos(Math.floor((t + 16) / 29) * 2.4));
      shootingStar(age, start);
      if (start > width * 0.7) shootingStar(age - 0.6, start - 65);
      for (let i = 0; i < 20; i++) {
        const x = width * (0.17 + ((i * 43) % 66) / 100);
        const y = 12 + (i * 29) % 53;
        const shine = sin(t * 1.8 + i * 7);
        if (shine > 0.9) {
          box(x - 1, y, 3, 1, '#fff7b587');
          box(x, y - 1, 1, 3, '#fff7b587');
        }
        if (shine > -0.4) box(x, y, 1, 1, '#fff9e6');
      }
    }
    const flight = wrap(width * 0.6 + t * 19, width + 76) - 6;
    for (let i = 0; i < 5; i++) {
      const x = flight - i * 15 + sin(t + i) * 2;
      const y = 49 + (i % 2 ? 1 : -1) * i * 2 + sin(0.7 * t - i) * 5;
      const flap = round(sin(t * 9 + i * 4) * (1 + sin(1.7 * t + i)));
      const color = night ? '#aba9dd' : '#324060';
      box(x - 1, y, 4, 1, color);
      for (const side of [-1, 1]) {
        line(x, y, x + 3 * side, y - 2 + flap, color);
        line(x + 3 * side, y - 2 + flap, x + 5 * side, y - 2 + flap * 1.5, color);
      }
    }
  }

  let nightfall: number | undefined;
  const fireworks = ['#ff957c', '#ffe166', '#5be3ff', '#ffa3df', '#adffb9'];

  function nightShow(t: number) {
    nightfall ??= t;
    const time = t - nightfall;
    const show = Math.floor(time / 18);
    const age = time % 18 - 1.4 - (show * 3 % 5);
    if (age < 0 || age > 6) return;
    ctx.save();
    for (let i = 0; i < 2 + show % 2; i++) {
      const dt = age - i * 1.27;
      if (dt < 0 || dt > 3) continue;
      const position = (show + i) % 4;
      const x = width * [0.67, 0.39, 0.78, 0.53][position];
      const y = [45, 54, 51, 42][position];
      const color = fireworks[(show * 2 + i) % fireworks.length];
      // A short rising trail, then a ring of falling sparks reflected in the pool.
      if (dt < 0.8) {
        const rise = (1 - dt / 0.8) ** 2;
        const trail = round(3 + 9 * rise);
        ctx.globalAlpha = 0.6;
        box(x, y + 36 * rise, 1, trail, color);
        box(x, y + 36 * rise, 2, 2, '#fff3cc');
        continue;
      }
      const u = (dt - 0.8) / 2.2;
      const radius = (i === 1 ? 27 : 33) * (1 - (1 - u) ** 4);
      for (let j = 0; j < 24; j++) {
        const angle = PI * j / 12 + show;
        const r = radius * (j % 2 ? 1 : 0.57);
        const h = cos(angle) * r;
        const v = sin(angle) * r;
        ctx.globalAlpha = (1 - u * u) * 0.6;
        const fall = 26 * u * u;
        const trail = 0.68 + u * 0.29;
        line(x + h * trail, y + v * trail + fall * 0.84, x + h, y + v + fall, color);
        ctx.globalAlpha = 1 - u * u;
        box(x + h - 1, y + v + fall - 1, 3, 3, j % 2 ? color : '#ffedb9');
        box(x + h, y + v + fall, 1, 1, '#fff');
        ctx.globalAlpha = 0.78 * sin(PI * u);
        box(x + h * 0.8 - 3 + sin(j + 9 * t) * 3, 250 - 0.43 * v, 7, 1, color);
      }
    }
    ctx.restore();
  }

  function jumpingFish({ x, y, at }: SquareTap, t: number) {
    const u = (t - at) / 0.85;
    const side = x < width / 2 ? 1 : -1;
    splash(x, y, t - at, 0.42);
    if (u >= 1) {
      splash(x + 42 * side, y, t - at - 0.85, 0.65);
      return;
    }
    const height = 4 * u * (1 - u);
    const px = round(x + 42 * side * u);
    box(px - 6, y, 13, 2, '#07408070');
    ctx.save();
    ctx.translate(px, round(y - 28 * height));
    ctx.scale(side, 1);
    const tilt = round(4 * (2 * u - 1));
    line(-5, -tilt, -10, -2 * tilt - 3, '#d74018', 2);
    line(-5, -tilt, -10, -2 * tilt + 2, '#ff962a', 2);
    line(-6, -tilt - 2, 2, tilt - 2, '#c54124', 5);
    line(-5, -tilt - 2, 2, tilt - 3, '#ff9d28', 4);
    box(-2, -3, 3, 5, '#fff8cd');
    box(3, tilt - 2, 2, 2, ink);
    ctx.restore();
  }

  function fish(t: number, shoal: GardenFrame['fish']) {
    shoal.forEach(({ x, y, direction }, i) => {
      const wag = round(1.5 * sin(8 * t + i));
      ctx.save();
      ctx.translate(round(x), round(y));
      ctx.scale(direction, 1);
      ctx.globalAlpha = night ? 0.89 : 0.94;
      box(-6, 3, 11, 2, '#073d6680');
      line(-4, 0, -9, -3 + wag, '#e35025', 2);
      line(-4, 0, -9, 2 + wag, '#fd8b27', 2);
      box(-5, -1, 11, 4, '#d74323');
      box(-3, -2, 8, 4, '#ff962e');
      box(-2, -3, 4, 1, '#ffca50');
      box(-1, -2, 2, 4, i % 2 ? '#ffeac5' : '#f66522');
      box(3, -1, 1, 1, ink);
      box(-4, -1, 5, 1, '#fff9cb8c');
      box(1, 2, 7, 1, '#80e7ff91');
      ctx.restore();
    });
  }

  // A breeze carries a few loose blossoms out of either tree and across the water.
  function petals(t: number) {
    for (let i = 0; i < (compact ? 5 : 8); i++) {
      const clock = t + i * 5.3;
      const age = clock % 26;
      if (age > 15) continue;
      const phase = i * 7 + Math.floor(clock / 26) * 3;
      const side = i % 2 ? 1 : -1;
      const progress = Math.min(1, age / 10);
      const wind = 34 + 22 * sin(phase) + progress * (91 + 33 * cos(phase)) + 6 * Math.max(0, age - 10);
      const sway = sin(age * 2.3 + i);
      const x = (side === 1 ? 0 : width) + side * (wind + sway * (12 - 9 * progress));
      const y = 31 + (213 + 12 * sin(phase)) * progress + 4 * (1 - progress) * cos(age * 3);
      ctx.globalAlpha = Math.min(1, age, 15 - age);
      if (progress === 1) box(x - 4, y + 2, 8, 1, '#fffce68c');
      box(x, y, 3, 2, night ? '#df759d' : '#f55383');
      box(x + 1, y + (progress < 1 ? sway : 0), 2, 1, '#ffd3cc');
    }
    ctx.globalAlpha = 1;
  }

  function picnic(t: number, cat: GardenFrame['cat']) {
    const rug = rugCenter(width);
    ctx.save();
    ctx.translate(rug + 31, 294);
    // Chai in two small glasses, sugar and steam from the kettle in the rug illustration.
    box(-14, -2, 29, 5, '#713129');
    box(-12, -3, 25, 5, gold);
    box(-10, -2, 21, 3, '#ad4b2c');
    box(-9, 1, 16, 1, '#fff1aa');
    for (const x of [-9, 0]) {
      box(x, -10, 7, 2, '#fff2cd');
      box(x + 1, -8, 5, 6, '#751626');
      box(x + 1, -8, 5, 2, '#e44b1d');
      box(x + 1, -9, 1, 6, '#ffb856');
      box(x, -2, 7, 1, '#fdfacf');
    }
    box(7, -4, 3, 3, '#ffffed');
    box(11, -3, 2, 2, '#ffffed');
    for (let i = 0; i < 7; i++) {
      const rise = (i * 3 + t * 9) % 21;
      box(20 + 2 * sin(rise / 3 + t), -27 - rise, 3, 3, rise < 12 ? '#fffcec9b' : '#fffcec59');
    }

    // The guest only risks coming down to the tray while the cat is away.
    const flight = Math.max(0, (cat.x - rug + 105) / 46);
    if (flight < 1) {
      const leaving = flight > 0 && cat.direction > 0;
      const peck = flight === 0 && sin(t * 3.2) > 0.59;
      const hop = Math.max(0, sin(t * 3.2 - 2.5)) ** 6;
      ctx.translate(round(21 + 5 * hop + 105 * flight), round(-3 - 4 * hop - 83 * flight ** 2));
      if (leaving) ctx.scale(-1, 1);
      if (!flight) box(-2, 2, 5, 2, ink);
      line(3, -2, 8, -5, '#713933', 2);
      box(-4, -4, 10, 6, ink);
      box(-3, -3, 8, 5, '#ffe1a3');
      box(0, -4, 6, 4, '#a35c36');
      if (flight) line(1, -2, 5, -4 + 8 * sin(17 * t), '#985139', 3);
      const head = peck ? -4 : -9;
      box(-6, head, 6, 6, '#63302a');
      box(-6, head + 1, 5, 4, '#e4934a');
      box(-5, head + 1, 2, 2, ink);
      box(-8, head + 3, 3, 1, '#ffbf3b');
      if (leaving) box(-10, head + 3, 3, 3, '#fff7dd');
    }
    ctx.restore();
  }

  const jets = compact ? [0.19, 0.5, 0.76] : [0.14, 0.33, 0.5, 0.67, 0.83];
  const spray = night ? '#ffe4ac' : '#fffef3';
  const mist = night ? '#99bfff' : '#bbffff';
  function pool(t: number) {
    for (let i = 0; i < width / 5; i++) {
      const x = 43 + (i * 193) % (width - 86) + 4 * sin(t * 2.4 + i);
      const y = 234 + (i * 23) % 36;
      const w = 3 + round(2 * sin(t * 3 + i * 1.3));
      box(x, y, w, 1, i % 3 ? '#9ceeff81' : '#fff5c3c4');
    }
    if (!night) {
      // Broken bands of morning light directly below the sun.
      const reflection = width * (compact ? 0.258 : 0.233);
      for (let i = 0; i < 22; i++) {
        const phase = i * 7.8 + t * 3;
        const x = reflection + sin(i * 5) * (8 + i / 2) + 3 * cos(phase);
        const y = 235 + 1.5 * i;
        box(x - 3, y, 5 + round(4 * sin(phase)), 1, '#fff0a5b0');
        if (sin(phase + i) > 0.93) {
          box(x, y - 2, 1, 5, '#fff9da');
          box(x - 2, y, 5, 1, '#ffffff');
        }
      }
    }
    for (const position of jets) {
      const x = round(width * position);
      const time = t + 5 * position;
      const h = (position === 0.5 ? 29 : 21) + 3 * sin(time * 2);
      box(x - 1, 242 - h, 3, round(h), mist);
      box(x, 245 - h, 1, round(h) - 3, spray);
      for (const side of [-1, 1]) {
        for (let i = 0; i < 20; i++) {
          // A falling droplet accelerates as it moves away from the top of the jet.
          const age = (time * 1.14 + i / 20 + side * 0.11) % 1;
          const spread = 1 + age * (i % 2 ? 5 : 10);
          const y = 242 - h * (1 - age * age) + (i % 3) - 1;
          box(x + side * spread, y, 1, i % 2 + 1, i % 3 ? spray : mist);
        }
      }
      for (let i = 0; i < 12; i++) {
        const dx = sin(time * 3 + i * 1.3);
        box(x + dx * 9 - 5, 241 + i % 4, 8, 1, i % 2 ? spray : mist);
        box(x + dx * 5 - 2, 246 + 2 * i, 5, 1, night ? '#ffdf9a90' : '#cbffffaa');
      }
    }
  }

  return (time: number, paused = false, taps: SquareTap[] = []) => {
    ctx.clearRect(0, 0, width, height);
    sky(time);
    if (night && !paused) nightShow(time);
    terrace(time, paused);
    bazaar.rooftops(time);
    bazaar.market(time, paused);
    bazaar.courier(time);
    bench(width * 0.444, time, true);
    if (!compact) bench(width * 0.79, time, false);
    stroll(time, compact ? 0.045 : 0.09, 10, 222, 'family');
    stroll(time, 0.88, -9, 224, 'couple');
    if (!compact) {
      stroll(time, 0.38, -12, 223, 'solo');
    }
    carriage(time, true);
    carriage(time, false);
    flyKite(time, false);
    flyKite(time, true);
    const frame = garden(time);
    fish(time, frame.fish);
    pool(time);
    petals(time);
    for (const tap of taps) {
      if (time - tap.at < 2.1) jumpingFish(tap, time);
    }
    picnic(time, frame.cat);
    meadow(time, frame.insects);
    cat(time, frame);
  };
}
