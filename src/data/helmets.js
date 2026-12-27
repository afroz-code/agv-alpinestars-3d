export const FRAME_COUNT = 96;

export const getFramePath = (index) => {
  const padded = String(index).padStart(3, '0');
  return `${import.meta.env.BASE_URL}frames/ezgif-frame-${padded}.jpg`;
};

export const HELMETS = {
  agv: {
    id: 'agv',
    brand: 'AGV',
    name: 'AGV Pista GP RR',
    shortName: 'AGV Pista GP RR',
    edition: 'Emerald Carbon / Gold Iridium',
    accent: '#10B981',
    accentSecondary: '#E5C068',
    tagline: 'Pure 3K Extreme Carbon sculpted in the wind tunnel to exceed MotoGP FIM homologation.',
    verdict: 'Best For: Track Purists & Pure Carbon Lightness',
    origin: 'Designed in Vicenza, Italy',
    summaryStats: [
      { label: 'Weight', value: '1,450 g' },
      { label: 'Shell Sizes', value: '4 Carbon' },
      { label: 'FOV', value: '190° H' },
    ],
    specs: [
      {
        key: 'weight',
        label: 'Weight',
        value: '1,450 g',
        detail: 'First shell size (±50 g)',
        barPercent: 94,
      },
      {
        key: 'shell',
        label: 'Shell Material',
        value: '100% Extreme Carbon',
        detail: '3K weave monocoque · 4 shell sizes',
        barPercent: 98,
      },
      {
        key: 'safety',
        label: 'Safety Rating',
        value: 'FIM / ECE 22.06',
        detail: 'FRHPhe-01 homologated · Extreme Safety protocol',
        barPercent: 96,
      },
      {
        key: 'ventilation',
        label: 'Ventilation Channels',
        value: '7 Metallic Ports',
        detail: '5 front intakes · 2 rear extractors (IVS)',
        barPercent: 86,
      },
      {
        key: 'visor',
        label: 'Visor Thickness',
        value: 'Up to 5 mm',
        detail: 'Optical Class-1 Ultravision · 190° H / 85° V FOV',
        barPercent: 100,
      },
    ],
    architecture: [
      '5-density EPS liner developed in 4 sizes',
      'Detachable rear PRO Spoiler with break-away mount',
      '360° Adaptive Fit interior with hydration system ready',
      'Titanium Double-D retention & Extra Quick Release visor',
    ],
  },
  alpinestars: {
    id: 'alpinestars',
    brand: 'Alpinestars',
    name: 'Alpinestars Supertech R10',
    shortName: 'Supertech R10',
    edition: 'Racing Red / Dark Smoke',
    accent: '#EF4444',
    accentSecondary: '#F87171',
    tagline: 'A decade of CFD and track development delivering multi-composite energy management and 11-port cooling.',
    verdict: 'Best For: Aero Stability & Street/Track Comfort',
    origin: 'Engineered in Asolo, Italy',
    summaryStats: [
      { label: 'Weight', value: '1,540 g' },
      { label: 'Vents', value: '11 Ports' },
      { label: 'FOV', value: '220° H' },
    ],
    specs: [
      {
        key: 'weight',
        label: 'Weight',
        value: '1,540 g',
        detail: 'Size M (approx.)',
        barPercent: 86,
      },
      {
        key: 'shell',
        label: 'Shell Material',
        value: 'Multi-Composite Carbon',
        detail: '3K + UD Carbon, Aramid & Fiberglass · 4 sizes',
        barPercent: 93,
      },
      {
        key: 'safety',
        label: 'Safety Rating',
        value: 'FIM / ECE 22.06 / DOT',
        detail: 'Exceeds ECE 22.06 by 37% linear & 65% rotational',
        barPercent: 99,
      },
      {
        key: 'ventilation',
        label: 'Ventilation Channels',
        value: '11 Aero Ports',
        detail: '7 intakes (3 chin · 4 top) · 4 exhaust outlets',
        barPercent: 97,
      },
      {
        key: 'visor',
        label: 'Visor Thickness',
        value: '3 mm Class-1',
        detail: 'Anti-fog & anti-scratch coated · 220° H / 57° V FOV',
        barPercent: 84,
      },
    ],
    architecture: [
      '8-piece multi-density EPS (6 specific densities)',
      'Low-friction inner coating reducing rotational strain',
      'A-Head height & angle adjustable crown carrier',
      'Interchangeable Road & Race spoilers with release mount',
    ],
  },
};

