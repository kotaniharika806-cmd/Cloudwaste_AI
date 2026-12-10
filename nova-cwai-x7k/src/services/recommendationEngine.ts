// ============================================================
// CloudWaste AI — Recommendation Engine
// Deterministic rule-based recommendation generation
// Future: Replace with ML/LLM-backed recommendations
// ============================================================

import type { Resource, Recommendation, ActionType, PerformanceImpact } from '@/types';

let recIdCounter = 1;

/**
 * Generate recommendations for all wasteful/underutilized resources
 */
export function generateRecommendations(resources: Resource[]): Recommendation[] {
  recIdCounter = 1;
  return resources
    .filter(r => r.wasteScore >= 31)
    .map(r => generateResourceRecommendation(r))
    .sort((a, b) => b.monthlySaving - a.monthlySaving);
}

/**
 * Generate a recommendation for a single resource
 */
function generateResourceRecommendation(resource: Resource): Recommendation {
  const id = `REC-${String(recIdCounter++).padStart(3, '0')}`;

  if (resource.type === 'Compute') {
    return generateComputeRecommendation(id, resource);
  } else if (resource.type === 'Storage') {
    return generateStorageRecommendation(id, resource);
  } else if (resource.type === 'Database') {
    return generateDatabaseRecommendation(id, resource);
  } else {
    return generateKubernetesRecommendation(id, resource);
  }
}

function generateComputeRecommendation(id: string, r: Resource): Recommendation {
  let actionType: ActionType;
  let problem: string;
  let action: string;
  let performanceImpact: PerformanceImpact;

  if (r.wasteScore >= 61) {
    // High waste: recommend resize
    actionType = 'Resize';
    problem = `CPU utilization is ${r.cpuUtilization}% and memory is ${r.memoryUtilization}%, indicating this instance is significantly oversized for its workload.`;
    action = `Resize to a smaller instance type with reduced vCPU and RAM to match actual workload requirements.`;
    performanceImpact = 'Low';
  } else {
    // Underutilized: recommend scheduled shutdown
    actionType = 'Scheduled Shutdown';
    problem = `The instance runs ${r.runningHours >= 168 ? '24/7' : `${r.runningHours}h/week`} but average utilization is below 40%.`;
    action = `Schedule automated shutdown during off-hours (e.g., 8pm–8am weekdays, weekends) to reduce running costs.`;
    performanceImpact = 'Medium';
  }

  const currentConfig = r.vcpus
    ? `${r.vcpus} vCPU, ${r.ramGB ?? 'N/A'} GB RAM`
    : 'Current configuration';
  const proposedConfig = r.vcpus
    ? `${Math.max(1, Math.floor(r.vcpus / 2))} vCPU, ${Math.max(2, Math.floor((r.ramGB ?? 16) / 2))} GB RAM`
    : 'Optimized configuration';

  return {
    id,
    resourceId: r.id,
    resourceName: r.name,
    provider: r.provider,
    type: r.type,
    actionType,
    currentConfig,
    proposedConfig,
    problem,
    action,
    currentCost: r.monthlyCost,
    optimizedCost: r.optimizedCost,
    monthlySaving: r.monthlySaving,
    annualSaving: r.annualSaving,
    performanceImpact,
    priority: r.wasteScore >= 61 ? 'High' : 'Medium',
    status: 'New',
  };
}

function generateStorageRecommendation(id: string, r: Resource): Recommendation {
  return {
    id,
    resourceId: r.id,
    resourceName: r.name,
    provider: r.provider,
    type: r.type,
    actionType: 'Storage Cleanup',
    currentConfig: r.storageGB ? `${r.storageGB} GB provisioned` : 'Current storage volume',
    proposedConfig: r.storageGB
      ? `${Math.floor(r.storageGB * 0.6)} GB (right-sized)`
      : 'Right-sized storage',
    problem: `Storage volume has ${100 - r.cpuUtilization}% of capacity unused, with low I/O activity.`,
    action: 'Delete orphaned snapshots, compress infrequently accessed data, and move cold data to cheaper storage tier.',
    currentCost: r.monthlyCost,
    optimizedCost: r.optimizedCost,
    monthlySaving: r.monthlySaving,
    annualSaving: r.annualSaving,
    performanceImpact: 'Low',
    priority: r.wasteScore >= 61 ? 'High' : 'Medium',
    status: 'New',
  };
}

function generateDatabaseRecommendation(id: string, r: Resource): Recommendation {
  return {
    id,
    resourceId: r.id,
    resourceName: r.name,
    provider: r.provider,
    type: r.type,
    actionType: 'Rightsize Database',
    currentConfig: r.vcpus
      ? `${r.vcpus} vCPU, ${r.ramGB ?? 'N/A'} GB RAM`
      : 'Current DB configuration',
    proposedConfig: r.vcpus
      ? `${Math.max(1, Math.floor(r.vcpus / 2))} vCPU, ${Math.max(4, Math.floor((r.ramGB ?? 8) / 2))} GB RAM`
      : 'Right-sized DB instance',
    problem: `Database is running at ${r.cpuUtilization}% CPU and ${r.memoryUtilization}% memory on an oversized instance.`,
    action: 'Downgrade to a smaller database instance class. Monitor query performance post-migration.',
    currentCost: r.monthlyCost,
    optimizedCost: r.optimizedCost,
    monthlySaving: r.monthlySaving,
    annualSaving: r.annualSaving,
    performanceImpact: r.wasteScore >= 61 ? 'Low' : 'Medium',
    priority: r.wasteScore >= 61 ? 'High' : 'Medium',
    status: 'New',
  };
}

function generateKubernetesRecommendation(id: string, r: Resource): Recommendation {
  return {
    id,
    resourceId: r.id,
    resourceName: r.name,
    provider: r.provider,
    type: r.type,
    actionType: 'Container Optimization',
    currentConfig: 'Current node pool configuration',
    proposedConfig: 'Reduced node count with auto-scaling enabled',
    problem: `Kubernetes node pool running with ${r.cpuUtilization}% average CPU and ${r.memoryUtilization}% memory — overprovisioned for current workloads.`,
    action: 'Enable horizontal pod autoscaling, reduce node pool minimum count, and enable cluster autoscaler.',
    currentCost: r.monthlyCost,
    optimizedCost: r.optimizedCost,
    monthlySaving: r.monthlySaving,
    annualSaving: r.annualSaving,
    performanceImpact: 'Medium',
    priority: r.wasteScore >= 61 ? 'High' : 'Medium',
    status: 'New',
  };
}
