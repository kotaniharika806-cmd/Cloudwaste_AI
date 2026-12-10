import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Star, ArrowRight, CheckCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ProviderBadge, StatusBadge, ImpactBadge, Card, DemoBanner } from '@/components/ui';

export default function RecommendationsPage() {
  const { recommendations, addApproval, updateRecommendationStatus, addToast, resources } = useStore();
  const navigate = useNavigate();
  const [filter, setFilter] = useState<'All' | 'High' | 'Medium' | 'Low'>('All');

  const filtered = recommendations.filter(r => filter === 'All' || r.priority === filter);

  const handleRequestApproval = (recId: string) => {
    const rec = recommendations.find(r => r.id === recId);
    if (!rec) return;
    addApproval({
      id: `APR-${Date.now()}`,
      resourceId: rec.resourceId,
      resourceName: rec.resourceName,
      provider: rec.provider,
      actionType: rec.actionType,
      currentConfig: rec.currentConfig,
      proposedConfig: rec.proposedConfig,
      monthlySaving: rec.monthlySaving,
      annualSaving: rec.annualSaving,
      performanceImpact: rec.performanceImpact,
      status: 'Pending',
      requestedAt: new Date().toISOString(),
      requestedBy: 'Recommendations Engine',
    });
    updateRecommendationStatus(recId, 'Submitted');
    navigate('/approvals');
  };

  const totalSaving = recommendations.reduce((s, r) => s + r.monthlySaving, 0);
  const highPriority = recommendations.filter(r => r.priority === 'High').length;

  return (
    <div className="p-6 space-y-6">
      <DemoBanner />

      {/* Summary */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{recommendations.length}</div>
          <div className="text-xs text-slate-600 font-medium">Total Recommendations</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{highPriority}</div>
          <div className="text-xs text-slate-600 font-medium">High Priority</div>
        </div>
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-blue-600">₹{Math.round(totalSaving / 1000)}K</div>
          <div className="text-xs text-slate-600 font-medium">Monthly Savings Potential</div>
        </div>
      </div>

      {/* Filter */}
      <div className="flex gap-2">
        {(['All', 'High', 'Medium', 'Low'] as const).map(f => (
          <button
            key={f}
            onClick={() => setFilter(f)}
            className={`px-3 py-1.5 text-sm font-medium rounded-lg border transition-colors ${
              filter === f
                ? 'bg-blue-600 text-white border-blue-600'
                : 'bg-white text-slate-600 border-slate-200 hover:border-slate-300'
            }`}
          >
            {f === 'All' ? `All (${recommendations.length})` : `${f} (${recommendations.filter(r => r.priority === f).length})`}
          </button>
        ))}
      </div>

      {/* Recommendation cards */}
      <div className="space-y-4">
        {filtered.map(rec => (
          <Card key={rec.id} className="p-5">
            <div className="flex items-start justify-between mb-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <span className="font-bold text-slate-900">{rec.resourceName}</span>
                  {rec.resourceName === 'EC2-SERVER-03' && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">Demo</span>
                  )}
                  <ProviderBadge provider={rec.provider} size="sm" />
                  <span className="text-xs text-slate-500">{rec.type}</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    rec.priority === 'High' ? 'bg-red-100 text-red-700' :
                    rec.priority === 'Medium' ? 'bg-yellow-100 text-yellow-700' :
                    'bg-green-100 text-green-700'
                  }`}>
                    {rec.priority} Priority
                  </span>
                  <span className="text-xs bg-slate-100 text-slate-700 px-2 py-0.5 rounded-full font-medium">
                    {rec.actionType}
                  </span>
                  {rec.status !== 'New' && (
                    <StatusBadge status={rec.status === 'Submitted' ? 'Pending' : rec.status === 'Approved' ? 'Approved' : 'Efficient'} size="sm" />
                  )}
                </div>
              </div>
              <div className="text-right">
                <div className="text-lg font-bold text-green-600">₹{rec.monthlySaving.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span></div>
                <div className="text-xs text-slate-500">₹{rec.annualSaving.toLocaleString('en-IN')}/yr</div>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-3 mb-3">
              <div className="bg-red-50 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-500 mb-1">Current</div>
                <div className="text-sm font-semibold text-slate-900">{rec.currentConfig}</div>
                <div className="text-base font-bold text-red-600">₹{rec.currentCost.toLocaleString('en-IN')}/mo</div>
              </div>
              <div className="bg-green-50 rounded-lg p-3">
                <div className="text-xs font-semibold text-slate-500 mb-1">Optimized</div>
                <div className="text-sm font-semibold text-slate-900">{rec.proposedConfig}</div>
                <div className="text-base font-bold text-green-600">₹{rec.optimizedCost.toLocaleString('en-IN')}/mo</div>
              </div>
            </div>

            <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-3">
              <div className="text-xs font-semibold text-amber-700 mb-1">Problem</div>
              <p className="text-xs text-amber-900">{rec.problem}</p>
            </div>
            <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-3">
              <div className="text-xs font-semibold text-blue-700 mb-1">Recommended Action</div>
              <p className="text-xs text-blue-900">{rec.action}</p>
            </div>

            <div className="flex items-center justify-between">
              <ImpactBadge impact={rec.performanceImpact} />
              <div className="flex gap-2">
                <button
                  onClick={() => navigate(`/simulator?resource=${rec.resourceId}`)}
                  className="text-xs bg-slate-100 hover:bg-slate-200 text-slate-700 px-3 py-1.5 rounded-lg font-medium transition-colors flex items-center gap-1"
                >
                  <Star className="w-3 h-3" /> Simulate
                </button>
                {rec.status === 'New' && (
                  <button
                    onClick={() => handleRequestApproval(rec.id)}
                    className="text-xs bg-green-600 hover:bg-green-700 text-white px-3 py-1.5 rounded-lg font-semibold transition-colors flex items-center gap-1"
                  >
                    <CheckCircle className="w-3 h-3" /> Request Approval
                  </button>
                )}
                {rec.status === 'Submitted' && (
                  <button
                    onClick={() => navigate('/approvals')}
                    className="text-xs bg-yellow-100 text-yellow-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1"
                  >
                    Pending Approval <ArrowRight className="w-3 h-3" />
                  </button>
                )}
                {rec.status === 'Approved' && (
                  <span className="text-xs bg-green-100 text-green-700 px-3 py-1.5 rounded-lg font-medium flex items-center gap-1">
                    <CheckCircle className="w-3 h-3" /> Approved (Demo)
                  </span>
                )}
              </div>
            </div>
          </Card>
        ))}
        {filtered.length === 0 && (
          <div className="text-center py-12 text-slate-500">No recommendations match your filter.</div>
        )}
      </div>
    </div>
  );
}
