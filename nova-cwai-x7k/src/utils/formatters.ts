// ============================================================
// CloudWaste AI — Formatters & Utilities
// ============================================================

/**
 * Format number as Indian Rupee currency
 */
export function formatINR(amount: number): string {
  if (amount >= 100000) {
    return `₹${(amount / 100000).toFixed(1)}L`;
  }
  if (amount >= 1000) {
    return `₹${amount.toLocaleString('en-IN')}`;
  }
  return `₹${amount}`;
}

/**
 * Format as full INR with comma notation
 */
export function formatINRFull(amount: number): string {
  return `₹${amount.toLocaleString('en-IN')}`;
}

/**
 * Format percentage
 */
export function formatPercent(value: number, decimals = 0): string {
  return `${value.toFixed(decimals)}%`;
}

/**
 * Format running hours per week
 */
export function formatRunningHours(hours: number): string {
  if (hours >= 168) return '24/7';
  const pct = Math.round((hours / 168) * 100);
  return `${hours}h/wk (${pct}%)`;
}

/**
 * Format date to display string
 */
export function formatDate(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleDateString('en-IN', {
    month: 'short',
    day: 'numeric',
    year: 'numeric',
  });
}

/**
 * Format time to HH:MM
 */
export function formatTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleTimeString('en-IN', {
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Format datetime
 */
export function formatDateTime(isoString: string): string {
  const d = new Date(isoString);
  return d.toLocaleString('en-IN', {
    month: 'short',
    day: 'numeric',
    hour: '2-digit',
    minute: '2-digit',
    hour12: false,
  });
}

/**
 * Format carbon in kg CO2e
 */
export function formatCarbon(kg: number): string {
  if (kg >= 1000) return `${(kg / 1000).toFixed(1)} tCO₂e`;
  return `${kg.toFixed(1)} kg CO₂e`;
}

/**
 * Format energy kWh
 */
export function formatEnergy(kwh: number): string {
  return `${kwh.toFixed(0)} kWh`;
}

/**
 * Clamp number between min and max
 */
export function clamp(val: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, val));
}

/**
 * Get color class for waste score
 */
export function getWasteScoreColor(score: number): string {
  if (score >= 81) return 'text-red-600';
  if (score >= 61) return 'text-orange-500';
  if (score >= 31) return 'text-yellow-500';
  return 'text-green-500';
}

/**
 * Get background color for waste score
 */
export function getWasteScoreBg(score: number): string {
  if (score >= 81) return 'bg-red-50 border-red-200';
  if (score >= 61) return 'bg-orange-50 border-orange-200';
  if (score >= 31) return 'bg-yellow-50 border-yellow-200';
  return 'bg-green-50 border-green-200';
}

/**
 * Get status colors
 */
export function getStatusColors(status: string): { bg: string; text: string; border: string } {
  switch (status) {
    case 'Critical Waste':
      return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
    case 'High Waste':
      return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' };
    case 'Underutilized':
      return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' };
    case 'Efficient':
      return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' };
    case 'Predicted Waste':
      return { bg: 'bg-purple-100', text: 'text-purple-700', border: 'border-purple-300' };
    case 'At Risk':
      return { bg: 'bg-orange-100', text: 'text-orange-700', border: 'border-orange-300' };
    case 'Normal':
      return { bg: 'bg-blue-100', text: 'text-blue-700', border: 'border-blue-300' };
    case 'Pending':
      return { bg: 'bg-yellow-100', text: 'text-yellow-700', border: 'border-yellow-300' };
    case 'Approved':
      return { bg: 'bg-green-100', text: 'text-green-700', border: 'border-green-300' };
    case 'Rejected':
      return { bg: 'bg-red-100', text: 'text-red-700', border: 'border-red-300' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-700', border: 'border-gray-300' };
  }
}

/**
 * Get provider badge colors
 */
export function getProviderColors(provider: string): { bg: string; text: string } {
  switch (provider) {
    case 'AWS':
      return { bg: 'bg-orange-100', text: 'text-orange-700' };
    case 'Azure':
      return { bg: 'bg-blue-100', text: 'text-blue-700' };
    case 'GCP':
      return { bg: 'bg-green-100', text: 'text-green-700' };
    default:
      return { bg: 'bg-gray-100', text: 'text-gray-700' };
  }
}

/**
 * Get 3D node color for waste status
 */
export function getNodeColor(status: string): string {
  switch (status) {
    case 'Critical Waste': return '#ef4444';
    case 'High Waste': return '#f97316';
    case 'Underutilized': return '#eab308';
    case 'Efficient': return '#22c55e';
    default: return '#6b7280';
  }
}

/**
 * Performance impact color
 */
export function getImpactColor(impact: string): string {
  switch (impact) {
    case 'Low': return 'text-green-600';
    case 'Medium': return 'text-yellow-600';
    case 'High': return 'text-red-600';
    default: return 'text-gray-600';
  }
}
