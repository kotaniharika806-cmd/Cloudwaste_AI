// ============================================================
// CloudWaste AI — Demo Activity History
// ============================================================

import type { ActivityEntry } from '@/types';

const now = new Date();
const t = (minsAgo: number) => new Date(now.getTime() - minsAgo * 60 * 1000).toISOString();

export const demoActivity: ActivityEntry[] = [
  {
    id: 'act-001',
    timestamp: t(50),
    type: 'demo',
    title: 'Hackathon demo data loaded',
    description: '30 cloud resources loaded across AWS, Azure, and GCP.',
  },
  {
    id: 'act-002',
    timestamp: t(40),
    type: 'analysis',
    title: 'AI analysis completed',
    description: '30 resources analyzed. 4 high-waste resources and 7 underutilized resources detected.',
    amount: 28400,
  },
  {
    id: 'act-003',
    timestamp: t(39),
    type: 'detection',
    title: 'EC2-SERVER-03 marked as High Waste',
    description: 'Waste score: 82/100. CPU utilization 8%, memory 14%. Runs 24/7.',
    resourceId: 'aws-ec2-003',
    resourceName: 'EC2-SERVER-03',
  },
  {
    id: 'act-004',
    timestamp: t(38),
    type: 'detection',
    title: 'EC2-LEGACY-02 marked as Critical Waste',
    description: 'Waste score: 93/100. CPU 4%, memory 9%. Immediate action recommended.',
    resourceId: 'aws-ec2-019',
    resourceName: 'EC2-LEGACY-02',
  },
  {
    id: 'act-005',
    timestamp: t(37),
    type: 'prediction',
    title: 'Predictive analysis: GCP-VM-09 at risk',
    description: 'CPU utilization declining trend detected. 91% confidence of becoming wasteful.',
    resourceId: 'gcp-vm-009',
    resourceName: 'GCP-VM-09',
  },
  {
    id: 'act-006',
    timestamp: t(35),
    type: 'recommendation',
    title: 'Recommendations generated',
    description: '11 optimization recommendations generated. Estimated monthly savings: ₹21,700.',
    amount: 21700,
  },
  {
    id: 'act-007',
    timestamp: t(30),
    type: 'simulation',
    title: 'What-If simulation performed for EC2-SERVER-03',
    description: 'Resize scenario: ₹8,000 → ₹3,200/month. Estimated saving: ₹4,800/month.',
    resourceId: 'aws-ec2-003',
    resourceName: 'EC2-SERVER-03',
    amount: 4800,
  },
  {
    id: 'act-008',
    timestamp: t(25),
    type: 'approval_request',
    title: 'Approval requested: EC2-SERVER-03 resize',
    description: 'Optimization approval submitted for EC2-SERVER-03. Pending review.',
    resourceId: 'aws-ec2-003',
    resourceName: 'EC2-SERVER-03',
    amount: 4800,
  },
  {
    id: 'act-009',
    timestamp: t(20),
    type: 'approval',
    title: 'EC2-SERVER-07 optimization approved',
    description: 'Resize approved. ₹5,400/month saving activated (simulated).',
    resourceId: 'aws-ec2-007',
    resourceName: 'EC2-SERVER-07',
    amount: 5400,
  },
  {
    id: 'act-010',
    timestamp: t(5),
    type: 'simulation',
    title: 'Carbon impact analysis complete',
    description: 'Estimated carbon reduction potential: 42 kg CO₂e/month if all recommendations applied.',
  },
];
