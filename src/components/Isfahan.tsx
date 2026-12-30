import { useEffect, useRef, useState, type MouseEvent } from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import { useTheme } from 'next-themes';
import day from '@/assets/home/isfahan.webp';
import dayMobile from '@/assets/home/isfahan-mobile.webp';
import night from '@/assets/home/isfahan-night.webp';
import nightMobile from '@/assets/home/isfahan-mobile-night.webp';
import picnic from '@/assets/home/isfahan-picnic.webp';
import { drawBank, squareRenderer, type SquareTap } from '@/lib/isfahan';
import { drawArcade } from '@/lib/isfahanBazaar';
import { grassTop, rugCenter, rugWidth, sceneHeight } from '@/lib/isfahanGarden';

const compactScreen = window.matchMedia('(max-width: 599px)');

export default function Isfahan({ paused, onSkip }: { paused: boolean; onSkip: () => void }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [compact, setCompact] = useState(compactScreen.matches);
  const width = compact ? 512 : 864;
  const [ready, setReady] = useState(false);
  const layer = useRef<HTMLCanvasElement>(null);
  const bank = useRef<HTMLCanvasElement>(null);
  const arcade = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const taps = useRef<SquareTap[]>([]);
  const skyline = compact ? (dark ? nightMobile : dayMobile) : (dark ? night : day);

  function tapWater(event: MouseEvent<HTMLButtonElement>) {
    const bounds = layer.current!.getBoundingClientRect();
    const at = elapsed.current;
    const x = event.detail ? width * (event.clientX - bounds.left) / bounds.width : width / 2;
    const y = event.detail ? sceneHeight * (event.clientY - bounds.top) / bounds.height : 252;
    // Keep a burst of taps bounded. The existing scene clock drives all the effects.
    taps.current = taps.current.filter(item => at - item.at < 2.1).slice(-2);
    taps.current.push({ x, y: Math.min(263, Math.max(239, y)), at });
  }

  useEffect(() => {
    const update = () => setCompact(compactScreen.matches);
    compactScreen.addEventListener('change', update);
    return () => compactScreen.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const grass = bank.current?.getContext('2d');
    const stalls = arcade.current?.getContext('2d');
    if (grass) drawBank(grass, dark);
    if (stalls) drawArcade(stalls, dark, compact);
  }, [compact, dark]);

  useEffect(() => {
    if (!ready) return;
    const canvas = layer.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const draw = squareRenderer(ctx, dark, compact);
    taps.current = [];
    draw(elapsed.current, paused);
    if (paused) return;

    // Keep scene time independent of both display refresh and time spent offscreen.
    let visible = false;
    let timer: number;
    let last: number;
    const frame = () => {
      const now = performance.now();
      const delta = Math.min(now - last, 120) / 1000;
      elapsed.current += delta;
      last = now;
      draw(elapsed.current, false, taps.current);
      timer = window.setTimeout(frame, 1000 / 16);
    };
    const sync = () => {
      clearTimeout(timer);
      if (visible && !document.hidden) {
        last = performance.now();
        frame();
      }
    };
    // The sticky navigation still covers the last few rows after "Skip to profile".
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    }, { rootMargin: '-73px 0px 0px 0px' });
    observer.observe(canvas);
    document.addEventListener('visibilitychange', sync);
    return () => {
      observer.disconnect();
      document.removeEventListener('visibilitychange', sync);
      clearTimeout(timer);
    };
  }, [compact, dark, paused, ready]);

  return (
    <figure className="home-sky">
      <div className="home-panorama">
        <img
          className="square-skyline"
          src={skyline}
          onLoad={() => setReady(true)}
          width={compact ? 720 : 1728}
          height={compact ? 405 : 576}
          alt={`Pixel art of the square ${dark ? 'by moonlight' : 'in the morning sun'}. Copper pots, carpets, blue Minakari plates and fruit line the bazaar. Children fly kites and two horse-drawn carriages pass Ali Qapu Palace. A ginger cat chases ${dark ? 'glowing fireflies' : 'colorful butterflies'} among the flowers, splashes into the pool after a fish, and returns to a Persian rug.`}
        />
        <canvas className="square-arcade" aria-hidden="true" ref={arcade} width={compact ? 1080 : 1728} height={28} />
        <canvas className="square-bank" aria-hidden="true" ref={bank} width={width} height={sceneHeight - grassTop} />
        <img
          className="square-picnic"
          src={picnic}
          alt=""
          width={384}
          height={128}
          style={{
            left: `${100 * (rugCenter(width) - rugWidth / 2) / width}%`,
            top: `${100 * 255 / sceneHeight}%`,
            width: `${100 * rugWidth / width}%`,
          }}
        />
        <canvas className="square-action" aria-hidden="true" ref={layer} width={width} height={sceneHeight} />
        {ready && !paused && (
          <button type="button" className="water-tap" aria-label="Make a goldfish jump" onClick={tapWater} />
        )}
      </div>
      <figcaption className="square-location">
        <MapPin size={16} aria-hidden="true" />
        Naqsh-e Jahan Square, Isfahan, Iran
        <button
          type="button"
          className="square-skip"
          aria-label="Skip to profile"
          title="Skip to profile"
          onClick={onSkip}
        >
          <ArrowDown size={20} aria-hidden="true" />
        </button>
      </figcaption>
    </figure>
  );
}
