import React, { useState, useMemo, useEffect } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import { Search, Filter, ChevronUp, ChevronDown, X, ArrowRight, Server } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusBadge, ProviderBadge, WasteScoreBadge, WasteScoreRing, ProgressBar, ImpactBadge, DemoBanner, Card } from '@/components/ui';
import { formatINRFull, formatRunningHours } from '@/utils/formatters';
import { generateExplanation } from '@/services/wasteAnalyzer';
import { generateSimulationScenarios } from '@/services/simulationEngine';
import type { Resource } from '@/types';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';

type SortKey = 'name' | 'wasteScore' | 'monthlyCost' | 'cpuUtilization' | 'memoryUtilization';
type SortDir = 'asc' | 'desc';

export default function ResourcesPage() {
  const { resources, addApproval, addActivity, addToast } = useStore();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  const [search, setSearch] = useState('');
  const [providerFilter, setProviderFilter] = useState<string>(searchParams.get('provider') ?? 'All');
  const [statusFilter, setStatusFilter] = useState<string>(searchParams.get('status') ?? 'All');
  const [typeFilter, setTypeFilter] = useState<string>('All');
  const [sortKey, setSortKey] = useState<SortKey>('wasteScore');
  const [sortDir, setSortDir] = useState<SortDir>('desc');
  const [selectedResource, setSelectedResource] = useState<Resource | null>(null);
  const highlightId = searchParams.get('highlight');

  useEffect(() => {
    if (highlightId) {
      const r = resources.find(r => r.id === highlightId);
      if (r) setSelectedResource(r);
    }
  }, [highlightId, resources]);

  const filtered = useMemo(() => {
    return resources
      .filter(r => {
        const matchSearch = r.name.toLowerCase().includes(search.toLowerCase()) ||
          r.provider.toLowerCase().includes(search.toLowerCase()) ||
          r.type.toLowerCase().includes(search.toLowerCase());
        const matchProvider = providerFilter === 'All' || r.provider === providerFilter;
        const matchStatus = statusFilter === 'All' || r.status === statusFilter ||
          (statusFilter === 'High+Waste' && (r.status === 'High Waste' || r.status === 'Critical Waste'));
        const matchType = typeFilter === 'All' || r.type === typeFilter;
        return matchSearch && matchProvider && matchStatus && matchType;
      })
      .sort((a, b) => {
        const aVal = a[sortKey];
        const bVal = b[sortKey];
        if (typeof aVal === 'string' && typeof bVal === 'string') {
          return sortDir === 'asc' ? aVal.localeCompare(bVal) : bVal.localeCompare(aVal);
        }
        return sortDir === 'asc' ? (aVal as number) - (bVal as number) : (bVal as number) - (aVal as number);
      });
  }, [resources, search, providerFilter, statusFilter, typeFilter, sortKey, sortDir]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) setSortDir(d => d === 'asc' ? 'desc' : 'asc');
    else { setSortKey(key); setSortDir('desc'); }
  };

  const SortIcon = ({ k }: { k: SortKey }) => (
    <span className="inline-flex flex-col ml-1">
      {sortKey === k ? (
        sortDir === 'asc' ? <ChevronUp className="w-3 h-3" /> : <ChevronDown className="w-3 h-3" />
      ) : <ChevronDown className="w-3 h-3 opacity-30" />}
    </span>
  );

  const handleRequestApproval = (r: Resource) => {
    const scenarios = generateSimulationScenarios(r);
    const resize = scenarios[0];
    addApproval({
      id: `APR-${Date.now()}`,
      resourceId: r.id,
      resourceName: r.name,
      provider: r.provider,
      actionType: 'Resize',
      currentConfig: r.vcpus ? `${r.vcpus} vCPU / ${r.ramGB ?? 'N/A'} GB RAM` : 'Current config',
      proposedConfig: resize.config,
      monthlySaving: resize.monthlySaving,
      annualSaving: resize.annualSaving,
      performanceImpact: resize.performanceImpact,
      status: 'Pending',
      requestedAt: new Date().toISOString(),
      requestedBy: 'AI Analysis Engine',
    });
  };

  return (
    <div className="p-6 space-y-4">
      {/* Filters */}
      <Card className="p-4">
        <div className="flex flex-wrap gap-3 items-center">
          <div className="relative flex-1 min-w-48">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
            <input
              type="text"
              placeholder="Search resources... (try EC2-SERVER-03)"
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full pl-9 pr-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
            {search && (
              <button onClick={() => setSearch('')} className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-600">
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
          <select value={providerFilter} onChange={e => setProviderFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="All">All Providers</option>
            <option value="AWS">AWS</option>
            <option value="Azure">Azure</option>
            <option value="GCP">GCP</option>
          </select>
          <select value={statusFilter} onChange={e => setStatusFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="All">All Status</option>
            <option value="Critical Waste">Critical Waste</option>
            <option value="High Waste">High Waste</option>
            <option value="Underutilized">Underutilized</option>
            <option value="Efficient">Efficient</option>
          </select>
          <select value={typeFilter} onChange={e => setTypeFilter(e.target.value)}
            className="px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500">
            <option value="All">All Types</option>
            <option value="Compute">Compute</option>
            <option value="Storage">Storage</option>
            <option value="Database">Database</option>
            <option value="Kubernetes">Kubernetes</option>
          </select>
          <div className="text-sm text-slate-500 ml-auto">
            {filtered.length} of {resources.length} resources
          </div>
        </div>
      </Card>

      {/* Table */}
      <Card>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {[
                  { key: 'name' as SortKey, label: 'Resource' },
                  { key: null, label: 'Provider' },
                  { key: null, label: 'Type' },
                  { key: 'cpuUtilization' as SortKey, label: 'CPU' },
                  { key: 'memoryUtilization' as SortKey, label: 'RAM' },
                  { key: null, label: 'Running' },
                  { key: 'monthlyCost' as SortKey, label: 'Monthly Cost' },
                  { key: 'wasteScore' as SortKey, label: 'Waste Score' },
                  { key: null, label: 'Status' },
                  { key: null, label: 'Action' },
                ].map(({ key, label }) => (
                  <th
                    key={label}
                    className={`px-4 py-3 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap ${key ? 'cursor-pointer hover:text-slate-700' : ''}`}
                    onClick={key ? () => handleSort(key) : undefined}
                  >
                    {label}{key && <SortIcon k={key} />}
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {filtered.length === 0 ? (
                <tr>
                  <td colSpan={10} className="text-center py-12 text-slate-500">
                    No resources match your filters.
                  </td>
                </tr>
              ) : filtered.map(r => (
                <tr
                  key={r.id}
                  className={`border-b border-slate-50 hover:bg-blue-50/30 transition-colors cursor-pointer ${r.name === 'EC2-SERVER-03' ? 'bg-orange-50/30' : ''}`}
                  onClick={() => setSelectedResource(r)}
                >
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    {r.name}
                    {r.name === 'EC2-SERVER-03' && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">Demo</span>
                    )}
                  </td>
                  <td className="px-4 py-3"><ProviderBadge provider={r.provider} size="sm" /></td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap">{r.type}</td>
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      <span className={`font-semibold ${r.cpuUtilization < 20 ? 'text-red-600' : r.cpuUtilization < 50 ? 'text-yellow-600' : 'text-green-600'}`}>
                        {r.cpuUtilization}%
                      </span>
                    </div>
                  </td>
                  <td className="px-4 py-3">
                    <span className={`font-semibold ${r.memoryUtilization < 20 ? 'text-red-600' : r.memoryUtilization < 50 ? 'text-yellow-600' : 'text-green-600'}`}>
                      {r.memoryUtilization}%
                    </span>
                  </td>
                  <td className="px-4 py-3 text-slate-600 whitespace-nowrap text-xs">{formatRunningHours(r.runningHours)}</td>
                  <td className="px-4 py-3 font-semibold text-slate-900 whitespace-nowrap">₹{r.monthlyCost.toLocaleString('en-IN')}</td>
                  <td className="px-4 py-3"><WasteScoreBadge score={r.wasteScore} showLabel /></td>
                  <td className="px-4 py-3"><StatusBadge status={r.status} size="sm" /></td>
                  <td className="px-4 py-3">
                    <button
                      onClick={e => { e.stopPropagation(); setSelectedResource(r); }}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium whitespace-nowrap"
                    >
                      Details →
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </Card>

      {/* Resource Detail Modal */}
      {selectedResource && (
        <ResourceDetailModal
          resource={selectedResource}
          onClose={() => setSelectedResource(null)}
          onRequestApproval={() => { handleRequestApproval(selectedResource); setSelectedResource(null); }}
          onSimulate={() => { navigate(`/simulator?resource=${selectedResource.id}`); setSelectedResource(null); }}
        />
      )}
    </div>
  );
}

function ResourceDetailModal({
  resource: r,
  onClose,
  onRequestApproval,
  onSimulate,
}: {
  resource: Resource;
  onClose: () => void;
  onRequestApproval: () => void;
  onSimulate: () => void;
}) {
  const explanation = generateExplanation(
    r.name, r.cpuUtilization, r.memoryUtilization, r.runningHours,
    r.monthlyCost, r.wasteScore, r.recommendation
  );

  const chartData = r.historicalUsage.map(d => ({
    date: d.date.slice(5),
    cpu: d.cpu,
    memory: d.memory,
  }));

  return (
    <div className="fixed inset-0 bg-black/50 z-50 flex items-center justify-center p-4" onClick={onClose}>
      <div className="bg-white rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto" onClick={e => e.stopPropagation()}>
        <div className="p-6">
          {/* Header */}
          <div className="flex items-start justify-between mb-6">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 bg-slate-100 rounded-lg flex items-center justify-center">
                <Server className="w-5 h-5 text-slate-600" />
              </div>
              <div>
                <div className="flex items-center gap-2">
                  <h2 className="text-lg font-bold text-slate-900">{r.name}</h2>
                  {r.name === 'EC2-SERVER-03' && (
                    <span className="text-xs bg-blue-100 text-blue-700 px-2 py-0.5 rounded-full font-semibold">Main Demo Resource</span>
                  )}
                </div>
                <div className="flex items-center gap-2 mt-1">
                  <ProviderBadge provider={r.provider} size="sm" />
                  <span className="text-xs text-slate-500">{r.type} · {r.region}</span>
                </div>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <WasteScoreRing score={r.wasteScore} size={70} />
              <button onClick={onClose} className="p-1.5 rounded-lg hover:bg-slate-100 text-slate-400">
                <X className="w-5 h-5" />
              </button>
            </div>
          </div>

          {/* Metrics grid */}
          <div className="grid grid-cols-3 gap-3 mb-5">
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">CPU Utilization</div>
              <div className={`text-xl font-bold ${r.cpuUtilization < 20 ? 'text-red-600' : 'text-slate-900'}`}>{r.cpuUtilization}%</div>
              <ProgressBar value={r.cpuUtilization} height="h-1.5" />
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Memory Utilization</div>
              <div className={`text-xl font-bold ${r.memoryUtilization < 20 ? 'text-red-600' : 'text-slate-900'}`}>{r.memoryUtilization}%</div>
              <ProgressBar value={r.memoryUtilization} height="h-1.5" />
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Running Hours</div>
              <div className="text-xl font-bold text-slate-900">{r.runningHours >= 168 ? '24/7' : `${r.runningHours}h`}</div>
              <div className="text-xs text-slate-500">per week</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Monthly Cost</div>
              <div className="text-xl font-bold text-slate-900">₹{r.monthlyCost.toLocaleString('en-IN')}</div>
            </div>
            <div className="bg-green-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Potential Saving</div>
              <div className="text-xl font-bold text-green-700">₹{r.monthlySaving.toLocaleString('en-IN')}</div>
              <div className="text-xs text-slate-500">per month</div>
            </div>
            <div className="bg-slate-50 rounded-lg p-3">
              <div className="text-xs text-slate-500 mb-1">Annual Saving</div>
              <div className="text-xl font-bold text-blue-700">₹{r.annualSaving.toLocaleString('en-IN')}</div>
            </div>
          </div>

          {/* AI Explanation */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 mb-5">
            <div className="flex items-center gap-2 mb-2">
              <div className="w-5 h-5 bg-blue-600 rounded flex items-center justify-center">
                <span className="text-white text-xs font-bold">AI</span>
              </div>
              <span className="text-sm font-semibold text-blue-900">WHY IS THIS RESOURCE WASTEFUL?</span>
            </div>
            <p className="text-sm text-blue-800">{explanation}</p>

            {/* Factor bars */}
            <div className="mt-3 space-y-2">
              <ProgressBar value={r.cpuUtilization} label={`CPU Utilization — ${r.cpuUtilization}%`} showValue color="bg-red-500" />
              <ProgressBar value={r.memoryUtilization} label={`Memory Utilization — ${r.memoryUtilization}%`} showValue color="bg-orange-500" />
              <ProgressBar value={Math.round(r.runningHours / 168 * 100)} label={`Running Hours — ${Math.round(r.runningHours / 168 * 100)}%`} showValue color="bg-yellow-500" />
              <ProgressBar value={r.wasteFactors.costEfficiencyScore} label={`Cost Impact — ${r.wasteFactors.costEfficiencyScore}%`} showValue color="bg-blue-500" />
            </div>
          </div>

          {/* Recommendation */}
          <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-5">
            <div className="text-xs font-semibold text-amber-700 uppercase tracking-wide mb-1">Recommendation</div>
            <div className="text-sm font-semibold text-slate-900 mb-1">{r.recommendation}</div>
            <div className="flex items-center gap-3 text-sm">
              <span className="text-slate-600">
                Current: <strong>₹{r.monthlyCost.toLocaleString('en-IN')}/mo</strong>
              </span>
              <ArrowRight className="w-4 h-4 text-slate-400" />
              <span className="text-green-700">
                Optimized: <strong>₹{r.optimizedCost.toLocaleString('en-IN')}/mo</strong>
              </span>
            </div>
            <div className="mt-2">
              <ImpactBadge impact={r.performanceImpact} />
            </div>
          </div>

          {/* Historical chart */}
          <div className="mb-5">
            <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Historical Usage (7 days)</div>
            <div className="h-36">
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                  <XAxis dataKey="date" tick={{ fontSize: 10 }} />
                  <YAxis tick={{ fontSize: 10 }} domain={[0, 100]} />
                  <Tooltip />
                  <Line type="monotone" dataKey="cpu" stroke="#3b82f6" strokeWidth={2} dot={false} name="CPU %" />
                  <Line type="monotone" dataKey="memory" stroke="#a855f7" strokeWidth={2} dot={false} name="Memory %" />
                </LineChart>
              </ResponsiveContainer>
            </div>
          </div>

          <DemoBanner />

          {/* Action buttons */}
          <div className="flex gap-3 mt-5">
            <button
              onClick={onSimulate}
              className="flex-1 bg-blue-600 hover:bg-blue-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors"
            >
              Open What-If Simulator
            </button>
            {r.wasteScore >= 31 && (
              <button
                onClick={onRequestApproval}
                className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors"
              >
                Request Approval
              </button>
            )}
            <button
              onClick={onClose}
              className="px-4 py-2.5 border border-slate-200 rounded-lg text-sm font-medium text-slate-600 hover:bg-slate-50"
            >
              Close
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
