import { useMemo, useState } from 'react';
import { Gauge, Wind, Volume2, ArrowDownRight } from 'lucide-react';
import { computeAeroTelemetry } from '../data/helmets';

const SPEED_PRESETS = [
  { label: 'Street', speed: 120 },
  { label: 'Track', speed: 220 },
  { label: 'MotoGP', speed: 300 },
  { label: 'V-Max', speed: 340 },
];

export default function WindTunnelSimulator({ activeHelmet }) {
  const [speed, setSpeed] = useState(240);
  const isAgv = activeHelmet === 'agv';

  const telemetry = useMemo(() => computeAeroTelemetry(speed), [speed]);
  const fillPercent = ((speed - 100) / (340 - 100)) * 100;

  const regimeLabel =
    speed >= 300
      ? 'MotoGP Straight-Line'
      : speed >= 220
        ? 'Fast Track Sector'
        : speed >= 150
          ? 'Spirited Circuit'
          : 'Street Cruise';

  // Airflow streak duration scales inversely with speed for subtle living feedback
  const streamDuration = (1.65 - (fillPercent / 100) * 1.15).toFixed(2);

  return (
    <section
      id="wind-tunnel"
      className={`simulator-panel glass-surface ${isAgv ? 'is-agv' : 'is-alpinestars'}`}
      aria-labelledby="simulator-heading"
    >
      {/* Ultra-subtle animated airflow streaks */}
      <div
        className="simulator-airflow"
        style={{ '--stream-duration': `${streamDuration}s` }}
        aria-hidden="true"
      >
        <span className="airflow-line airflow-line--1" />
        <span className="airflow-line airflow-line--2" />
        <span className="airflow-line airflow-line--3" />
      </div>

      <div className="simulator-top">
        <div className="simulator-intro">
          <p className="simulator-eyebrow">
            <Gauge size={13} strokeWidth={2} aria-hidden="true" />
            <span>Live Wind-Tunnel Simulator</span>
          </p>
          <h3 id="simulator-heading" className="simulator-title">
            High-Speed Aero Telemetry
          </h3>
        </div>

        <div className="simulator-speed-readout" aria-live="polite">
          <span className="simulator-speed-value">{speed}</span>
          <div className="simulator-speed-meta">
            <span className="simulator-speed-unit">KM/H</span>
            <span className="simulator-regime">{regimeLabel}</span>
          </div>
        </div>
      </div>

      <div className="simulator-control">
        <div className="simulator-slider-header">
          <label htmlFor="speed-simulator-slider" className="simulator-slider-label">
            Test Speed: 100 → 340 KM/H
          </label>
          <div className="simulator-presets" role="group" aria-label="Speed presets">
            {SPEED_PRESETS.map((preset) => (
              <button
                key={preset.label}
                type="button"
                id={`speed-preset-${preset.speed}`}
                className={`speed-preset-btn ${speed === preset.speed ? 'is-active' : ''}`}
                onClick={() => setSpeed(preset.speed)}
              >
                {preset.speed} {preset.label}
              </button>
            ))}
          </div>
        </div>

        <div className="simulator-range-wrap">
          <input
            id="speed-simulator-slider"
            type="range"
            min={100}
            max={340}
            step={1}
            value={speed}
            onChange={(e) => setSpeed(Number(e.target.value))}
            className="simulator-range"
            style={{ '--range-fill': `${fillPercent.toFixed(2)}%` }}
            aria-valuetext={`${speed} kilometers per hour`}
          />
          <div className="simulator-ticks" aria-hidden="true">
            <span>100</span>
            <span>160</span>
            <span>220</span>
            <span>280</span>
            <span>340</span>
          </div>
        </div>
      </div>

      <div className="simulator-metrics">
        {/* Aerodynamic Stability Index */}
        <div className="sim-metric-card">
          <div className="sim-metric-head">
            <span className="sim-metric-name">
              <Wind size={14} strokeWidth={1.9} aria-hidden="true" />
              Aerodynamic Stability Index
            </span>
            <span className="sim-metric-note">Higher is steadier</span>
          </div>

          <div className="sim-bar-group">
            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--emerald">AGV GP RR</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--emerald"
                  style={{ width: `${telemetry.agv.stability}%` }}
                />
              </div>
              <span className="sim-val">{telemetry.agv.stability.toFixed(1)}%</span>
            </div>

            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--red">R10</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--red"
                  style={{ width: `${telemetry.alpinestars.stability}%` }}
                />
              </div>
              <span className="sim-val">{telemetry.alpinestars.stability.toFixed(1)}%</span>
            </div>
          </div>
        </div>

        {/* Estimated Downforce */}
        <div className="sim-metric-card">
          <div className="sim-metric-head">
            <span className="sim-metric-name">
              <ArrowDownRight size={14} strokeWidth={1.9} aria-hidden="true" />
              Estimated Downforce
            </span>
            <span className="sim-metric-note">Aero load (kg)</span>
          </div>

          <div className="sim-bar-group">
            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--emerald">AGV GP RR</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--emerald"
                  style={{ width: `${Math.min(100, (telemetry.agv.downforceKg / 5.6) * 100)}%` }}
                />
              </div>
              <span className="sim-val">{telemetry.agv.downforceKg.toFixed(2)} kg</span>
            </div>

            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--red">R10</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--red"
                  style={{
                    width: `${Math.min(100, (telemetry.alpinestars.downforceKg / 5.6) * 100)}%`,
                  }}
                />
              </div>
              <span className="sim-val">{telemetry.alpinestars.downforceKg.toFixed(2)} kg</span>
            </div>
          </div>
        </div>

        {/* Wind Noise Level */}
        <div className="sim-metric-card">
          <div className="sim-metric-head">
            <span className="sim-metric-name">
              <Volume2 size={14} strokeWidth={1.9} aria-hidden="true" />
              Wind Noise Level
            </span>
            <span className="sim-metric-note">Simulated cabin (dB)</span>
          </div>

          <div className="sim-bar-group">
            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--emerald">AGV GP RR</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--emerald"
                  style={{
                    width: `${Math.min(100, Math.max(8, ((telemetry.agv.noiseDb - 78) / 32) * 100))}%`,
                  }}
                />
              </div>
              <span className="sim-val">{telemetry.agv.noiseDb.toFixed(1)} dB</span>
            </div>

            <div className="sim-bar-row">
              <span className="sim-brand sim-brand--red">R10</span>
              <div className="sim-track" aria-hidden="true">
                <div
                  className="sim-fill sim-fill--red"
                  style={{
                    width: `${Math.min(
                      100,
                      Math.max(8, ((telemetry.alpinestars.noiseDb - 78) / 32) * 100)
                    )}%`,
                  }}
                />
              </div>
              <span className="sim-val">{telemetry.alpinestars.noiseDb.toFixed(1)} dB</span>
            </div>
          </div>
        </div>
      </div>

      <p className="simulator-disclaimer">
        Illustrative CFD-inspired telemetry curve modeled for side-by-side comparison across 100–340 km/h.
      </p>
    </section>
  );
}
