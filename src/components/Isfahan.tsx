import { Fragment, useEffect, useRef, useState, type MouseEvent, type MutableRefObject } from 'react';
import { ArrowDown, MapPin, X } from 'lucide-react';
import { useTheme } from 'next-themes';
import day from '@/assets/home/isfahan.webp';
import dayMobile from '@/assets/home/isfahan-mobile.webp';
import night from '@/assets/home/isfahan-night.webp';
import nightMobile from '@/assets/home/isfahan-mobile-night.webp';
import picnic from '@/assets/home/isfahan-picnic.webp';
import workshopArt from '@/assets/home/isfahan-workshops.webp';
import { drawBank, squareRenderer, type SquareTap } from '@/lib/isfahan';
import { workshops } from '@/lib/isfahanBazaar';
import { grassTop, rugCenter, rugWidth, sceneHeight } from '@/lib/isfahanGarden';

const compactScreen = window.matchMedia('(max-width: 599px)');
type StoryPlayer = ((delta: number) => void) | null;

function ShopWindows({ compact, paused, player, dark }: {
  compact: boolean; paused: boolean; player: MutableRefObject<StoryPlayer>; dark: boolean;
}) {
  const [open, setOpen] = useState<typeof workshops[number] | null>(null);
  const [heart, setHeart] = useState(false);
  const shops = useRef<HTMLDivElement>(null);
  const opener = useRef<HTMLButtonElement | null>(null);
  const stage = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = stage.current;
    if (!canvas || !open) return;
    let active = true;
    const texture = new Image();
    texture.src = workshopArt;
    // Load only the open shop. The still illustration underneath doubles as a fallback.
    Promise.all([import('@/lib/isfahanShops'), texture.decode()]).then(([{ createStory }]) => {
      if (!active) return;
      const render = createStory(canvas, texture, open, dark);
      let time = 0;
      render(time);
      player.current = delta => {
        time += delta;
        render(time);
      };
    }).catch(error => {
      if (active) console.warn('Could not animate the shop', error);
    });
    return () => {
      active = false;
      player.current = null;
    };
  }, [open, player, dark]);

  function close() {
    setOpen(null);
    opener.current?.focus({ preventScroll: true });
  }

  useEffect(() => {
    if (!open) return;
    const outside = (e: Event) => {
      if (!shops.current?.contains(e.target as Node)) setOpen(null);
    };
    const escape = (e: KeyboardEvent) => {
      if (e.key === 'Escape') close();
    };
    document.addEventListener('keydown', escape);
    document.addEventListener('pointerdown', outside);
    document.addEventListener('focusin', outside);
    return () => {
      document.removeEventListener('keydown', escape);
      document.removeEventListener('pointerdown', outside);
      document.removeEventListener('focusin', outside);
    };
  }, [open]);

  return (
    <div className="square-shops" ref={shops} data-paused={paused}>
      {workshops.map(shop => {
        const left = `${100 * (compact ? shop.mobileX / 512 : shop.x / 864)}%`;
        const visible = open === shop;
        return (
          <Fragment key={shop.id}>
            <button
              type="button"
              className="shop-awning"
              style={{ left }}
              aria-label={shop.name}
              aria-expanded={visible}
              onFocus={() => { if (!visible) setOpen(null); }}
              onClick={e => {
                opener.current = e.currentTarget;
                setHeart(false);
                setOpen(visible ? null : shop);
              }}
            />
            {visible && (
              <div className="shop-peek" style={{ left: `clamp(var(--edge), ${left}, 100% - var(--edge))` }}>
                <div className="shop-arch">
                  <div
                    className="shop-interior"
                    style={{
                      backgroundImage: `url("${workshopArt}")`,
                      backgroundPosition: `${shop.tile[0] * 100}% ${shop.tile[1] * 100}%`,
                    }}
                  >
                    <span className="sr-only">{shop.scene}</span>
                    <canvas className="shop-stage" ref={stage} width={360} height={360} aria-hidden="true" />
                    {shop.id === 'rugs' && (
                      <button
                        type="button"
                        className="shop-cat"
                        aria-label="Pet the hidden cat"
                        style={{ left: `${shop.cat[0]}%`, top: `${shop.cat[1]}%` }}
                        onClick={() => setHeart(!heart)}
                      >
                        {heart && <span aria-hidden="true" onAnimationEnd={() => setHeart(false)} />}
                      </button>
                    )}
                    <span className="shop-name">{shop.name}</span>
                  </div>
                </div>
                <button type="button" className="shop-close" aria-label="Close shop" onClick={close}>
                  <X size={18} aria-hidden="true" />
                </button>
              </div>
            )}
          </Fragment>
        );
      })}
    </div>
  );
}

export default function Isfahan({ paused, onSkip }: { paused: boolean; onSkip: () => void }) {
  const { theme } = useTheme();
  const dark = theme === 'dark';
  const [compact, setCompact] = useState(compactScreen.matches);
  const width = compact ? 512 : 864;
  const [ready, setReady] = useState(false);
  const layer = useRef<HTMLCanvasElement>(null);
  const bank = useRef<HTMLCanvasElement>(null);
  const elapsed = useRef(0);
  const taps = useRef<SquareTap[]>([]);
  const player = useRef<StoryPlayer>(null);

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
    const ctx = bank.current?.getContext('2d');
    if (ctx) drawBank(ctx, dark);
  }, [width, dark]);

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
      player.current?.(delta);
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
        {ready && !paused && (
          <button type="button" className="water-tap" aria-label="Make a goldfish jump" onClick={tapWater} />
        )}
        <ShopWindows compact={compact} paused={paused} player={player} dark={dark} />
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