export const CALLOUT_STAGES = [
  {
    id: 'hero',
    range: [0.0, 0.2],
    scrollTarget: 0.0,
    label: '01 · Overview',
    title: 'Engineered for 300+ KM/H',
    subtitle:
      'Dual MotoGP-homologated icons dissected frame by frame. Compare pure carbon aerodynamics, Optical Class-1 shielding, and track-grade impact architecture.',
  },
  {
    id: 'shell',
    range: [0.25, 0.48],
    scrollTarget: 0.365,
    label: '02 · Aerodynamics',
    title: 'Full Carbon Aero Shell',
    subtitle: 'Wind-tunnel sculpted profiles for minimal drag & lift',
    helmetNote: {
      agv: '100% 3K Extreme Carbon weave engineered across 4 dedicated shell sizes to eliminate excess bulk and stabilize yaw above 300 km/h.',
      alpinestars: 'Multi-layer 3K + unidirectional carbon, aramid, and fiberglass composite bonded for controlled deflection and penetration resistance.',
    },
  },
  {
    id: 'visor',
    range: [0.52, 0.74],
    scrollTarget: 0.63,
    label: '03 · Optics',
    title: 'Optical Class-1 Visor & Quick-Release Pivot',
    subtitle: 'Zero distortion, 190° horizontal FOV',
    helmetNote: {
      agv: 'Up to 5 mm thick Race 3 Ultravision shield with 190° horizontal and 85° vertical track visibility on compact metallic quick-release pivots.',
      alpinestars: '3 mm coated Optical Class-1 visor featuring a central metal lock lever, Pinlock 120XLT readiness, and tool-less base plates.',
    },
  },
  {
    id: 'liner',
    range: [0.78, 0.96],
    scrollTarget: 0.87,
    label: '04 · Impact System',
    title: 'Multi-Density EPS Liner & Pro Spoiler',
    subtitle: 'Track-grade impact absorption & stability',
    helmetNote: {
      agv: '5-density EPS geometry paired with a detachable PRO Spoiler and 360° Adaptive Fit cheek architecture for relentless high-speed composure.',
      alpinestars: '8-piece, 6-density EPS core with a mirror-smooth low-friction liner and patented break-away spoiler mounts for oblique impact safety.',
    },
  },
];

export const COMPARISON_ROWS = [
  {
    metric: 'Weight',
    agvText: '1,450 g (1st shell)',
    alpinestarsText: '1,540 g (size M)',
    agvScore: 94,
    alpinestarsScore: 86,
  },
  {
    metric: 'Shell Layup',
    agvText: '100% 3K Extreme Carbon',
    alpinestarsText: 'Carbon / Aramid / Fiberglass',
    agvScore: 98,
    alpinestarsScore: 93,
  },
  {
    metric: 'Ventilation',
    agvText: '7 Metal Ports (5 in / 2 out)',
    alpinestarsText: '11 Ports (7 in / 4 out)',
    agvScore: 86,
    alpinestarsScore: 97,
  },
  {
    metric: 'Visor Thickness',
    agvText: 'Up to 5 mm Class-1',
    alpinestarsText: '3 mm Coated Class-1',
    agvScore: 100,
    alpinestarsScore: 84,
  },
  {
    metric: 'Homologation',
    agvText: 'FIM FRHPhe-01 · ECE 22.06',
    alpinestarsText: 'FIM · ECE 22.06 · DOT',
    agvScore: 96,
    alpinestarsScore: 99,
  },
];

export const EXPLODED_HOTSPOTS = [
  {
    id: 'visor',
    title: 'Optical Class-1 Visor',
    description: '5mm thick, zero distortion, 190° horizontal FOV, anti-fog ready',
    x: 42,
    y: 54,
    tooltipAlign: 'right',
    accent: 'emerald',
  },
  {
    id: 'spoiler',
    title: 'Aero Rear Spoiler',
    description: 'Wind-tunnel sculpted pro spoiler for high-speed lift reduction',
    x: 92.5,
    y: 32,
    tooltipAlign: 'left',
    accent: 'red',
  },
  {
    id: 'eps',
    title: 'Multi-Density EPS Liner',
    description: '5-density track-grade impact absorption foam',
    x: 15,
    y: 42,
    tooltipAlign: 'right',
    accent: 'emerald',
  },
  {
    id: 'shell',
    title: 'Carbon Outer Shell',
    description: 'Ultra-light FIM-homologated 100% carbon fiber weave',
    x: 29,
    y: 31,
    tooltipAlign: 'top',
    accent: 'emerald',
  },
];

/**
 * Computes CFD-inspired illustrative telemetry for both helmets from 100 to 340 km/h.
 */
export function computeAeroTelemetry(speedKmh) {
  const v = Math.min(340, Math.max(100, speedKmh));
  const t = (v - 100) / 240; // 0.0 -> 1.0
  const vRatio = v / 340;

  return {
    agv: {
      // Compact carbon profile tuned for race-tuck lightness at top speed
      stability: Math.max(82, Math.min(99.2, 98.4 - Math.pow(t, 1.45) * 9.6)),
      // Quadratic aero load curve (F ~ v^2)
      downforceKg: 0.42 + Math.pow(vRatio, 2) * 4.28,
      // Race-spec shell & metallic vents yield slightly louder cabin acoustics
      noiseDb: 87.5 + Math.pow(t, 0.88) * 18.7,
    },
    alpinestars: {
      // Lateral winglets & R10 rear spoiler boost high-speed crosswind stability
      stability: Math.max(84, Math.min(99.6, 98.8 - Math.pow(t, 1.55) * 7.4)),
      downforceKg: 0.48 + Math.pow(vRatio, 2) * 4.72,
      // Deeper acoustic sealing lowers perceived wind noise slightly
      noiseDb: 85.4 + Math.pow(t, 0.9) * 18.1,
    },
  };
}