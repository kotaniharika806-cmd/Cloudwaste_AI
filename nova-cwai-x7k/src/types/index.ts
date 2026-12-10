// ============================================================
// CloudWaste AI — TypeScript Types & Interfaces
// ============================================================

export type Provider = 'AWS' | 'Azure' | 'GCP';
export type ResourceType = 'Compute' | 'Storage' | 'Database' | 'Kubernetes';
export type WasteStatus = 'Efficient' | 'Underutilized' | 'High Waste' | 'Critical Waste';
export type PredictionStatus = 'Normal' | 'At Risk' | 'Predicted Waste';
export type PerformanceImpact = 'Low' | 'Medium' | 'High';
export type ApprovalStatus = 'Pending' | 'Approved' | 'Rejected';
export type ActionType = 'Resize' | 'Scheduled Shutdown' | 'Storage Cleanup' | 'Rightsize Database' | 'Container Optimization' | 'Keep Current' | 'Terminate';

// Daily utilization snapshot for historical data
export interface DailySnapshot {
  date: string; // ISO date
  cpu: number;
  memory: number;
  cost: number;
}

// Prediction result from prediction engine
export interface PredictionResult {
  currentStatus: WasteStatus;
  predictedStatus: WasteStatus;
  confidence: number; // 0-100
  trend: 'Improving' | 'Stable' | 'Degrading';
  reason: string;
  projectedData: DailySnapshot[]; // next 7 days projection
}

// Waste score breakdown factors
export interface WasteFactors {
  cpuScore: number;      // 0-100 contribution
  memoryScore: number;   // 0-100 contribution
  runningHoursScore: number; // 0-100 contribution
  costEfficiencyScore: number; // 0-100 contribution
  totalScore: number;    // final 0-100 score
}

// A single cloud resource
export interface Resource {
  id: string;
  name: string;
  provider: Provider;
  type: ResourceType;
  region: string;
  cpuUtilization: number;   // percentage 0-100
  memoryUtilization: number; // percentage 0-100
  runningHours: number;     // hours per week (max 168)
  monthlyCost: number;      // INR
  wasteScore: number;       // 0-100
  status: WasteStatus;
  recommendation: string;
  optimizedCost: number;    // INR per month after optimization
  monthlySaving: number;    // INR
  annualSaving: number;     // INR
  performanceImpact: PerformanceImpact;
  energyUsage: number;      // kWh/month (estimated)
  carbonImpact: number;     // kg CO2e/month (estimated)
  carbonReduction: number;  // kg CO2e/month reduction after optimization
  historicalUsage: DailySnapshot[];
  prediction: PredictionResult;
  tags: string[];
  wasteFactors: WasteFactors;
  vcpus?: number;
  ramGB?: number;
  storageGB?: number;
}

// Recommendation action card
export interface Recommendation {
  id: string;
  resourceId: string;
  resourceName: string;
  provider: Provider;
  type: ResourceType;
  actionType: ActionType;
  currentConfig: string;
  proposedConfig: string;
  problem: string;
  action: string;
  currentCost: number;
  optimizedCost: number;
  monthlySaving: number;
  annualSaving: number;
  performanceImpact: PerformanceImpact;
  priority: 'High' | 'Medium' | 'Low';
  status: 'New' | 'Simulated' | 'Submitted' | 'Approved' | 'Rejected';
}

// What-If simulation scenario
export interface SimulationScenario {
  id: string;
  label: string;
  description: string;
  config: string;
  monthlyCost: number;
  monthlySaving: number;
  annualSaving: number;
  performanceImpact: PerformanceImpact;
  riskLevel: 'Low' | 'Medium' | 'High';
}

// Approval record
export interface ApprovalRecord {
  id: string;
  resourceId: string;
  resourceName: string;
  provider: Provider;
  actionType: ActionType;
  currentConfig: string;
  proposedConfig: string;
  monthlySaving: number;
  annualSaving: number;
  performanceImpact: PerformanceImpact;
  status: ApprovalStatus;
  requestedAt: string;
  resolvedAt?: string;
  requestedBy: string;
  resolvedBy?: string;
  notes?: string;
}

// Activity log entry
export interface ActivityEntry {
  id: string;
  timestamp: string;
  type: 'analysis' | 'detection' | 'recommendation' | 'simulation' | 'approval_request' | 'approval' | 'rejection' | 'demo' | 'prediction';
  title: string;
  description: string;
  resourceId?: string;
  resourceName?: string;
  amount?: number;
}

// Dashboard summary
export interface DashboardSummary {
  totalMonthlySpend: number;
  totalWaste: number;
  potentialSaving: number;
  cloudEfficiency: number; // 0-100
  totalResources: number;
  highWasteCount: number;
  underutilizedCount: number;
  efficientCount: number;
  awsResources: number;
  awsMonthlyCost: number;
  azureResources: number;
  azureMonthlyCost: number;
  gcpResources: number;
  gcpMonthlyCost: number;
}

// Settings
export interface AppSettings {
  criticalWasteThreshold: number; // default 81
  highWasteThreshold: number;     // default 61
  underutilizedThreshold: number; // default 31
  predictionPeriodDays: number;   // default 7
  currency: 'INR';
  carbonEstimationEnabled: boolean;
  demoMode: boolean;
  awsIntegration: 'Disabled' | 'Demo Only';
  azureIntegration: 'Disabled' | 'Demo Only';
  gcpIntegration: 'Disabled' | 'Demo Only';
}

// Provider summary for dashboard
export interface ProviderSummary {
  provider: Provider;
  resourceCount: number;
  monthlyCost: number;
  potentialSaving: number;
  highWasteCount: number;
}

// Carbon summary
export interface CarbonSummary {
  totalEnergyUsage: number;    // kWh/month
  totalCarbonImpact: number;   // kg CO2e/month
  totalCarbonReduction: number; // kg CO2e/month if all recommendations applied
  costSaving: number;           // INR/month
}
