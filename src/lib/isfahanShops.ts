import type { workshops } from './isfahanBazaar';
import { brushLength, elbow, minakariPose, paintingPeriod } from './isfahanMinakari';

type Shop = typeof workshops[number];
const { PI, sin, cos, round } = Math;
const ink = '#301427';
const cream = '#fff6db';
const gold = '#ffcb52';
const tileSize = 360;
// In each tile, the window is partially occluded by people or objects.
const rooms = {
  copper: {
    view: 'M132 57H215V112L198 116 180 140 178 158H132Z',
    lamp: [262, 47], fountain: [154, 143], windows: [146, 158, 171, 183, 197, 211],
  },
  rugs: {
    view: 'M246 73H296V133L291 161 296 173H260L257 179H246Z',
    lamp: [238, 42], fountain: [265, 161], windows: [248, 260, 273, 286],
  },
  enamel: {
    view: 'M38 81H118V158L113 166 118 198H48V188H28V155L47 143 49 116 37 113 27 94Z',
    lamp: [210, 54], fountain: [75, 181], windows: [58, 71, 84, 98, 111],
  },
  sweets: {
    view: 'M30 51H101V144H86V155H49L51 125 21 93V62Z',
    lamp: [157, 41], fountain: [81, 141], windows: [42, 54, 66, 79, 93],
  },
} as const;

function ease(t: number, start: number, end: number) {
  const x = Math.max(0, Math.min(1, (t - start) / (end - start)));
  return x * x * (3 - 2 * x);
}

function beat(t: number, start: number, up: number, hold: number, end: number) {
  return ease(t, start, up) - ease(t, hold, end);
}

