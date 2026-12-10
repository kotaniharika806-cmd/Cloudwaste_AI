import { useState } from 'react';
import { TrendingUp, TrendingDown, Minus } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusBadge, ProviderBadge, WasteScoreBadge, Card, DemoBanner } from '@/components/ui';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, ReferenceLine } from 'recharts';

export default function PredictionsPage() {
  const { resources } = useStore();
  const [selectedId, setSelectedId] = useState<string>(resources.find(r => r.prediction.trend === 'Degrading')?.id ?? resources[0]?.id);

  const atRisk = resources
    .filter(r => r.prediction.predictedStatus === 'High Waste' || r.prediction.predictedStatus === 'Critical Waste')
    .sort((a, b) => b.prediction.confidence - a.prediction.confidence);

  const degrading = resources.filter(r => r.prediction.trend === 'Degrading');
  const stable = resources.filter(r => r.prediction.trend === 'Stable');
  const improving = resources.filter(r => r.prediction.trend === 'Improving');

  const selectedResource = resources.find(r => r.id === selectedId);

  const buildChartData = (r: typeof resources[0]) => {
    const hist = r.historicalUsage.map(d => ({ date: d.date.slice(5), cpu: d.cpu, memory: d.memory, type: 'historical' }));
    const proj = r.prediction.projectedData.map(d => ({ date: d.date.slice(5), cpuProj: d.cpu, memProj: d.memory, type: 'projected' }));
    // Merge: hist has cpu/memory, proj has cpuProj/memProj
    return [...hist, ...proj];
  };

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="Predictions are based on simulated trend data — not real ML models." />

      {/* Summary stats */}
      <div className="grid grid-cols-3 gap-4">
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <TrendingDown className="w-6 h-6 text-red-500 mx-auto mb-1" />
          <div className="text-2xl font-bold text-red-600">{degrading.length}</div>
          <div className="text-xs font-medium text-slate-600">Degrading Trend</div>
        </div>
        <div className="bg-slate-50 border border-slate-200 rounded-xl p-4 text-center">
          <Minus className="w-6 h-6 text-slate-500 mx-auto mb-1" />
          <div className="text-2xl font-bold text-slate-600">{stable.length}</div>
          <div className="text-xs font-medium text-slate-600">Stable</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <TrendingUp className="w-6 h-6 text-green-500 mx-auto mb-1" />
          <div className="text-2xl font-bold text-green-600">{improving.length}</div>
          <div className="text-xs font-medium text-slate-600">Improving</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* At-risk resources list */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Resources At Risk</h3>
          <div className="space-y-2">
            {atRisk.map(r => (
              <button
                key={r.id}
                onClick={() => setSelectedId(r.id)}
                className={`w-full text-left p-3 rounded-xl border transition-all ${
                  selectedId === r.id
                    ? 'border-blue-300 bg-blue-50'
                    : 'border-slate-200 hover:border-slate-300 hover:bg-slate-50'
                }`}
              >
                <div className="flex items-center justify-between mb-1">
                  <span className="font-semibold text-sm text-slate-900">{r.name}</span>
                  <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                    r.prediction.confidence >= 80 ? 'bg-red-100 text-red-700' : 'bg-orange-100 text-orange-700'
                  }`}>
                    {r.prediction.confidence}%
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <ProviderBadge provider={r.provider} size="sm" />
                  <span className={`text-xs font-medium flex items-center gap-1 ${
                    r.prediction.trend === 'Degrading' ? 'text-red-600' :
                    r.prediction.trend === 'Improving' ? 'text-green-600' : 'text-slate-500'
                  }`}>
                    {r.prediction.trend === 'Degrading' ? <TrendingDown className="w-3 h-3" /> :
                     r.prediction.trend === 'Improving' ? <TrendingUp className="w-3 h-3" /> :
                     <Minus className="w-3 h-3" />}
                    {r.prediction.trend}
                  </span>
                </div>
                <div className="flex items-center gap-2 mt-1.5">
                  <StatusBadge status={r.prediction.currentStatus} size="sm" />
                  <span className="text-xs text-slate-400">→</span>
                  <StatusBadge status={r.prediction.predictedStatus} size="sm" />
                </div>
              </button>
            ))}
            {atRisk.length === 0 && (
              <div className="text-sm text-slate-500 text-center py-8">No at-risk resources detected.</div>
            )}
          </div>
        </Card>

        {/* Detail chart */}
        <Card className="p-5 lg:col-span-2">
          {selectedResource ? (
            <>
              <div className="flex items-center justify-between mb-4">
                <div>
                  <div className="flex items-center gap-2">
                    <h3 className="text-sm font-bold text-slate-900">{selectedResource.name}</h3>
                    <ProviderBadge provider={selectedResource.provider} size="sm" />
                  </div>
                  <div className="flex items-center gap-3 mt-1">
                    <span className="text-xs text-slate-500">Current:</span>
                    <StatusBadge status={selectedResource.prediction.currentStatus} size="sm" />
                    <span className="text-xs text-slate-500">→ Predicted:</span>
                    <StatusBadge status={selectedResource.prediction.predictedStatus} size="sm" />
                    <span className={`text-xs font-bold px-2 py-0.5 rounded-full ${
                      selectedResource.prediction.confidence >= 80
                        ? 'bg-red-100 text-red-700'
                        : 'bg-yellow-100 text-yellow-700'
                    }`}>
                      {selectedResource.prediction.confidence}% confidence
                    </span>
                  </div>
                </div>
                <WasteScoreBadge score={selectedResource.wasteScore} showLabel />
              </div>

              {/* Prediction reason */}
              <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-4 text-sm text-blue-800">
                <strong>AI Prediction: </strong>{selectedResource.prediction.reason}
              </div>

              {/* Chart */}
              <div className="h-56">
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={buildChartData(selectedResource)}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                    <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} tickFormatter={v => `${v}%`} />
                    <Tooltip formatter={(v, name) => [`${Number(v).toFixed(1)}%`, name]} />
                    <ReferenceLine x={selectedResource.historicalUsage[6]?.date.slice(5)} stroke="#94a3b8" strokeDasharray="4 4" label={{ value: 'Today', fontSize: 10 }} />
                    <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" connectNulls />
                    <Line type="monotone" dataKey="memory" stroke="#a855f7" strokeWidth={2} dot={false} name="Memory %" connectNulls />
                    <Line type="monotone" dataKey="cpuProj" stroke="#3b82f6" strokeWidth={2} strokeDasharray="5 5" dot={false} name="CPU Projected" connectNulls />
                    <Line type="monotone" dataKey="memProj" stroke="#a855f7" strokeWidth={2} strokeDasharray="5 5" dot={false} name="Mem Projected" connectNulls />
                  </LineChart>
                </ResponsiveContainer>
              </div>
              <div className="flex items-center gap-4 mt-2 text-xs text-slate-500">
                <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-blue-500 inline-block" /> Historical CPU</span>
                <span className="flex items-center gap-1"><span className="w-4 h-0.5 bg-purple-500 inline-block" /> Historical Memory</span>
                <span className="flex items-center gap-1"><span className="w-4 border-t-2 border-dashed border-blue-500 inline-block" /> Projected CPU</span>
              </div>
            </>
          ) : (
            <div className="flex items-center justify-center h-48 text-slate-400">
              Select a resource to view prediction details
            </div>
          )}
        </Card>
      </div>

      {/* All resources prediction table */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">All Resources — Prediction Summary</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['Resource', 'Provider', 'Current Status', 'Predicted Status', 'Confidence', 'Trend', 'Reason'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {resources.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="px-3 py-2 font-semibold text-slate-900 whitespace-nowrap">{r.name}</td>
                  <td className="px-3 py-2"><ProviderBadge provider={r.provider} size="sm" /></td>
                  <td className="px-3 py-2"><StatusBadge status={r.prediction.currentStatus} size="sm" /></td>
                  <td className="px-3 py-2"><StatusBadge status={r.prediction.predictedStatus} size="sm" /></td>
                  <td className="px-3 py-2">
                    <span className={`text-xs font-bold ${r.prediction.confidence >= 80 ? 'text-red-600' : r.prediction.confidence >= 60 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {r.prediction.confidence}%
                    </span>
                  </td>
                  <td className="px-3 py-2">
                    <span className={`flex items-center gap-1 text-xs font-medium ${
                      r.prediction.trend === 'Degrading' ? 'text-red-600' :
                      r.prediction.trend === 'Improving' ? 'text-green-600' : 'text-slate-500'
                    }`}>
                      {r.prediction.trend === 'Degrading' ? <TrendingDown className="w-3 h-3" /> :
                       r.prediction.trend === 'Improving' ? <TrendingUp className="w-3 h-3" /> :
                       <Minus className="w-3 h-3" />}
                      {r.prediction.trend}
                    </span>
                  </td>
                  <td className="px-3 py-2 text-xs text-slate-500 max-w-xs truncate">{r.prediction.reason}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>
    </div>
  );
}
