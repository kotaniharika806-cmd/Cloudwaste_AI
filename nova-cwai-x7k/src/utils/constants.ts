// ============================================================
// CloudWaste AI — Constants
// ============================================================

export const WASTE_THRESHOLDS = {
  CRITICAL: 81,
  HIGH: 61,
  UNDERUTILIZED: 31,
  EFFICIENT: 0,
};

// kWh per dollar of cloud spend (rough industry estimate for simulation)
export const ENERGY_PER_COST_UNIT = 0.015; // kWh per ₹1

// kg CO2e per kWh (global average for data center electricity)
export const CARBON_PER_KWH = 0.4;

export const DEMO_DISCLAIMER = 'Demo only — no real cloud changes were made.';

export const PROVIDER_COLORS = {
  AWS: '#f97316',
  Azure: '#3b82f6',
  GCP: '#22c55e',
};

export const STATUS_COLORS = {
  'Critical Waste': '#ef4444',
  'High Waste': '#f97316',
  'Underutilized': '#eab308',
  'Efficient': '#22c55e',
};

export const APP_NAME = 'CloudWaste AI';
export const APP_TAGLINE = 'Explainable + Predictive Cloud Waste Optimization';
export const APP_BADGE = 'AI recommends. Humans approve.';
export const APP_HERO = 'Turn cloud waste into measurable savings.';
export const APP_DESCRIPTION =
  'Analyze multi-cloud infrastructure, understand why resources are inefficient, predict future waste, and simulate optimization before approving changes.';

export const NAV_ITEMS = [
  { label: 'Dashboard', path: '/dashboard', section: 'main' },
  { label: 'Resources', path: '/resources', section: 'main' },
  { label: 'AI Analysis', path: '/analysis', section: 'main' },
  { label: 'Predictions', path: '/predictions', section: 'main' },
  { label: 'What-If Simulator', path: '/simulator', section: 'main' },
  { label: 'Recommendations', path: '/recommendations', section: 'main' },
  { label: '3D / AR View', path: '/visualization', section: 'main' },
  { label: 'Carbon Impact', path: '/carbon', section: 'main' },
  { label: 'Approval Center', path: '/approvals', section: 'management' },
  { label: 'Activity Log', path: '/activity', section: 'management' },
  { label: 'Settings', path: '/settings', section: 'management' },
];
