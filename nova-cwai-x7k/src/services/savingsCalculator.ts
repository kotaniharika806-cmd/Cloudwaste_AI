// ============================================================
// CloudWaste AI — Savings Calculator
// ============================================================

import type { Resource, ProviderSummary } from '@/types';

export function calculateProviderSummaries(resources: Resource[]): ProviderSummary[] {
  const providers = ['AWS', 'Azure', 'GCP'] as const;
  return providers.map(provider => {
    const filtered = resources.filter(r => r.provider === provider);
    return {
      provider,
      resourceCount: filtered.length,
      monthlyCost: filtered.reduce((sum, r) => sum + r.monthlyCost, 0),
      potentialSaving: filtered
        .filter(r => r.wasteScore >= 31)
        .reduce((sum, r) => sum + r.monthlySaving, 0),
      highWasteCount: filtered.filter(r => r.wasteScore >= 61).length,
    };
  });
}

export function calculateTotalSavings(resources: Resource[]): {
  totalMonthly: number;
  totalAnnual: number;
  awsSaving: number;
  azureSaving: number;
  gcpSaving: number;
} {
  const wasteful = resources.filter(r => r.wasteScore >= 31);
  return {
    totalMonthly: wasteful.reduce((sum, r) => sum + r.monthlySaving, 0),
    totalAnnual: wasteful.reduce((sum, r) => sum + r.annualSaving, 0),
    awsSaving: wasteful.filter(r => r.provider === 'AWS').reduce((sum, r) => sum + r.monthlySaving, 0),
    azureSaving: wasteful.filter(r => r.provider === 'Azure').reduce((sum, r) => sum + r.monthlySaving, 0),
    gcpSaving: wasteful.filter(r => r.provider === 'GCP').reduce((sum, r) => sum + r.monthlySaving, 0),
  };
}

export function calculateEfficiencyScore(resources: Resource[]): number {
  if (resources.length === 0) return 100;
  const totalCost = resources.reduce((sum, r) => sum + r.monthlyCost, 0);
  const wasteCost = resources.reduce((sum, r) => sum + r.monthlySaving, 0);
  return Math.round(((totalCost - wasteCost) / totalCost) * 100);
}
