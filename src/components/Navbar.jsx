import { ArrowUpRight, Volume2, VolumeX } from 'lucide-react';

export default function Navbar({
  activeHelmet,
  onSelectHelmet,
  onNavigate,
  onOpenExplore,
  isMuted,
  onToggleMute,
}) {
  const isAgv = activeHelmet === 'agv';

  return (
    <header className="navbar-wrapper">
      <nav className="navbar glass-surface" aria-label="Primary Navigation">
        <button
          type="button"
          id="nav-brand-btn"
          className="navbar-brand"
          onClick={() => onNavigate('showcase')}
        >
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-dot brand-dot--emerald" />
            <span className="brand-dot brand-dot--red" />
          </span>
          <span className="navbar-wordmark" aria-label="AGV × ALPINESTARS">
            <span className="wordmark-agv">AGV</span>
            <span className="wordmark-sep" aria-hidden="true">×</span>
            <span className="wordmark-alpinestars">ALPINESTARS</span>
          </span>
        </button>

        <div
          className={`helmet-toggle ${isAgv ? 'is-agv' : 'is-alpinestars'}`}
          role="group"
          aria-label="Highlight helmet model"
        >
          <span className="helmet-toggle-thumb" aria-hidden="true" />
          <button
            type="button"
            id="toggle-agv-btn"
            className={`helmet-toggle-option ${isAgv ? 'is-active' : ''}`}
            aria-pressed={isAgv}
            onClick={() => onSelectHelmet('agv')}
          >
            <span className="option-swatch option-swatch--emerald" aria-hidden="true" />
            <span className="option-label-full">AGV Pista GP RR</span>
            <span className="option-label-short">AGV GP RR</span>
          </button>
          <button
            type="button"
            id="toggle-alpinestars-btn"
            className={`helmet-toggle-option ${!isAgv ? 'is-active' : ''}`}
            aria-pressed={!isAgv}
            onClick={() => onSelectHelmet('alpinestars')}
          >
            <span className="option-swatch option-swatch--red" aria-hidden="true" />
            <span className="option-label-full">Alpinestars Supertech R10</span>
            <span className="option-label-short">Supertech R10</span>
          </button>
        </div>

        <div className="navbar-links">
          <button
            type="button"
            id="nav-showcase-link"
            className="nav-link"
            onClick={() => onNavigate('showcase')}
          >
            Showcase
          </button>
          <button
            type="button"
            id="nav-engineering-link"
            className="nav-link"
            onClick={() => onNavigate('engineering')}
          >
            Engineering
          </button>
          <button
            type="button"
            id="nav-specs-link"
            className="nav-link"
            onClick={() => onNavigate('specs')}
          >
            Specs
          </button>
          <button
            type="button"
            id="nav-sound-btn"
            className={`nav-sound-btn ${!isMuted ? 'is-unmuted' : ''}`}
            onClick={onToggleMute}
            aria-label={isMuted ? 'Unmute mechanical sound effects' : 'Mute sound effects'}
            aria-pressed={!isMuted}
            title={isMuted ? 'Unmute SFX' : 'Mute SFX'}
          >
            {isMuted ? (
              <VolumeX size={15} strokeWidth={1.9} aria-hidden="true" />
            ) : (
              <Volume2 size={15} strokeWidth={1.9} aria-hidden="true" />
            )}
          </button>
          <button
            type="button"
            id="nav-explore-btn"
            className={`nav-explore-btn ${isAgv ? 'accent-emerald' : 'accent-red'}`}
            aria-haspopup="dialog"
            onClick={onOpenExplore}
          >
            <span>Explore</span>
            <ArrowUpRight size={14} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </nav>
    </header>
  );
}
