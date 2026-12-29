import { useEffect, useState } from 'react';
import { Menu, Pause, Play, Sparkles, X } from 'lucide-react';
import { Link } from 'react-router-dom';
import ThemeToggle from './ThemeToggle';

interface NavigationProps {
  activeTab: string;
  paused: boolean;
  onToggleMotion: () => void;
}

const Navigation = ({ activeTab, paused, onToggleMotion }: NavigationProps) => {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);
  const [scrolled, setScrolled] = useState(window.scrollY > 16);
  const home = activeTab === 'home';
  const MotionIcon = paused ? Play : Pause;
  const motionLabel = paused ? 'Play square animation' : 'Pause square animation';

  useEffect(() => {
    if (!home) return;
    const update = () => setScrolled(window.scrollY > 16);
    update();
    window.addEventListener('scroll', update, { passive: true });
    return () => window.removeEventListener('scroll', update);
  }, [home]);

  const newPostBadge = (
    <span className="new-post-badge" aria-label="New blog post">
      <Sparkles className="new-post-sparkle" size={11} strokeWidth={2.25} aria-hidden="true" />
      <span>New post</span>
    </span>
  );

  const tabs = [
    { id: 'blog', label: 'Blog', path: '/blog/' },
    { id: 'publications', label: 'Publications', path: '/publications/' },
    { id: 'presentations', label: 'Presentations', path: '/presentations/' }
  ];

  return (
    <nav
      className={`site-navigation border-b border-border sticky top-0 z-50${home && !scrolled && !mobileMenuOpen ? ' nav-sky' : ''}`}
      style={{ fontFamily: "'Times New Roman', Times, serif" }}
      aria-label="Primary navigation"
    >
      <div className="site-container">
        <div className="grid h-[72px] grid-cols-[1fr_auto_1fr] items-center">
          <Link
            to="/"
            className={`nav-home inline-flex h-12 w-12 items-center justify-center ${home ? 'active' : ''}`}
            aria-label="Home"
            title="Home"
            aria-current={home ? 'page' : undefined}
            onClick={() => setMobileMenuOpen(false)}
          >
            <img src="/home-cottage.svg" alt="" width={48} height={48} />
          </Link>
          <div className="hidden md:flex items-center gap-1">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                to={tab.path}
                className={`nav-tab inline-flex items-center gap-2 ${activeTab === tab.id ? 'active' : ''}`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                {tab.label}
                {tab.id === 'blog' && newPostBadge}
              </Link>
            ))}
          </div>
          <div className="col-start-3 flex items-center justify-self-end gap-1">
            {home && (
              <button type="button" className="motion-toggle" title={motionLabel} aria-label={motionLabel} onClick={onToggleMotion}>
                <MotionIcon size={17} fill="currentColor" aria-hidden="true" />
              </button>
            )}
            <ThemeToggle />
            <button
              onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
              className="md:hidden p-2 hover:bg-muted rounded-lg transition-colors"
              aria-label={mobileMenuOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileMenuOpen}
              aria-controls="mobile-navigation"
            >
              {mobileMenuOpen ? <X size={24} /> : <Menu size={24} />}
            </button>
          </div>
        </div>

        {/* Mobile Menu */}
        {mobileMenuOpen && (
          <div id="mobile-navigation" className="md:hidden border-t border-border py-4 space-y-2">
            {tabs.map((tab) => (
              <Link
                key={tab.id}
                to={tab.path}
                onClick={() => setMobileMenuOpen(false)}
                className={`block w-full text-left px-4 py-3 text-lg rounded-lg transition-colors ${
                  activeTab === tab.id
                    ? 'bg-primary text-primary-foreground font-medium'
                    : 'text-foreground hover:bg-muted'
                }`}
                aria-current={activeTab === tab.id ? 'page' : undefined}
              >
                <span className="flex items-center gap-2">
                  {tab.label}
                  {tab.id === 'blog' && newPostBadge}
                </span>
              </Link>
            ))}
          </div>
        )}
      </div>
    </nav>
  );
};

export default Navigation;
