import { ArrowUpRight, Award, ShieldCheck, Wind, Eye, Layers, Scale } from 'lucide-react';
import { COMPARISON_ROWS, HELMETS } from '../data/helmets';
import WindTunnelSimulator from './WindTunnelSimulator';

const SPEC_ICONS = {
  weight: Scale,
  shell: Layers,
  safety: ShieldCheck,
  ventilation: Wind,
  visor: Eye,
};

function HelmetSpecCard({ helmet, isActive, onSelect }) {
  const isAgv = helmet.id === 'agv';

  return (
    <article
      id={`spec-card-${helmet.id}`}
      className={`spec-card glass-surface ${isAgv ? 'spec-card--emerald' : 'spec-card--red'} ${
        isActive ? 'is-active' : 'is-inactive'
      }`}
      onClick={() => onSelect(helmet.id)}
      role="button"
      tabIndex={0}
      aria-pressed={isActive}
      onKeyDown={(e) => {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          onSelect(helmet.id);
        }
      }}
    >
      <div className="spec-card-header">
        <div className="spec-card-heading">
          <p className="spec-card-origin">
            <span
              className={`option-swatch ${isAgv ? 'option-swatch--emerald' : 'option-swatch--red'}`}
              aria-hidden="true"
            />
            {helmet.edition}
          </p>
          <h3 className="spec-card-title">{helmet.name}</h3>
          <p className="spec-verdict-badge">
            <Award size={13} strokeWidth={2} aria-hidden="true" />
            <span>{helmet.verdict}</span>
          </p>
          <p className="spec-card-tagline">{helmet.tagline}</p>
        </div>

        <div className="spec-card-summary">
          {helmet.summaryStats.map((stat) => (
            <div key={stat.label} className="summary-stat">
              <span className="summary-stat-value">{stat.value}</span>
              <span className="summary-stat-label">{stat.label}</span>
            </div>
          ))}
        </div>
      </div>

      <div className="spec-list">
        {helmet.specs.map((spec) => {
          const Icon = SPEC_ICONS[spec.key] || ShieldCheck;
          return (
            <div key={spec.key} className="spec-row">
              <div className="spec-row-label">
                <Icon size={15} strokeWidth={1.8} className="spec-row-icon" aria-hidden="true" />
                <span>{spec.label}</span>
              </div>
              <div className="spec-row-values">
                <span className="spec-row-main">{spec.value}</span>
                <span className="spec-row-detail">{spec.detail}</span>
              </div>
            </div>
          );
        })}
      </div>

      <div className="spec-architecture">
        <p className="spec-architecture-title">Track Architecture</p>
        <ul className="architecture-list">
          {helmet.architecture.map((item) => (
            <li key={item}>{item}</li>
          ))}
        </ul>
      </div>

      <div className="spec-card-footer">
        <span className="spec-origin-note">{helmet.origin}</span>
        <span className={`spec-state-indicator ${isActive ? 'is-selected' : ''}`}>
          {isActive ? 'Highlighted' : 'Click to highlight'}
        </span>
      </div>
    </article>
  );
}

export default function SpecsComparison({ activeHelmet, onSelectHelmet, onOpenExplore }) {
  const isAgv = activeHelmet === 'agv';

  return (
    <section id="specs" className="specs-section" aria-labelledby="specs-heading">
      <div className={`specs-ambient ${isAgv ? 'is-agv' : 'is-alpinestars'}`} aria-hidden="true" />

      <div className="specs-container">
        <header className="specs-header">
          <p className="specs-eyebrow">Head-to-Head Homologation</p>
          <h2 id="specs-heading" className="specs-title">
            Two Philosophies of Speed
          </h2>
          <p className="specs-subtitle">
            Toggle either flagship to illuminate its architecture across the studio and compare race-certified telemetry side by side.
          </p>
        </header>

        <div className="specs-grid">
          <HelmetSpecCard
            helmet={HELMETS.agv}
            isActive={isAgv}
            onSelect={onSelectHelmet}
          />
          <HelmetSpecCard
            helmet={HELMETS.alpinestars}
            isActive={!isAgv}
            onSelect={onSelectHelmet}
          />
        </div>

        {/* Live Wind-Tunnel / Speed Simulator */}
        <WindTunnelSimulator activeHelmet={activeHelmet} />

        {/* Clean horizontal comparison matrix */}
        <div className="matrix-panel glass-surface" aria-label="Specification comparison matrix">
          <div className="matrix-header">
            <span className="matrix-col-agv">AGV Pista GP RR</span>
            <span className="matrix-col-mid">Specification</span>
            <span className="matrix-col-red">Alpinestars Supertech R10</span>
          </div>

          <div className="matrix-rows">
            {COMPARISON_ROWS.map((row) => (
              <div key={row.metric} className="matrix-row">
                <div className="matrix-side matrix-side--left">
                  <span className="matrix-text">{row.agvText}</span>
                  <div className="matrix-bar-track matrix-bar-track--left" aria-hidden="true">
                    <div
                      className={`matrix-bar matrix-bar--emerald ${isAgv ? 'is-focused' : ''}`}
                      style={{ width: `${row.agvScore}%` }}
                    />
                  </div>
                </div>

                <div className="matrix-metric">{row.metric}</div>

                <div className="matrix-side matrix-side--right">
                  <span className="matrix-text">{row.alpinestarsText}</span>
                  <div className="matrix-bar-track matrix-bar-track--right" aria-hidden="true">
                    <div
                      className={`matrix-bar matrix-bar--red ${!isAgv ? 'is-focused' : ''}`}
                      style={{ width: `${row.alpinestarsScore}%` }}
                    />
                  </div>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Quick Explore Official Stores CTA */}
        <div className="specs-explore-bar">
          <p className="specs-explore-copy">Ready to inspect sizing, editions, and authorized racing stock?</p>
          <button
            type="button"
            id="specs-explore-btn"
            className={`specs-explore-btn ${isAgv ? 'accent-emerald' : 'accent-red'}`}
            aria-haspopup="dialog"
            onClick={onOpenExplore}
          >
            <span>Explore Official Stores</span>
            <ArrowUpRight size={15} strokeWidth={2.2} aria-hidden="true" />
          </button>
        </div>
      </div>
    </section>
  );
}
