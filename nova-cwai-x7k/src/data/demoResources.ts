// ============================================================
// CloudWaste AI — Demo Resources (30 total, deterministic)
// 14 AWS | 9 Azure | 7 GCP
// 4 High/Critical Waste | 7 Underutilized | 19 Efficient
// ============================================================

import type { Resource } from '@/types';
import { calculateWasteScore, classifyStatus } from '@/services/wasteAnalyzer';
import { generateHistoricalData, generateProjectedData, predictResourceWaste } from '@/services/predictionEngine';
import { estimateEnergyUsage, estimateCarbonImpact, calculateCarbonReduction } from '@/services/carbonCalculator';

function buildResource(params: {
  id: string;
  name: string;
  provider: 'AWS' | 'Azure' | 'GCP';
  type: 'Compute' | 'Storage' | 'Database' | 'Kubernetes';
  region: string;
  cpu: number;
  memory: number;
  runningHours: number;
  monthlyCost: number;
  recommendation: string;
  optimizedCost: number;
  vcpus?: number;
  ramGB?: number;
  storageGB?: number;
  tags?: string[];
  trendOverride?: 'Improving' | 'Stable' | 'Degrading';
}): Resource {
  const factors = calculateWasteScore(params.cpu, params.memory, params.runningHours, params.monthlyCost, params.type);
  const status = classifyStatus(factors.totalScore);
  const monthlySaving = params.monthlyCost - params.optimizedCost;
  const annualSaving = monthlySaving * 12;
  const energyUsage = estimateEnergyUsage(params.monthlyCost);
  const carbonImpact = estimateCarbonImpact(energyUsage);
  const carbonReduction = calculateCarbonReduction(monthlySaving);

  const history = generateHistoricalData(
    params.id,
    params.cpu,
    params.memory,
    params.monthlyCost,
    params.trendOverride ?? 'Stable'
  );
  const projected = generateProjectedData(history, params.trendOverride ?? 'Stable');
  const prediction = predictResourceWaste(
    params.id,
    params.cpu,
    params.memory,
    params.monthlyCost,
    params.type,
    params.trendOverride,
    params.runningHours,
  );

  return {
    id: params.id,
    name: params.name,
    provider: params.provider,
    type: params.type,
    region: params.region,
    cpuUtilization: params.cpu,
    memoryUtilization: params.memory,
    runningHours: params.runningHours,
    monthlyCost: params.monthlyCost,
    wasteScore: factors.totalScore,
    status,
    recommendation: params.recommendation,
    optimizedCost: params.optimizedCost,
    monthlySaving,
    annualSaving,
    performanceImpact: monthlySaving > 3000 ? 'Low' : monthlySaving > 1500 ? 'Medium' : 'Low',
    energyUsage,
    carbonImpact,
    carbonReduction,
    historicalUsage: history,
    prediction: { ...prediction, projectedData: projected },
    tags: params.tags ?? [],
    wasteFactors: factors,
    vcpus: params.vcpus,
    ramGB: params.ramGB,
    storageGB: params.storageGB,
  };
}

// ── MAIN HACKATHON DEMO RESOURCE ─────────────────────────────
// EC2-SERVER-03: waste score must be ~82
// CPU 8%, RAM 14%, 24/7, ₹8000/month → score ≈ 82
const EC2_SERVER_03: Resource = (() => {
  const id = 'aws-ec2-003';
  const cpu = 8;
  const memory = 14;
  const runningHours = 168;
  const monthlyCost = 8000;
  const optimizedCost = 3200;
  const factors = calculateWasteScore(cpu, memory, runningHours, monthlyCost, 'Compute');
  const status = classifyStatus(factors.totalScore);
  const monthlySaving = monthlyCost - optimizedCost;
  const annualSaving = monthlySaving * 12;
  const energyUsage = estimateEnergyUsage(monthlyCost);
  const carbonImpact = estimateCarbonImpact(energyUsage);
  const carbonReduction = calculateCarbonReduction(monthlySaving);
  const history = generateHistoricalData(id, cpu, memory, monthlyCost, 'Degrading');
  const projected = generateProjectedData(history, 'Degrading');
  const prediction = predictResourceWaste(id, cpu, memory, monthlyCost, 'Compute', 'Degrading', runningHours);

  return {
    id,
    name: 'EC2-SERVER-03',
    provider: 'AWS',
    type: 'Compute',
    region: 'ap-south-1',
    cpuUtilization: cpu,
    memoryUtilization: memory,
    runningHours,
    monthlyCost,
    wasteScore: factors.totalScore,
    status,
    recommendation: 'Resize server to smaller instance type',
    optimizedCost,
    monthlySaving,
    annualSaving,
    performanceImpact: 'Low',
    energyUsage,
    carbonImpact,
    carbonReduction,
    historicalUsage: history,
    prediction: { ...prediction, projectedData: projected },
    tags: ['production', 'webapp'],
    wasteFactors: factors,
    vcpus: 8,
    ramGB: 32,
  };
})();

