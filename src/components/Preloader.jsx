import { FRAME_COUNT } from '../data/helmets';

export default function Preloader({ progress, loadedCount, isReady }) {
  return (
    <div
      className={`preloader ${isReady ? 'is-hidden' : ''}`}
      role="status"
      aria-live="polite"
      aria-label={`Loading helmet showcase ${progress}%`}
    >
      <div className="preloader-ambient" aria-hidden="true" />

      <div className="preloader-inner">
        <div className="preloader-brand">
          <span className="brand-mark" aria-hidden="true">
            <span className="brand-dot brand-dot--emerald" />
            <span className="brand-dot brand-dot--red" />
          </span>
          <span className="preloader-wordmark" aria-label="AGV × ALPINESTARS">
            <span className="wordmark-agv">AGV</span>
            <span className="wordmark-sep" aria-hidden="true">×</span>
            <span className="wordmark-alpinestars">ALPINESTARS</span>
          </span>
        </div>

        <p className="preloader-subtitle">
          Preparing 3D Dual Helmet Disassembly
        </p>

        <div className="preloader-track" aria-hidden="true">
          <div
            className="preloader-fill"
            style={{ width: `${Math.min(100, Math.max(0, progress))}%` }}
          />
        </div>

        <div className="preloader-meta">
          <span className="preloader-frames">
            {String(loadedCount).padStart(2, '0')} / {FRAME_COUNT} FRAMES
          </span>
          <span className="preloader-percent">{progress}%</span>
        </div>
      </div>
    </div>
  );
}
