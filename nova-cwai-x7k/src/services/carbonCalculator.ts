// ============================================================
// CloudWaste AI — Carbon Calculator
// All values are ESTIMATED/SIMULATED for demo purposes
// ============================================================

import { ENERGY_PER_COST_UNIT, CARBON_PER_KWH } from '@/utils/constants';

/**
 * Estimate monthly energy usage based on monthly cost.
 * Uses industry-approximate ratio of kWh per currency unit.
 * NOTE: This is a simulation estimate — not real measurements.
 */
export function estimateEnergyUsage(monthlyCost: number): number {
  return Math.round(monthlyCost * ENERGY_PER_COST_UNIT * 10) / 10;
}

/**
 * Estimate monthly carbon impact (kg CO2e) from energy usage.
 * NOTE: This is a simulation estimate — not real measurements.
 */
export function estimateCarbonImpact(energyKwh: number): number {
  return Math.round(energyKwh * CARBON_PER_KWH * 10) / 10;
}

/**
 * Calculate carbon reduction from cost savings
 */
export function calculateCarbonReduction(monthlySaving: number): number {
  const savedEnergy = estimateEnergyUsage(monthlySaving);
  return estimateCarbonImpact(savedEnergy);
}

/**
 * Calculate total carbon stats across all resources
 */
export function calculateTotalCarbon(resources: { monthlyCost: number; monthlySaving: number }[]): {
  totalEnergy: number;
  totalCarbon: number;
  totalReduction: number;
} {
  const totalEnergy = resources.reduce((sum, r) => sum + estimateEnergyUsage(r.monthlyCost), 0);
  const totalCarbon = estimateCarbonImpact(totalEnergy);
  const savedEnergy = resources.reduce((sum, r) => sum + estimateEnergyUsage(r.monthlySaving), 0);
  const totalReduction = estimateCarbonImpact(savedEnergy);
  return { totalEnergy, totalCarbon, totalReduction };
}
