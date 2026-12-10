// ============================================================
// CloudWaste AI — Demo Approval Records
// ============================================================

import type { ApprovalRecord } from '@/types';

export const demoApprovals: ApprovalRecord[] = [
  {
    id: 'APR-001',
    resourceId: 'aws-ec2-003',
    resourceName: 'EC2-SERVER-03',
    provider: 'AWS',
    actionType: 'Resize',
    currentConfig: '8 vCPU / 32 GB RAM',
    proposedConfig: '4 vCPU / 16 GB RAM',
    monthlySaving: 4800,
    annualSaving: 57600,
    performanceImpact: 'Low',
    status: 'Pending',
    requestedAt: new Date(Date.now() - 5 * 60 * 1000).toISOString(),
    requestedBy: 'AI Analysis Engine',
  },
  {
    id: 'APR-002',
    resourceId: 'azure-vm-007',
    resourceName: 'AZURE-VM-07',
    provider: 'Azure',
    actionType: 'Scheduled Shutdown',
    currentConfig: '4 vCPU / 16 GB RAM (24/7)',
    proposedConfig: 'Scheduled: 8am–8pm weekdays only',
    monthlySaving: 3100,
    annualSaving: 37200,
    performanceImpact: 'Medium',
    status: 'Pending',
    requestedAt: new Date(Date.now() - 10 * 60 * 1000).toISOString(),
    requestedBy: 'AI Analysis Engine',
  },
  {
    id: 'APR-003',
    resourceId: 'aws-ec2-007',
    resourceName: 'EC2-SERVER-07',
    provider: 'AWS',
    actionType: 'Resize',
    currentConfig: '8 vCPU / 32 GB RAM',
    proposedConfig: '4 vCPU / 16 GB RAM',
    monthlySaving: 5400,
    annualSaving: 64800,
    performanceImpact: 'Low',
    status: 'Approved',
    requestedAt: new Date(Date.now() - 30 * 60 * 1000).toISOString(),
    resolvedAt: new Date(Date.now() - 20 * 60 * 1000).toISOString(),
    requestedBy: 'AI Analysis Engine',
    resolvedBy: 'Admin User',
  },
];