// The atlas is in native 360px tile coordinates. Trace moving pieces once, paint the
// surfaces behind them, then pose the originals over that backing at each tick.
export function createStory(canvas: HTMLCanvasElement, atlas: HTMLImageElement, { id, tile: [col, row] }: Shop, dark: boolean) {
  const ctx = canvas.getContext('2d')!;
  const tile = document.createElement('canvas');
  tile.width = tile.height = tileSize;
  tile.getContext('2d')!.drawImage(atlas, -col * tileSize, -row * tileSize);
  ctx.imageSmoothingEnabled = false;
  ctx.drawImage(tile, 0, 0);

  function part(path: string) {
    const mask = new Path2D(path);
    return (dx = 0, dy = 0, angle = 0, px = 0, py = 0) => {
      ctx.save();
      ctx.translate(round(dx) + px, round(dy) + py);
      if (angle) ctx.rotate(angle);
      ctx.translate(-px, -py);
      ctx.clip(mask);
      ctx.drawImage(tile, 0, 0);
      ctx.restore();
    };
  }

  function patch(path: string, color: string) {
    ctx.fillStyle = color;
    ctx.fill(new Path2D(path));
  }

  function box(x: number, y: number, w: number, h: number, color: string) {
    ctx.fillStyle = color;
    ctx.fillRect(round(x), round(y), w, h);
  }

  function stroke(x: number, y: number, endX: number, endY: number, width: number, color: string) {
    ctx.beginPath();
    ctx.moveTo(round(x), round(y));
    ctx.lineTo(round(endX), round(endY));
    ctx.lineWidth = width;
    ctx.lineCap = 'round';
    ctx.strokeStyle = color;
    ctx.stroke();
  }

  const skin = '#ffb770';
  const shadow = '#d5774b';
  const light = '#ffd292';
  const crease = '#963f2c';

  function shape(path: string, color: string, outline = ink, width = 2.4) {
    const p = new Path2D(path);
    ctx.lineJoin = 'round';
    ctx.lineWidth = width;
    ctx.strokeStyle = outline;
    ctx.fillStyle = color;
    ctx.fill(p);
    ctx.stroke(p);
  }

  function pose(x: number, y: number, angle = 0) {
    ctx.save();
    ctx.translate(round(x), round(y));
    ctx.rotate(angle);
  }

  // The sleeve anchors the near end. Only the exposed length changes with
  // foreshortening; the palm and the object it grips keep their own scale.
  function forearm(x: number, y: number, wristX: number, wristY: number, size = 1) {
    const angle = Math.atan2(wristY - y, wristX - x);
    const length = Math.max(12, Math.hypot(wristX - x, wristY - y));
    pose(x, y, angle);
    ctx.scale(length / 44, Math.cos(angle) < 0 ? -size : size);
    shape('M-3 -10L6 -11 22 -10 39 -7 45 -7 45 7 37 7 20 10 5 11 -3 9 -6 5 -6 -5Z', skin, ink, 2.1);
    patch('M-5 3L1 7 16 7 31 5 44 4 44 6 36 6 20 9 5 10 -2 8Z', shadow);
    patch('M-4 -5L3 -9 14 -9 32 -6 14 -6 0 -4Z', light);
    box(11, 5, 3, 2, '#ec9357');
    box(17, 3, 2, 2, '#ec9357');
    ctx.restore();
  }

  // Curled fingers cross in front of a handle. The thumb overlaps the index
  // finger instead of moving as an independent sprite.
  function grip(x: number, y: number, angle: number, size = 1) {
    pose(x, y, angle);
    ctx.scale(size, size);
    shape('M-12 5L-10 -6 -6 -10 5 -10 10 -7 12 -3 11 2 8 4 7 8 3 9 1 11 -4 11 -9 9Z', skin);
    patch('M-11 4L-6 7 1 8 7 5 9 0 11 -1 10 2 7 4 6 7 2 8 0 10 -4 10 -9 8Z', shadow);
    patch('M-8 -6L-5 -9 3 -9 7 -6 0 -6 -4 -4Z', light);
    stroke(-12, 0, -8, -1, 7, skin);
    stroke(-4, 5, -2, 10, 1.8, crease);
    stroke(0, 3, 3, 8, 1.8, crease);
    stroke(5, 1, 7, 5, 1.8, crease);
    stroke(5, -7, 10, -3, 3, light);
    ctx.restore();
  }

  function sparkle(x: number, y: number, size: number, color = cream) {
    const r = round(size);
    if (r <= 0) return;
    box(x - 1, y - r, 3, 2 * r + 1, color);
    box(x - r, y - 1, 2 * r + 1, 3, color);
    if (r > 5) box(x - 2, y - 2, 5, 5, '#fff');
  }

  const { lamp: [lampX, lampY], fountain: [fx, fy], windows, view } = rooms[id];
  const opening = new Path2D(view);
  const lightPool = ctx.createRadialGradient(lampX, lampY, 5, lampX, lampY, 66);
  lightPool.addColorStop(0, '#fff4af');
  lightPool.addColorStop(0.35, '#ffb44480');
  lightPool.addColorStop(1, '#ff992000');

  function outside(t: number) {
    ctx.save();
    ctx.clip(opening);
    if (dark) {
      ctx.globalCompositeOperation = 'multiply';
      box(0, 0, tileSize, tileSize, '#334292');
      ctx.globalCompositeOperation = 'source-over';
      for (const x of windows) {
        box(x - 2, fy - 37, 5, 6, '#ee9153');
        box(x - 1, fy - 36, 3, 5, '#fff6b8');
      }
    }
    for (let i = 0; i < 16; i++) {
      const u = (t * 1.4 + i * 0.13) % 1;
      const spread = (i % 2 ? 1 : -1) * (i % 4 < 2 ? 5 : 10);
      box(fx + spread * u, fy - 19 * (1 - u * u), 2, 4, dark ? '#9fd2ff' : '#f8ffff');
      box(fx - 11 + (i * 13) % 21 + sin(t * 3 + i) * 2, fy + i % 4, 4, 1, dark ? '#ffd48c' : '#ace8ff');
    }
    for (let i = 0; i < 2; i++) {
      const x = fx - 80 + (t * 12 + i * 10) % 160;
      const y = fy + 5 + round(sin(t * 7 + i));
      box(x - 2, y - 10, 4, 4, ink);
      box(x - 2, y - 6, 5, 7, i ? '#862d48' : '#28427a');
      box(x + sin(t * 6 + i), y + 1, 2, 2, ink);
    }
    ctx.restore();
  }

  function lamplight(t: number) {
    ctx.save();
    ctx.globalAlpha = (dark ? 0.65 : 0.25) + 0.06 * sin(4 * t) + 0.045 * sin(8.7 * t);
    ctx.globalCompositeOperation = 'screen';
    ctx.fillStyle = lightPool;
    ctx.fillRect(lampX - 66, lampY - 66, 132, 132);
    ctx.restore();
    sparkle(lampX + 13, lampY + 9, 5 * sin(1.7 * t));
  }

  function copper() {
    const head = part('M180 144L185 130 199 116 208 112 228 113 244 124 249 151 242 163 233 171 223 184 210 193 196 189 182 175 179 160Z');
    const punch = part('M196 259L199 243 202 241 202 224 211 224 210 239 223 235 239 242 235 258 214 263 200 262Z');
    // Rebuild the apron folds under the old hammer and forearm.
    patch('M91 210L105 193 132 197 165 209 160 219 122 227 98 222Z', '#f3d9b8');
    patch('M119 204L139 209 137 225 116 223 107 220Z', '#b88070');
    ctx.save();
    ctx.clip(new Path2D('M130 210H204V251L171 246 135 252 144 227Z'));
    ctx.drawImage(tile, 162, 228, 20, 23, 129, 210, 75, 43);
    ctx.restore();
    patch('M177 202L180 185 190 187 198 201 189 212Z', '#fad9af');
    patch('M168 204L177 191 181 188 180 194 171 207Z', '#ac7865');
    patch('M115 218L147 209 176 210 203 215 201 231 167 228 141 240 138 226Z', '#7b3627');
    patch('M131 236L168 227 199 228 185 232 153 240Z', '#612832');
    stroke(132, 212, 177, 212, 2, '#431721');
    stroke(134, 215, 171, 215, 2, '#c96c32');
    stroke(156, 222, 169, 219, 3, '#99432c');
    patch('M198 221L214 222 215 239 202 250 196 252Z', '#672427');
    stroke(190, 235, 206, 232, 3, '#7f322b');

    const hits = [0.85, 1.47, 2.08, 3.42, 4.12, 4.76, 6.4, 7.18];
    return (time: number) => {
      const t = time % 9;
      let lift = 0;
      let impact = 0;
      let last = -1;
      for (const hit of hits) {
        const d = t - hit;
        // A slower backswing, a short accelerating strike and a damped rebound.
        lift += ease(d, -0.5, -0.18) * (1 - Math.min(1, Math.max(0, (d + 0.18) / 0.18)) ** 2);
        if (d >= 0) {
          last = d;
          lift += 0.19 * beat(d, 0, 0.085, 0.09, 0.19);
          impact += beat(d, -0.03, 0.03, 0.055, 0.15);
        }
      }
      const look = beat(t, 4.91, 5.32, 5.6, 6.02) + beat(t, 7.4, 8, 8.48, 9);
      const shift = 3 * beat(t, 2.21, 2.8, 4.91, 5.7) - 2 * beat(t, 5.8, 6.2, 7.5, 8.4);
      head(-2 * look, 2 * impact - 3 * look, -0.055 * look + 0.025 * lift, 212, 164);
      punch(shift, impact * 2);

      // At rest the hammer face sits exactly on the punch (205,225). Rotate
      // the entire forearm about the elbow, then cock the wrist on the upswing.
      const elbow = 108 + shift * 0.5 - 4 * lift;
      const armAngle = -0.185 * lift - 0.1 * look;
      const reach = 159 + shift - elbow - 18 * lift;
      const hx = elbow + reach * cos(armAngle) - 9 * sin(armAngle);
      const hy = 210 + reach * sin(armAngle) + 9 * cos(armAngle) + impact;
      const a = -0.248 + armAngle - 0.13 * lift - 0.08 * look;
      forearm(elbow, 210, hx - 6, hy, 1.28);
      pose(hx, hy, a);
      shape('M-23 -4H45V4H-23L-26 1V-2Z', '#ad5427');
      box(-22, -3, 59, 2, '#ffc363');
      box(-22, 2, 58, 1, '#6d281e');
      shape('M35 -13L38 -16 49 -16 52 -13 51 15 49 17 36 17 34 14Z', '#766879');
      box(36, -12, 5, 25, '#aca1a7');
      box(47, -13, 3, 27, '#41344a');
      box(36, -13, 13, 3, '#f4e3cd');
      box(36, 11, 14, 3, '#dfcad2');
      grip(0, 0, 0.12, 1.32);
      ctx.restore();
      if (last >= 0 && last < 0.38) {
        const u = last / 0.38;
        sparkle(198 + shift, 261, 8 * (1 - u), gold);
        sparkle(213 + shift + 20 * u, 265 + 13 * u, 5 * sin(u * PI));
      }
      const gleam = ease(t, 7.4, 8.8);
      sparkle(168 + 75 * gleam, 288 - 8 * sin(PI * gleam), 9 * sin(PI * gleam), gold);
      sparkle(75 + 7 * sin(t), 120, 6 * sin(t * 3.1), '#ffdf90');
      sparkle(292, 108 + 5 * sin(t), 5 * cos(t * 2.2));
    };
  }

  function rugs() {
    const face = part('M100 178L99 154 114 142 134 137 151 141 159 154 159 166 163 182 151 195 115 189Z');
    const kitten = part('M273 298L275 277 277 266 287 270 296 270 308 267 309 285 306 294 293 300Z');
    const paw = part('M266 299L266 293 270 288 277 289 283 297 282 301Z');
    const secondPaw = part('M282 300L288 294 299 295 302 303 284 302Z');
    patch('M97 236L110 232 112 221 122 217 131 211 138 216 138 233 129 244 99 258Z', '#53303d');
    patch('M131 211L157 211 158 238 132 241Z', '#f3d3a8');
    box(146, 211, 2, 25, '#b67959');
    patch('M106 236L116 227 113 249 107 252Z', '#311f31');
    patch('M133 213L140 214 144 223 134 233Z', '#e3b389');
    box(146, 218, 2, 4, '#88544a');
    box(146, 232, 2, 4, '#88544a');
    patch('M266 293L278 263 303 264 310 275 307 297 285 301 270 298Z', '#3c101c');
    return (time: number) => {
      const t = time % 10;
      const sip = beat(t, 0.5, 1.85, 3, 4.25) + beat(t, 7.4, 8.55, 9.05, 9.95);
      const tip = beat(t, 1.82, 2.45, 2.75, 3.08) + beat(t, 8.53, 8.8, 8.94, 9.17);
      const lean = beat(t, 2, 3.8, 5, 6.5);
      const swat = beat(t, 4.7, 5.12, 5.3, 5.8);
      face(1.7 * sip, 2 * sip - tip, 0.033 * sip - 0.065 * tip, 135, 179);
      // Pivot at the lip of the glass, keeping the fingers on its loop handle.
      const x = 138 + 11 * sip + 3 * sin(PI * sip);
      const y = 213 - 30 * sip + 1.1 * (1 - sip) * sin(t * 3);
      const a = -0.37 * tip;
      const wristX = x - 13 * cos(a) - 13 * sin(a);
      const wristY = y - 13 * sin(a) + 13 * cos(a);
      const elbowX = 96 + 13 * sip;
      const elbowY = 250 - 15 * sip;
      pose(elbowX, elbowY, -0.51 - sip * 0.38);
      shape('M-9 -15L3 -15 5 -11 4 11 2 15 -10 14 -14 5Z', '#fff0d4', '#70433f', 1.8);
      patch('M-11 -7L-6 0 -6 10 3 12 -9 12Z', '#d2ada0');
      ctx.restore();
      forearm(elbowX, elbowY, wristX - 3, wristY + 1, 0.92);
      pose(x, y, a);
      shape('M1 4L-8 3 -12 7 -12 13 -7 17 2 17Z', '#ffe8c9');
      box(-8, 7, 9, 7, '#78402a');
      grip(-10, 11, -0.76, 0.91);
      shape('M-1 0H18L16 8 19 21 17 23H0L-2 21 1 11Z', '#fff0d9');
      const level = 5 + round(2 * ease(t, 2, 3));
      patch(`M2 ${level - 2 * tip}L15 ${level + 3 * tip} 14 10 16 19 1 19 3 10Z`, '#a32914');
      box(2, 16, 13, 3, '#e34b15');
      box(4, 7, 2, 9, '#ffe6ad');
      box(0, 1, 17, 2, '#fff');
      ctx.restore();
      for (let i = 0; i < 9; i++) {
        const h = (i * 3 + t * 11) % 27;
        box(x + 9 + 3 * sin(h / 5 + t), y - 3 - h, 4, 4, '#fffae480');
      }
      kitten(-6 * lean, 3 - 12 * lean + 4 * swat);
      if (t > 6.78 && t < 7.02) {
        for (const eye of [284, 298]) {
          box(eye - 4, 282, 8, 10, '#f4a54b');
          stroke(eye - 3, 288, eye + 2, 289, 2, ink);
        }
      }
      secondPaw();
      paw(-12 * swat, -4 * swat);
      // A loose ball rolls out, catches the kitten's eye and gets batted back.
      const roll = beat(t, 1.2, 5.3, 5.3, 8);
      const ballX = round(155 + 92 * roll);
      const ballY = 302 - 6 * roll - 14 * beat(t, 5.3, 5.65, 5.65, 6.12);
      for (let i = 152; i < ballX; i += 2) box(i, 311 + 2 * sin(i / 7), 3, 2, '#4dd7e8');
      ctx.save();
      ctx.translate(ballX, round(ballY));
      ctx.rotate(roll * 7);
      box(-5, -12, 10, 24, ink);
      box(-12, -5, 24, 10, ink);
      box(-9, -9, 18, 18, ink);
      box(-10, -5, 20, 10, '#1b5697');
      box(-5, -10, 10, 20, '#1b5697');
      box(-8, -8, 16, 16, '#1f9fcd');
      for (let i = -1; i < 2; i++) {
        stroke(-7, 4 * i, 0, 4 * i - 4, 2, '#9df8ea');
        stroke(5 * i, 7, 3 + 5 * i, 2, 2, '#16549a');
      }
      ctx.restore();
    };
  }

  function enamel() {
    const face = part('M118 172L121 162 133 152 134 137 150 130 164 138 166 144 180 153 193 180 184 204 173 208 162 215 145 213 136 208 125 199Z');
    const arm = part('M98 275L99 264 104 258 110 255 115 255 132 248 135 239 138 234 144 230 155 230 160 233 160 239 155 238 155 243 151 246 147 249 145 253 139 257 126 265 108 277 100 277Z');
    const cuff = part('M80 270L87 254 98 248 110 250 111 255 104 258 99 264 97 275 96 280 85 277Z');

    // Shirt folds behind the arm and the small section of rim hidden by the brush.
    patch('M134 215L138 214 149 228 146 232Z', '#fca963');
    patch('M138 222L146 228 156 229 161 234 161 242 142 259 123 278 97 278 100 257 132 246Z', '#e87b5b');
    patch('M116 255L132 251 143 241 140 250 155 239 139 260 121 278 99 278Z', '#c15241');
    patch('M101 277L120 269 139 256 134 270 136 279 101 279Z', '#80322d');
    patch('M113 257L128 245 134 244 124 253 114 262Z', '#f98e69');
    patch('M126 262L144 242 135 258 115 275Z', '#a23d32');
    patch('M128 276L138 261 132 276Z', '#c75b48');
    patch('M124 226L132 232 144 236 153 228 159 226 146 241 131 238Z', '#ff9d72');
    for (const [x, y] of [[130, 234], [136, 236], [143, 237], [149, 233], [154, 229]]) {
      box(x - 1, y - 1, 4, 4, '#a74642');
      box(x, y - 2, 2, 4, '#548b83');
      box(x, y, 2, 2, '#fff3bb');
    }
    patch('M155 243L161 238 168 243 164 251 158 254 152 249Z', '#254590');
    patch('M158 244L165 241 166 245 161 250Z', '#a8dcec');
    box(158, 245, 3, 3, cream);
    patch('M161 249L166 245 173 258 168 260Z', '#c6eeef');
    patch('M162 249L167 250 170 256 165 254Z', '#2999ae');

    // Reveal the design only where the bristles have touched it. Reuse masks
    // between strokes; the finished pattern comes from the cleaned backing.
    const porcelain = new Path2D('M144 258L158 246 181 235 201 237 211 248 210 265 193 284 166 293 147 287Z');
    const trace = new Path2D();
    let mask = new Path2D();
    const strokes = Array.from({ length: 16 * paintingPeriod }, (_, i) => {
      const { painting, tipX, tipY } = minakariPose(i / 16);
      if (painting) {
        trace.moveTo(tipX + 8, tipY);
        trace.arc(tipX, tipY, 8, 0, PI * 2);
        mask = new Path2D(trace);
      }
      return mask;
    });

    return (time: number) => {
      const t = time % paintingPeriod;
      const { arm: turn, brush, gripX, gripY, tipX, tipY } = minakariPose(t);
      const dip = beat(t, 0, 1.12, 1.48, 2.4);
      const admire = beat(t, 7.54, 8.52, 9.78, paintingPeriod);
      face(0, dip * 2 - admire, 0.05 * dip - 0.05 * admire, 152, 202);
      ctx.save();
      ctx.clip(porcelain);
      ctx.globalAlpha = 0.79 * (1 - ease(t, 7.48, 8.32) + ease(t, 10.1, paintingPeriod));
      box(140, 230, 76, 64, '#edf8ee');
      if (t >= 2.4 && t < 8.32) {
        ctx.globalAlpha = 1;
        ctx.clip(strokes[Math.floor(t * 16)]);
        ctx.drawImage(base, 0, 0);
      }
      ctx.restore();
      const gleam = ease(t, 8.05, 9.45);
      sparkle(151 + 56 * gleam, 279 - 33 * gleam, sin(gleam * PI) * 11);
      sparkle(278, 235 + 5 * cos(t), 6 * sin(1.7 * t));
      sparkle(56, 263 + 5 * cos(t), 5 * cos(2 * t));

      // Draw the shaft behind the original fingers, then overlap the elbow
      // with the stationary rolled cuff. Neither piece is ever stretched.
      ctx.save();
      ctx.translate(gripX, gripY);
      ctx.rotate(brush);
      box(-20, -2, brushLength + 16, 5, ink);
      box(-19, -1, brushLength + 12, 2, '#ffc65a');
      box(brushLength - 9, -2, 5, 4, '#af7445');
      ctx.translate(brushLength, 0);
      patch('M-5 -2L-3 -2 0 0 -3 2 -5 2Z', '#153988');
      ctx.restore();
      arm(0, 0, turn, elbow.x, elbow.y);
      cuff();
      if (tipY >= 303) box(tipX - 6, 307, 12, 2, '#bcffff');
    };
  }

  function sweets() {
    const saffron = part('M87 174L90 166 98 155 108 150 116 154 126 168 124 180 116 183 94 183Z');
    const smile = part('M115 113L129 93 150 76 161 75 174 82 183 101 184 125 178 129 158 150 143 149 134 141 129 125 117 119Z');
    const child = part('M14 207L32 190 44 179 56 174 74 180 81 206 82 226 66 238 33 239 14 223Z');
    // Fill in the window, counter and striped sleeve behind the handoff.
    ctx.drawImage(tile, 66, 144, 20, 33, 86, 144, 33, 42);
    ctx.drawImage(tile, 67, 167, 16, 11, 86, 185, 33, 15);
    ctx.drawImage(tile, 146, 200, 25, 21, 84, 200, 43, 40);
    ctx.drawImage(tile, 145, 199, 24, 9, 118, 199, 28, 10);
    patch('M117 197L123 168 136 180 156 199Z', '#3b796e');
    patch('M118 180L123 157 128 156 125 178Z', '#b1e2bb');
    shape('M118 180L119 174 129 174 138 179 144 188 142 193 134 184 125 181Z', '#bae5c1', '#214451', 1.8);
    patch('M82 240H112L99 258 82 259Z', '#8092a7');
    box(85, 243, 15, 3, '#a3aeca');
    stroke(90, 233, 106, 224, 2, '#c9deee');
    stroke(112, 220, 118, 217, 2, '#c9deee');

    // The cone goes between the palm and the fingertips. Hands open in
    // opposite directions, and never slide along the cone during transfer.
    function palm(x: number, y: number, a: number, scale: number) {
      pose(x, y, a);
      ctx.scale(scale, Math.abs(scale));
      shape('M-6 7L-10 -2 -5 -8 3 -12 12 -9 16 -4 15 6 9 10 2 10Z', skin);
      patch('M-6 4L4 6 14 3 14 6 8 9 -3 8Z', shadow);
      ctx.restore();
    }

    function fingers(x: number, y: number, a: number, scale: number, open: number) {
      pose(x, y, a);
      ctx.scale(scale, Math.abs(scale));
      pose(6, 0, open * 0.62);
      shape('M1 -8L-11 -10 -16 -9 -18 -6 -16 -3 -18 -1 -17 2 -15 3 -15 6 -12 9 -6 10 2 7 5 2Z', skin, ink, 2.1);
      patch('M-14 5L-9 6 2 4 1 7 -6 9 -12 8Z', shadow);
      stroke(-16, -3, -6, -2, 1.8, crease);
      stroke(-15, 3, -7, 3, 1.7, crease);
      stroke(-14, -7, -7, -7, 2, light);
      ctx.restore();
      shape('M5 -4L10 -10 15 -7 14 -1 11 3 8 2Z', skin, crease, 1.5);
      box(10, -7, 3, 3, light);
      ctx.restore();
    }

    return (time: number) => {
      const t = time % 11;
      const offer = ease(t, 0.57, 2.4);
      const receive = beat(t, 1.45, 3.06, 8.95, 10.1);
      const lift = beat(t, 3.93, 5.15, 8.92, 10);
      const taste = beat(t, 5.21, 5.92, 6.26, 6.95) + beat(t, 7.24, 7.92, 8.31, 8.86);
      const bite = ease(t, 5.97, 6.27) + ease(t, 7.92, 8.24);
      const delight = beat(t, 6.03, 6.27, 6.51, 7.03);
      const ready = ease(t, 0, 0.78);
      const overCounter = beat(t, 0, 0.79, 0.95, 1.8);
      const x = 105 + 9 * (1 - offer) + 9 * lift - (5 + 6 * bite) * taste;
      const y = 198 + 49 * (1 - ready) - 25 * overCounter + 29 * lift + (10 - 12 * bite) * taste;
      const a = 0.04 * (1 - lift) - 0.12 * lift - 0.39 * taste;
      const release = ease(t, 3.26, 3.82);
      const withdraw = ease(t, 3.58, 4.93);
      const sx = (x + 16 * release) * (1 - withdraw) + 114 * withdraw;
      const sy = (y - 5 * release) * (1 - withdraw) + 247 * withdraw;
      const bx = 101 + receive * (x - 17 * sin(a) - 101);
      const by = 235 + receive * (y + 17 * cos(a) - 235);
      const wrist = a - 0.65 * (1 - receive);
      const lean = beat(t, 0.45, 2.65, 3.54, 5);
      smile(-2 * lean, 3 * lean + 3 * delight, 0.06 * lean - 0.06 * delight, 158, 133);
      child(3 * taste, -2 * receive, 0.045 * receive - 0.07 * taste, 55, 222);

      // The vendor reaches over the glass, then rests his hand behind it.
      ctx.save();
      const edge = 200 + 45 * beat(t, 0.73, 1.12, 3.74, 4.48);
      ctx.beginPath();
      ctx.rect(74, 120, 110, edge - 120);
      ctx.clip();
      forearm(130, 189, sx + 8, sy + 3, 1.12);
      palm(sx, sy, a + withdraw, 1);
      ctx.restore();

      forearm(80, 252, bx - 7, by + 4, 0.84);
      palm(bx, by, wrist, -0.78);
      if (t < 8.9) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(76, 115, 108, 85 + ease(t, 0.73, 1.12) * 110);
        ctx.clip();
        pose(x, y, a);
        const left = 1 - ease(t, 8.24, 8.9);
        const rim = -22 + 7 * bite + 21 * (1 - left);
        const w = 7 + 6 * left;
        shape(`M${-w} ${rim}H${w}L4 21H-4Z`, '#e68b33');
        for (let i = 0; i < 4; i++) {
          const yy = rim + (21 - rim) * i * 0.21;
          const half = w - 2 - (w - 5) * i * 0.22;
          stroke(-half, yy + 2, half, yy + 4, 2, '#ffce67');
        }
        if (bite < 2) {
          ctx.translate(0, rim);
          ctx.scale(1 - 0.23 * bite, 1 - 0.5 * bite);
          saffron(-106, -180);
        }
        ctx.restore();
        ctx.restore();
      }
      if (withdraw < 1) {
        ctx.save();
        ctx.beginPath();
        ctx.rect(74, 120, 110, edge - 120);
        ctx.clip();
        fingers(sx, sy, a + withdraw, 1, release);
        ctx.restore();
      }
      fingers(bx, by, wrist, -0.78, 1 - receive);
      if (t > 6 && t < 9.4) {
        box(77 + 3 * taste, 207, 5, 4, '#fff3a7');
        sparkle(62, 167 - 12 * delight, 9 * delight, gold);
        sparkle(82, 176 - 13 * delight, 6 * delight, '#ffbbd3');
      }
    };
  }

  const draw = { copper, rugs, enamel, sweets }[id]();
  const base = document.createElement('canvas');
  base.width = base.height = tileSize;
  base.getContext('2d')!.drawImage(canvas, 0, 0);
  return (time: number) => {
    ctx.drawImage(base, 0, 0);
    outside(time);
    draw(time);
    lamplight(time);
  };
}
