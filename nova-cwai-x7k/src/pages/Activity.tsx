import { useStore } from '@/store/useStore';
import { Brain, AlertTriangle, Star, Sliders, CheckCircle, XCircle, Activity, Zap, TrendingUp } from 'lucide-react';
import { Card } from '@/components/ui';
import { formatDateTime } from '@/utils/formatters';

const typeConfig = {
  analysis: { icon: Brain, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Analysis' },
  detection: { icon: AlertTriangle, color: 'text-red-600', bg: 'bg-red-100', label: 'Detection' },
  recommendation: { icon: Star, color: 'text-amber-600', bg: 'bg-amber-100', label: 'Recommendation' },
  simulation: { icon: Sliders, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Simulation' },
  approval_request: { icon: Activity, color: 'text-orange-600', bg: 'bg-orange-100', label: 'Approval Request' },
  approval: { icon: CheckCircle, color: 'text-green-600', bg: 'bg-green-100', label: 'Approved' },
  rejection: { icon: XCircle, color: 'text-red-600', bg: 'bg-red-100', label: 'Rejected' },
  demo: { icon: Zap, color: 'text-blue-600', bg: 'bg-blue-100', label: 'Demo' },
  prediction: { icon: TrendingUp, color: 'text-purple-600', bg: 'bg-purple-100', label: 'Prediction' },
};

export default function ActivityPage() {
  const { activityLog } = useStore();

  return (
    <div className="p-6 space-y-4">
      <div className="flex items-center justify-between">
        <div className="text-sm text-slate-500">{activityLog.length} events recorded</div>
      </div>

      <Card>
        <div className="divide-y divide-slate-100">
          {activityLog.map((entry, i) => {
            const config = typeConfig[entry.type] ?? typeConfig.demo;
            const Icon = config.icon;
            return (
              <div key={entry.id} className="flex items-start gap-4 p-4 hover:bg-slate-50 transition-colors">
                {/* Timeline indicator */}
                <div className="flex flex-col items-center flex-shrink-0">
                  <div className={`w-8 h-8 rounded-full ${config.bg} flex items-center justify-center`}>
                    <Icon className={`w-4 h-4 ${config.color}`} />
                  </div>
                  {i < activityLog.length - 1 && (
                    <div className="w-0.5 bg-slate-100 flex-1 mt-1 min-h-4" />
                  )}
                </div>

                {/* Content */}
                <div className="flex-1 min-w-0">
                  <div className="flex items-center gap-2 mb-0.5">
                    <span className="text-sm font-semibold text-slate-900">{entry.title}</span>
                    <span className={`text-xs px-1.5 py-0.5 rounded-full font-medium ${config.bg} ${config.color}`}>
                      {config.label}
                    </span>
                    {entry.amount && entry.amount > 0 && (
                      <span className="text-xs font-semibold text-green-600 bg-green-50 px-1.5 py-0.5 rounded-full">
                        ₹{entry.amount.toLocaleString('en-IN')}
                      </span>
                    )}
                  </div>
                  <p className="text-xs text-slate-500">{entry.description}</p>
                  {entry.resourceName && (
                    <div className="text-xs text-blue-600 mt-0.5 font-medium">→ {entry.resourceName}</div>
                  )}
                </div>

                {/* Timestamp */}
                <div className="text-xs text-slate-400 flex-shrink-0 text-right">
                  <div>{formatDateTime(entry.timestamp)}</div>
                </div>
              </div>
            );
          })}
        </div>
      </Card>

      {activityLog.length === 0 && (
        <div className="text-center py-16 text-slate-400">
          <Activity className="w-12 h-12 mx-auto mb-2 opacity-30" />
          <div className="text-sm">No activity yet. Run an analysis to get started.</div>
        </div>
      )}
    </div>
  );
}
