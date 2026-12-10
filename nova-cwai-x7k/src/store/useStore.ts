// ============================================================
// CloudWaste AI — Global Store (Zustand)
// ============================================================

import { create } from 'zustand';
import type { Resource, Recommendation, ApprovalRecord, ActivityEntry, AppSettings } from '@/types';
import { demoResources } from '@/data/demoResources';
import { demoApprovals } from '@/data/demoApprovals';
import { demoActivity } from '@/data/demoHistory';
import { generateRecommendations } from '@/services/recommendationEngine';

interface Toast {
  id: string;
  message: string;
  type: 'success' | 'error' | 'info' | 'warning';
}

interface AppState {
  // Resources
  resources: Resource[];
  selectedResourceId: string | null;
  selectedProvider: 'All' | 'AWS' | 'Azure' | 'GCP';

  // Analysis state
  isAnalyzed: boolean;
  isAnalyzing: boolean;

  // Recommendations
  recommendations: Recommendation[];

  // Approvals
  approvals: ApprovalRecord[];

  // Activity log
  activityLog: ActivityEntry[];

  // Demo mode
  isDemoLoaded: boolean;

  // UI state
  sidebarCollapsed: boolean;
  toasts: Toast[];

  // Settings
  settings: AppSettings;

  // Actions
  loadDemoData: () => void;
  setSelectedResource: (id: string | null) => void;
  setSelectedProvider: (provider: 'All' | 'AWS' | 'Azure' | 'GCP') => void;
  startAnalysis: () => void;
  completeAnalysis: () => void;
  addApproval: (approval: ApprovalRecord) => void;
  resolveApproval: (id: string, status: 'Approved' | 'Rejected', resolvedBy?: string) => void;
  addActivity: (entry: Omit<ActivityEntry, 'id' | 'timestamp'>) => void;
  toggleSidebar: () => void;
  addToast: (message: string, type: Toast['type']) => void;
  removeToast: (id: string) => void;
  updateSettings: (settings: Partial<AppSettings>) => void;
  updateRecommendationStatus: (recId: string, status: Recommendation['status']) => void;
}

let activityIdCounter = 100;
let toastIdCounter = 0;

export const useStore = create<AppState>((set, get) => ({
  resources: demoResources,
  selectedResourceId: null,
  selectedProvider: 'All',
  isAnalyzed: false,
  isAnalyzing: false,
  recommendations: generateRecommendations(demoResources),
  approvals: demoApprovals,
  activityLog: demoActivity,
  isDemoLoaded: true,
  sidebarCollapsed: false,
  toasts: [],
  settings: {
    criticalWasteThreshold: 81,
    highWasteThreshold: 61,
    underutilizedThreshold: 31,
    predictionPeriodDays: 7,
    currency: 'INR',
    carbonEstimationEnabled: true,
    demoMode: true,
    awsIntegration: 'Demo Only',
    azureIntegration: 'Demo Only',
    gcpIntegration: 'Demo Only',
  },

  loadDemoData: () => {
    const recs = generateRecommendations(demoResources);
    set({
      resources: demoResources,
      recommendations: recs,
      approvals: demoApprovals,
      activityLog: demoActivity,
      isDemoLoaded: true,
      isAnalyzed: true,
    });
    get().addToast('Demo data loaded successfully! 30 resources across AWS, Azure & GCP.', 'success');
    get().addActivity({
      type: 'demo',
      title: 'Hackathon demo data loaded',
      description: '30 cloud resources loaded across AWS, Azure, and GCP.',
    });
  },

  setSelectedResource: (id) => set({ selectedResourceId: id }),

  setSelectedProvider: (provider) => set({ selectedProvider: provider }),

  startAnalysis: () => set({ isAnalyzing: true }),

  completeAnalysis: () => {
    const recs = generateRecommendations(get().resources);
    set({ isAnalyzing: false, isAnalyzed: true, recommendations: recs });
    get().addToast('Analysis completed. 4 high-waste resources identified.', 'success');
    get().addActivity({
      type: 'analysis',
      title: 'AI analysis completed',
      description: '30 resources analyzed. 4 high-waste, 7 underutilized, 19 efficient.',
      amount: 28400,
    });
  },

  addApproval: (approval) => {
    set(state => ({ approvals: [approval, ...state.approvals] }));
    get().addActivity({
      type: 'approval_request',
      title: `Approval requested: ${approval.resourceName}`,
      description: `${approval.actionType} approval submitted. Estimated saving: ₹${approval.monthlySaving.toLocaleString('en-IN')}/month.`,
      resourceId: approval.resourceId,
      resourceName: approval.resourceName,
      amount: approval.monthlySaving,
    });
    get().addToast(`Approval requested for ${approval.resourceName}`, 'info');
  },

  resolveApproval: (id, status, resolvedBy = 'Admin User') => {
    set(state => ({
      approvals: state.approvals.map(a =>
        a.id === id
          ? { ...a, status, resolvedAt: new Date().toISOString(), resolvedBy }
          : a
      ),
    }));
    const approval = get().approvals.find(a => a.id === id);
    if (approval) {
      const isApproved = status === 'Approved';
      get().addActivity({
        type: isApproved ? 'approval' : 'rejection',
        title: `${approval.resourceName} optimization ${isApproved ? 'approved' : 'rejected'}`,
        description: isApproved
          ? `Simulated optimization approved. ₹${approval.monthlySaving.toLocaleString('en-IN')}/month saving recorded. Demo only — no real cloud changes were made.`
          : `Optimization rejected. Resource will continue at current configuration.`,
        resourceId: approval.resourceId,
        resourceName: approval.resourceName,
        amount: isApproved ? approval.monthlySaving : undefined,
      });
      get().addToast(
        isApproved
          ? `✓ Optimization approved for ${approval.resourceName}. Demo only — no real changes made.`
          : `✗ Optimization rejected for ${approval.resourceName}`,
        isApproved ? 'success' : 'warning',
      );
    }
  },

  updateRecommendationStatus: (recId, status) => {
    set(state => ({
      recommendations: state.recommendations.map(r =>
        r.id === recId ? { ...r, status } : r
      ),
    }));
  },

  addActivity: (entry) => {
    const newEntry: ActivityEntry = {
      id: `act-${++activityIdCounter}`,
      timestamp: new Date().toISOString(),
      ...entry,
    };
    set(state => ({ activityLog: [newEntry, ...state.activityLog] }));
  },

  toggleSidebar: () => set(state => ({ sidebarCollapsed: !state.sidebarCollapsed })),

  addToast: (message, type) => {
    const id = `toast-${++toastIdCounter}`;
    set(state => ({ toasts: [...state.toasts, { id, message, type }] }));
    setTimeout(() => get().removeToast(id), 5000);
  },

  removeToast: (id) => {
    set(state => ({ toasts: state.toasts.filter(t => t.id !== id) }));
  },

  updateSettings: (updates) => {
    set(state => ({ settings: { ...state.settings, ...updates } }));
    get().addToast('Settings saved.', 'success');
  },
}));
