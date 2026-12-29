import { Moon, Sun } from 'lucide-react';
import { useTheme } from 'next-themes';

export default function ThemeToggle() {
  const { theme, setTheme } = useTheme();
  const night = theme === 'dark';
  const label = night ? 'Switch to day mode' : 'Switch to night mode';
  const Icon = night ? Sun : Moon;

  return (
    <button
      type="button"
      className="theme-toggle"
      title={label}
      aria-label={label}
      onClick={() => setTheme(night ? 'light' : 'dark')}
    >
      <Icon aria-hidden="true" size={21} strokeWidth={1.8} />
    </button>
  );
}
