import { useEffect, useRef, useState } from 'react';
import { ArrowDown, MapPin } from 'lucide-react';
import { useTheme } from 'next-themes';
import day from '@/assets/home/isfahan.webp';
import dayMobile from '@/assets/home/isfahan-mobile.webp';
import night from '@/assets/home/isfahan-night.webp';
import nightMobile from '@/assets/home/isfahan-mobile-night.webp';
import picnic from '@/assets/home/isfahan-picnic.webp';
import { drawBank, squareRenderer } from '@/lib/isfahan';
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
  const elapsed = useRef(0);

  useEffect(() => {
    const update = () => setCompact(compactScreen.matches);
    compactScreen.addEventListener('change', update);
    return () => compactScreen.removeEventListener('change', update);
  }, []);

  useEffect(() => {
    const ctx = bank.current?.getContext('2d');
    if (ctx) drawBank(ctx, dark);
  }, [width, dark]);

  useEffect(() => {
    if (!ready) return;
    const canvas = layer.current!;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    const draw = squareRenderer(ctx, dark, compact);
    draw(elapsed.current, paused);
    if (paused) return;

    // Keep scene time independent of both display refresh and time spent offscreen.
    let visible = false;
    let timer: number;
    let last: number;
    const frame = () => {
      const now = performance.now();
      elapsed.current += Math.min(now - last, 120) / 1000;
      last = now;
      draw(elapsed.current);
      timer = window.setTimeout(frame, 1000 / 16);
    };
    const sync = () => {
      clearTimeout(timer);
      if (visible && !document.hidden) {
        last = performance.now();
        frame();
      }
    };
    const observer = new IntersectionObserver(([entry]) => {
      visible = entry.isIntersecting;
      sync();
    });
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
          src={compact ? (dark ? nightMobile : dayMobile) : (dark ? night : day)}
          onLoad={() => setReady(true)}
          width={compact ? 720 : 1728}
          height={compact ? 405 : 576}
          alt={`Pixel art of the square ${dark ? 'by moonlight' : 'in the morning sun'}. Children fly kites and two horse-drawn carriages pass Ali Qapu Palace. A ginger cat chases ${dark ? 'glowing fireflies' : 'colorful butterflies'} among the flowers, splashes into the pool after a fish, and returns to a Persian rug.`}
        />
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
