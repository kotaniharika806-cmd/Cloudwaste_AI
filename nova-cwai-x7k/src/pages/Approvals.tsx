import { useState } from 'react';
import { CheckCircle, XCircle, Eye } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusBadge, ProviderBadge, ImpactBadge, Card, DemoBanner } from '@/components/ui';
import { formatDateTime } from '@/utils/formatters';
import type { ApprovalRecord } from '@/types';

export default function ApprovalsPage() {
  const { approvals, resolveApproval } = useStore();
  const [filter, setFilter] = useState<'All' | 'Pending' | 'Approved' | 'Rejected'>('All');
  const [selectedApproval, setSelectedApproval] = useState<ApprovalRecord | null>(null);

  const filtered = approvals.filter(a => filter === 'All' || a.status === filter);
  const pendingCount = approvals.filter(a => a.status === 'Pending').length;

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="All approvals are simulated. No real cloud changes are made." />

      {/* Stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-yellow-50 border border-yellow-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-yellow-600">{pendingCount}</div>
          <div className="text-xs font-medium text-slate-600">Pending Approval</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{approvals.filter(a => a.status === 'Approved').length}</div>
          <div className="text-xs font-medium text-slate-600">Approved (Simulated)</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{approvals.filter(a => a.status === 'Rejected').length}</div>
          <div className="text-xs font-medium text-slate-600">Rejected</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['All', 'Pending', 'Approved', 'Rejected'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {f} ({f === 'All' ? approvals.length : approvals.filter(a => a.status === f).length})
          </button>
        ))}
      </div>

      {/* Approval cards */}
      <div className="space-y-4">
        {filtered.length === 0 && (
          <Card className="p-8 text-center text-slate-500">
            <CheckCircle className="w-10 h-10 text-slate-300 mx-auto mb-2" />
            <div className="text-sm">No approvals in this category.</div>
          </Card>
        )}
        {filtered.map(approval => (
          <Card key={approval.id} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-900">{approval.resourceName}</span>
                  {approval.resourceName === 'EC2-SERVER-03' && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">Demo</span>
                  )}
                  <ProviderBadge provider={approval.provider} size="sm" />
                </div>
                <div className="flex items-center gap-2">
                  <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">{approval.actionType}</span>
                  <StatusBadge status={approval.status} size="sm" />
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600">₹{approval.monthlySaving.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span></div>
                <div className="text-xs text-slate-500">₹{approval.annualSaving.toLocaleString('en-IN')}/yr saving</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-red-50 rounded-lg p-2.5">
                <div className="text-xs text-slate-500 mb-0.5">Current Config</div>
                <div className="text-sm font-semibold text-slate-900">{approval.currentConfig}</div>
              </div>
              <div className="bg-green-50 rounded-lg p-2.5">
                <div className="text-xs text-slate-500 mb-0.5">Proposed Config</div>
                <div className="text-sm font-semibold text-slate-900">{approval.proposedConfig}</div>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3 text-xs text-slate-500">
                <span>Requested: {formatDateTime(approval.requestedAt)}</span>
                {approval.resolvedAt && <span>Resolved: {formatDateTime(approval.resolvedAt)}</span>}
                <ImpactBadge impact={approval.performanceImpact} />
              </div>

              {approval.status === 'Pending' ? (
                <div className="flex gap-2">
                  <button
                    onClick={() => setSelectedApproval(approval)}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs border border-slate-200 rounded-lg text-slate-700 hover:bg-slate-50 font-medium"
                  >
                    <Eye className="w-3 h-3" /> Review
                  </button>
                  <button
                    onClick={() => resolveApproval(approval.id, 'Approved')}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-green-600 hover:bg-green-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    <CheckCircle className="w-3 h-3" /> Approve
                  </button>
                  <button
                    onClick={() => resolveApproval(approval.id, 'Rejected')}
                    className="flex items-center gap-1 px-3 py-1.5 text-xs bg-red-600 hover:bg-red-700 text-white rounded-lg font-semibold transition-colors"
                  >
                    <XCircle className="w-3 h-3" /> Reject
                  </button>
                </div>
              ) : (
                <div className="flex items-center gap-2 text-xs text-slate-500">
                  {approval.resolvedBy && <span>By: {approval.resolvedBy}</span>}
                  <StatusBadge status={approval.status} size="sm" />
                </div>
              )}
            </div>
          </Card>
        ))}
      </div>

      {/* Approval detail modal */}
      {selectedApproval && (
        <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4">
          <Card className="max-w-lg w-full p-6">
            <h2 className="text-lg font-bold text-slate-900 mb-4">Optimization Approval</h2>

            <div className="space-y-3 mb-5">
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Resource</span>
                <span className="text-sm font-semibold">{selectedApproval.resourceName}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Action</span>
                <span className="text-sm font-semibold">{selectedApproval.actionType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Current</span>
                <span className="text-sm font-semibold">{selectedApproval.currentConfig}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Proposed</span>
                <span className="text-sm font-semibold text-green-700">{selectedApproval.proposedConfig}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-sm text-slate-500">Estimated Saving</span>
                <span className="text-sm font-bold text-green-600">₹{selectedApproval.monthlySaving.toLocaleString('en-IN')}/month</span>
              </div>
              <div className="flex justify-between items-center">
                <span className="text-sm text-slate-500">Performance Impact</span>
                <ImpactBadge impact={selectedApproval.performanceImpact} />
              </div>
            </div>

            <DemoBanner message="No real cloud changes will be made. This is a demo approval." />

            <div className="flex gap-3 mt-4">
              <button
                onClick={() => { resolveApproval(selectedApproval.id, 'Approved'); setSelectedApproval(null); }}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2"
              >
                <CheckCircle className="w-4 h-4" /> Approve
              </button>
              <button
                onClick={() => { resolveApproval(selectedApproval.id, 'Rejected'); setSelectedApproval(null); }}
                className="flex-1 bg-red-600 hover:bg-red-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm flex items-center justify-center gap-2"
              >
                <XCircle className="w-4 h-4" /> Reject
              </button>
              <button
                onClick={() => setSelectedApproval(null)}
                className="px-4 py-2.5 border border-slate-200 text-slate-600 rounded-lg text-sm hover:bg-slate-50"
              >
                Cancel
              </button>
            </div>
          </Card>
        </div>
      )}
    </div>
  );
}