export const demoResources: Resource[] = [
  // ─── AWS RESOURCES (14) ────────────────────────────────────────

  // 1. Main demo resource
  EC2_SERVER_03,

  // 2. High waste
  buildResource({
    id: 'aws-ec2-007',
    name: 'EC2-SERVER-07',
    provider: 'AWS',
    type: 'Compute',
    region: 'us-east-1',
    cpu: 11,
    memory: 18,
    runningHours: 168,
    monthlyCost: 9200,
    recommendation: 'Resize to smaller instance type',
    optimizedCost: 3800,
    vcpus: 8,
    ramGB: 32,
    tags: ['staging'],
    trendOverride: 'Degrading',
  }),

  // 3. High waste
  buildResource({
    id: 'aws-ec2-012',
    name: 'EC2-BATCH-01',
    provider: 'AWS',
    type: 'Compute',
    region: 'us-west-2',
    cpu: 6,
    memory: 12,
    runningHours: 168,
    monthlyCost: 11500,
    recommendation: 'Resize and schedule downtime',
    optimizedCost: 4200,
    vcpus: 16,
    ramGB: 64,
    tags: ['batch', 'data-processing'],
    trendOverride: 'Degrading',
  }),

  // 4. Critical waste
  buildResource({
    id: 'aws-ec2-019',
    name: 'EC2-LEGACY-02',
    provider: 'AWS',
    type: 'Compute',
    region: 'eu-west-1',
    cpu: 4,
    memory: 9,
    runningHours: 168,
    monthlyCost: 14200,
    recommendation: 'Terminate or resize immediately',
    optimizedCost: 4000,
    vcpus: 32,
    ramGB: 128,
    tags: ['legacy'],
    trendOverride: 'Degrading',
  }),

  // 5. Underutilized
  buildResource({
    id: 'aws-ec2-004',
    name: 'EC2-DEV-04',
    provider: 'AWS',
    type: 'Compute',
    region: 'ap-south-1',
    cpu: 22,
    memory: 31,
    runningHours: 140,
    monthlyCost: 5500,
    recommendation: 'Schedule off-hours shutdown',
    optimizedCost: 3200,
    vcpus: 4,
    ramGB: 16,
    tags: ['dev'],
    trendOverride: 'Stable',
  }),

  // 6. Underutilized
  buildResource({
    id: 'aws-s3-001',
    name: 'S3-ARCHIVE-01',
    provider: 'AWS',
    type: 'Storage',
    region: 'us-east-1',
    cpu: 5,
    memory: 10,
    runningHours: 168,
    monthlyCost: 3200,
    recommendation: 'Move to Glacier storage tier',
    optimizedCost: 900,
    storageGB: 5000,
    tags: ['archive'],
    trendOverride: 'Stable',
  }),

  // 7. Underutilized
  buildResource({
    id: 'aws-rds-001',
    name: 'RDS-MYSQL-01',
    provider: 'AWS',
    type: 'Database',
    region: 'ap-south-1',
    cpu: 28,
    memory: 35,
    runningHours: 168,
    monthlyCost: 7800,
    recommendation: 'Downsize to smaller instance class',
    optimizedCost: 4200,
    vcpus: 4,
    ramGB: 16,
    tags: ['database', 'production'],
    trendOverride: 'Stable',
  }),

  // 8. Efficient
  buildResource({
    id: 'aws-ec2-005',
    name: 'EC2-WEB-01',
    provider: 'AWS',
    type: 'Compute',
    region: 'ap-south-1',
    cpu: 72,
    memory: 68,
    runningHours: 168,
    monthlyCost: 4800,
    recommendation: 'No action required',
    optimizedCost: 4800,
    vcpus: 2,
    ramGB: 8,
    tags: ['web', 'production'],
    trendOverride: 'Stable',
  }),

  // 9. Efficient
  buildResource({
    id: 'aws-ec2-006',
    name: 'EC2-API-02',
    provider: 'AWS',
    type: 'Compute',
    region: 'us-east-1',
    cpu: 65,
    memory: 71,
    runningHours: 168,
    monthlyCost: 5200,
    recommendation: 'No action required',
    optimizedCost: 5200,
    vcpus: 4,
    ramGB: 16,
    tags: ['api', 'production'],
    trendOverride: 'Improving',
  }),

  // 10. Efficient
  buildResource({
    id: 'aws-rds-002',
    name: 'RDS-POSTGRES-02',
    provider: 'AWS',
    type: 'Database',
    region: 'ap-south-1',
    cpu: 58,
    memory: 63,
    runningHours: 168,
    monthlyCost: 8900,
    recommendation: 'No action required',
    optimizedCost: 8900,
    vcpus: 4,
    ramGB: 32,
    tags: ['database', 'production'],
    trendOverride: 'Stable',
  }),

  // 11. Efficient
  buildResource({
    id: 'aws-ec2-008',
    name: 'EC2-ML-01',
    provider: 'AWS',
    type: 'Compute',
    region: 'us-west-2',
    cpu: 85,
    memory: 79,
    runningHours: 120,
    monthlyCost: 12000,
    recommendation: 'No action required',
    optimizedCost: 12000,
    vcpus: 8,
    ramGB: 32,
    tags: ['ml', 'gpu'],
    trendOverride: 'Stable',
  }),

  // 12. Efficient
  buildResource({
    id: 'aws-k8s-001',
    name: 'EKS-PROD-01',
    provider: 'AWS',
    type: 'Kubernetes',
    region: 'ap-south-1',
    cpu: 61,
    memory: 58,
    runningHours: 168,
    monthlyCost: 9500,
    recommendation: 'No action required',
    optimizedCost: 9500,
    tags: ['kubernetes', 'production'],
    trendOverride: 'Stable',
  }),

  // 13. Efficient
  buildResource({
    id: 'aws-s3-002',
    name: 'S3-ASSETS-02',
    provider: 'AWS',
    type: 'Storage',
    region: 'us-east-1',
    cpu: 42,
    memory: 38,
    runningHours: 168,
    monthlyCost: 2100,
    recommendation: 'No action required',
    optimizedCost: 2100,
    storageGB: 2000,
    tags: ['assets', 'cdn'],
    trendOverride: 'Stable',
  }),

  // 14. Efficient
  buildResource({
    id: 'aws-ec2-009',
    name: 'EC2-CACHE-01',
    provider: 'AWS',
    type: 'Compute',
    region: 'ap-south-1',
    cpu: 55,
    memory: 78,
    runningHours: 168,
    monthlyCost: 3800,
    recommendation: 'No action required',
    optimizedCost: 3800,
    vcpus: 2,
    ramGB: 8,
    tags: ['cache', 'redis'],
    trendOverride: 'Stable',
  }),

  // ─── AZURE RESOURCES (9) ───────────────────────────────────────

  // 15. Underutilized
  buildResource({
    id: 'azure-vm-004',
    name: 'AZURE-VM-04',
    provider: 'Azure',
    type: 'Compute',
    region: 'East US',
    cpu: 19,
    memory: 24,
    runningHours: 168,
    monthlyCost: 6100,
    recommendation: 'Resize to smaller VM size',
    optimizedCost: 3000,
    vcpus: 8,
    ramGB: 32,
    tags: ['dev', 'azure'],
    trendOverride: 'Degrading',
  }),

  // 16. Underutilized
  buildResource({
    id: 'azure-vm-007',
    name: 'AZURE-VM-07',
    provider: 'Azure',
    type: 'Compute',
    region: 'West Europe',
    cpu: 25,
    memory: 33,
    runningHours: 150,
    monthlyCost: 5800,
    recommendation: 'Schedule automated shutdown outside business hours',
    optimizedCost: 2700,
    vcpus: 4,
    ramGB: 16,
    tags: ['staging'],
    trendOverride: 'Stable',
  }),

  // 17. Underutilized
  buildResource({
    id: 'azure-sql-001',
    name: 'AZURE-SQL-01',
    provider: 'Azure',
    type: 'Database',
    region: 'East US',
    cpu: 31,
    memory: 38,
    runningHours: 168,
    monthlyCost: 7200,
    recommendation: 'Downgrade to lower service tier',
    optimizedCost: 4100,
    vcpus: 4,
    ramGB: 20,
    tags: ['database'],
    trendOverride: 'Stable',
  }),

  // 18. Efficient
  buildResource({
    id: 'azure-vm-001',
    name: 'AZURE-VM-01',
    provider: 'Azure',
    type: 'Compute',
    region: 'Southeast Asia',
    cpu: 70,
    memory: 65,
    runningHours: 168,
    monthlyCost: 5500,
    recommendation: 'No action required',
    optimizedCost: 5500,
    vcpus: 4,
    ramGB: 16,
    tags: ['production'],
    trendOverride: 'Stable',
  }),

  // 19. Efficient
  buildResource({
    id: 'azure-vm-002',
    name: 'AZURE-WEB-02',
    provider: 'Azure',
    type: 'Compute',
    region: 'East US',
    cpu: 62,
    memory: 57,
    runningHours: 168,
    monthlyCost: 4400,
    recommendation: 'No action required',
    optimizedCost: 4400,
    vcpus: 2,
    ramGB: 8,
    tags: ['web'],
    trendOverride: 'Improving',
  }),

  // 20. Efficient
  buildResource({
    id: 'azure-blob-001',
    name: 'AZURE-BLOB-01',
    provider: 'Azure',
    type: 'Storage',
    region: 'West Europe',
    cpu: 35,
    memory: 28,
    runningHours: 168,
    monthlyCost: 2800,
    recommendation: 'No action required',
    optimizedCost: 2800,
    storageGB: 3000,
    tags: ['storage'],
    trendOverride: 'Stable',
  }),

  // 21. Efficient
  buildResource({
    id: 'azure-k8s-001',
    name: 'AKS-PROD-01',
    provider: 'Azure',
    type: 'Kubernetes',
    region: 'East US',
    cpu: 68,
    memory: 72,
    runningHours: 168,
    monthlyCost: 8200,
    recommendation: 'No action required',
    optimizedCost: 8200,
    tags: ['kubernetes', 'production'],
    trendOverride: 'Stable',
  }),

  // 22. Efficient
  buildResource({
    id: 'azure-sql-002',
    name: 'AZURE-SQL-02',
    provider: 'Azure',
    type: 'Database',
    region: 'Southeast Asia',
    cpu: 54,
    memory: 61,
    runningHours: 168,
    monthlyCost: 2500,
    recommendation: 'No action required',
    optimizedCost: 2500,
    vcpus: 2,
    ramGB: 8,
    tags: ['database'],
    trendOverride: 'Stable',
  }),

  // 23. Efficient
  buildResource({
    id: 'azure-vm-003',
    name: 'AZURE-FUNC-03',
    provider: 'Azure',
    type: 'Compute',
    region: 'West US',
    cpu: 78,
    memory: 45,
    runningHours: 80,
    monthlyCost: 1700,
    recommendation: 'No action required',
    optimizedCost: 1700,
    vcpus: 2,
    ramGB: 4,
    tags: ['functions', 'serverless'],
    trendOverride: 'Stable',
  }),

  // ─── GCP RESOURCES (7) ─────────────────────────────────────────

  // 24. High waste
  buildResource({
    id: 'gcp-vm-009',
    name: 'GCP-VM-09',
    provider: 'GCP',
    type: 'Compute',
    region: 'asia-south1',
    cpu: 7,
    memory: 11,
    runningHours: 168,
    monthlyCost: 8800,
    recommendation: 'Resize to smaller machine type',
    optimizedCost: 3200,
    vcpus: 8,
    ramGB: 32,
    tags: ['analytics'],
    trendOverride: 'Degrading',
  }),

  // 25. Underutilized
  buildResource({
    id: 'gcp-gcs-001',
    name: 'GCS-BACKUP-01',
    provider: 'GCP',
    type: 'Storage',
    region: 'us-central1',
    cpu: 15,
    memory: 20,
    runningHours: 168,
    monthlyCost: 4200,
    recommendation: 'Enable lifecycle policies, move to Coldline storage',
    optimizedCost: 1800,
    storageGB: 8000,
    tags: ['backup'],
    trendOverride: 'Stable',
  }),

  // 26. Efficient
  buildResource({
    id: 'gcp-vm-001',
    name: 'GCP-COMPUTE-01',
    provider: 'GCP',
    type: 'Compute',
    region: 'us-central1',
    cpu: 64,
    memory: 55,
    runningHours: 168,
    monthlyCost: 5200,
    recommendation: 'No action required',
    optimizedCost: 5200,
    vcpus: 4,
    ramGB: 16,
    tags: ['production'],
    trendOverride: 'Stable',
  }),

  // 27. Efficient
  buildResource({
    id: 'gcp-sql-001',
    name: 'GCP-SQL-01',
    provider: 'GCP',
    type: 'Database',
    region: 'asia-south1',
    cpu: 58,
    memory: 66,
    runningHours: 168,
    monthlyCost: 6800,
    recommendation: 'No action required',
    optimizedCost: 6800,
    vcpus: 4,
    ramGB: 16,
    tags: ['database'],
    trendOverride: 'Stable',
  }),

  // 28. Efficient
  buildResource({
    id: 'gcp-k8s-001',
    name: 'GKE-CLUSTER-01',
    provider: 'GCP',
    type: 'Kubernetes',
    region: 'us-central1',
    cpu: 71,
    memory: 69,
    runningHours: 168,
    monthlyCost: 7100,
    recommendation: 'No action required',
    optimizedCost: 7100,
    tags: ['kubernetes', 'gke'],
    trendOverride: 'Stable',
  }),

  // 29. Efficient
  buildResource({
    id: 'gcp-vm-002',
    name: 'GCP-ML-02',
    provider: 'GCP',
    type: 'Compute',
    region: 'us-east1',
    cpu: 82,
    memory: 74,
    runningHours: 96,
    monthlyCost: 3400,
    recommendation: 'No action required',
    optimizedCost: 3400,
    vcpus: 4,
    ramGB: 16,
    tags: ['ml'],
    trendOverride: 'Stable',
  }),

  // 30. Efficient
  buildResource({
    id: 'gcp-gcs-002',
    name: 'GCS-ASSETS-02',
    provider: 'GCP',
    type: 'Storage',
    region: 'asia-south1',
    cpu: 40,
    memory: 35,
    runningHours: 168,
    monthlyCost: 2100,
    recommendation: 'No action required',
    optimizedCost: 2100,
    storageGB: 1500,
    tags: ['assets'],
    trendOverride: 'Stable',
  }),
];

// ── Convenience exports ─────────────────────────────────────────
export const EC2_DEMO_RESOURCE = demoResources.find(r => r.name === 'EC2-SERVER-03')!;

export function getDemoSummary() {
  const total = demoResources.reduce((sum, r) => sum + r.monthlyCost, 0);
  const totalSaving = demoResources.reduce((sum, r) => sum + r.monthlySaving, 0);
  const waste = demoResources.filter(r => r.monthlySaving > 0).reduce((sum, r) => sum + r.monthlySaving, 0);
  return {
    totalMonthlySpend: total,
    totalWaste: waste,
    potentialSaving: totalSaving,
    cloudEfficiency: Math.round(((total - totalSaving) / total) * 100),
    totalResources: demoResources.length,
    highWasteCount: demoResources.filter(r => r.wasteScore >= 61).length,
    underutilizedCount: demoResources.filter(r => r.wasteScore >= 31 && r.wasteScore < 61).length,
    efficientCount: demoResources.filter(r => r.wasteScore < 31).length,
  };
}
