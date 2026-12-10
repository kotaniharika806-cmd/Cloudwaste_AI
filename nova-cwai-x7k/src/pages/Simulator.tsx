import { useState, useMemo } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { Sliders, ArrowRight, CheckCircle } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ProviderBadge, WasteScoreBadge, ImpactBadge, Card, DemoBanner } from '@/components/ui';
import { generateSimulationScenarios, getPerformanceDescription } from '@/services/simulationEngine';
import type { SimulationScenario } from '@/types';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell } from 'recharts';

export default function SimulatorPage() {
  const { resources, addApproval, addActivity, addToast } = useStore();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();

  const defaultId = searchParams.get('resource') ?? resources.find(r => r.name === 'EC2-SERVER-03')?.id ?? resources[0]?.id;
  const [selectedId, setSelectedId] = useState<string>(defaultId);
  const [selectedScenario, setSelectedScenario] = useState<SimulationScenario | null>(null);
  const [simulated, setSimulated] = useState(false);

  const resource = resources.find(r => r.id === selectedId);
  const scenarios = useMemo(() => resource ? generateSimulationScenarios(resource) : [], [resource]);

  const currentScenario = selectedScenario ?? scenarios[2]; // Default: Keep Current
  const resizeScenario = scenarios[0];
  const scheduledScenario = scenarios[1];

  const handleSimulate = (scenario: SimulationScenario) => {
    setSelectedScenario(scenario);
    setSimulated(true);
    addToast(`Simulation complete: ${scenario.label}`, 'success');
    addActivity({
      type: 'simulation',
      title: `What-If simulation: ${resource?.name}`,
      description: `${scenario.label} — Monthly: ₹${scenario.monthlyCost.toLocaleString('en-IN')} (saving ₹${scenario.monthlySaving.toLocaleString('en-IN')}/mo)`,
      resourceId: resource?.id,
      resourceName: resource?.name,
      amount: scenario.monthlySaving,
    });
  };

  const handleRequestApproval = () => {
    if (!resource || !selectedScenario || selectedScenario.id === 'keep') return;
    addApproval({
      id: `APR-${Date.now()}`,
      resourceId: resource.id,
      resourceName: resource.name,
      provider: resource.provider,
      actionType: selectedScenario.id === 'resize' ? 'Resize' : 'Scheduled Shutdown',
      currentConfig: resource.vcpus ? `${resource.vcpus} vCPU / ${resource.ramGB ?? 'N/A'} GB RAM` : 'Current config',
      proposedConfig: selectedScenario.config,
      monthlySaving: selectedScenario.monthlySaving,
      annualSaving: selectedScenario.annualSaving,
      performanceImpact: selectedScenario.performanceImpact,
      status: 'Pending',
      requestedAt: new Date().toISOString(),
      requestedBy: 'What-If Simulator',
    });
    navigate('/approvals');
  };

  const chartData = resource && resizeScenario && scheduledScenario ? [
    { name: 'Current', cost: resource.monthlyCost, color: '#ef4444' },
    { name: 'Resize', cost: resizeScenario.monthlyCost, color: '#3b82f6' },
    { name: 'Scheduled', cost: scheduledScenario.monthlyCost, color: '#f97316' },
    { name: 'Keep Current', cost: resource.monthlyCost, color: '#94a3b8' },
  ] : [];

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="All simulations are estimates. No real cloud changes are made." />

      <div className="grid grid-cols-1 lg:grid-cols-4 gap-4">
        {/* Resource selector */}
        <Card className="p-4 lg:col-span-1">
          <h3 className="text-sm font-semibold text-slate-900 mb-3">Select Resource</h3>
          <div className="mb-3">
            <select
              value={selectedId}
              onChange={e => { setSelectedId(e.target.value); setSelectedScenario(null); setSimulated(false); }}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              {resources.filter(r => r.wasteScore >= 31).map(r => (
                <option key={r.id} value={r.id}>{r.name}</option>
              ))}
            </select>
          </div>
          {resource && (
            <div className="space-y-2 text-sm">
              <div className="flex justify-between">
                <span className="text-slate-500">Provider</span>
                <ProviderBadge provider={resource.provider} size="sm" />
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Type</span>
                <span className="font-medium">{resource.type}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">CPU</span>
                <span className="font-medium text-red-600">{resource.cpuUtilization}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Memory</span>
                <span className="font-medium text-red-600">{resource.memoryUtilization}%</span>
              </div>
              <div className="flex justify-between">
                <span className="text-slate-500">Waste Score</span>
                <WasteScoreBadge score={resource.wasteScore} showLabel />
              </div>
              {resource.vcpus && (
                <div className="pt-2 border-t border-slate-100">
                  <div className="text-xs font-semibold text-slate-500 uppercase mb-1">Current Config</div>
                  <div className="text-xs text-slate-700">{resource.vcpus} vCPU / {resource.ramGB} GB RAM</div>
                  <div className="text-base font-bold text-slate-900 mt-1">₹{resource.monthlyCost.toLocaleString('en-IN')}<span className="text-xs font-normal text-slate-500">/mo</span></div>
                </div>
              )}
            </div>
          )}
        </Card>

        {/* Scenarios */}
        <div className="lg:col-span-3 space-y-4">
          {/* Current baseline */}
          {resource && (
            <div className="bg-slate-50 border border-slate-200 rounded-xl p-4">
              <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Current Configuration (Baseline)</div>
              <div className="flex items-center justify-between">
                <div>
                  <div className="text-lg font-bold text-slate-900">₹{resource.monthlyCost.toLocaleString('en-IN')}<span className="text-sm font-normal text-slate-500">/month</span></div>
                  {resource.vcpus && <div className="text-sm text-slate-600">{resource.vcpus} vCPU / {resource.ramGB} GB RAM · {resource.runningHours >= 168 ? '24/7' : `${resource.runningHours}h/wk`}</div>}
                </div>
                <div className="text-right">
                  <div className="text-sm text-slate-500">Annual cost</div>
                  <div className="text-lg font-bold text-red-600">₹{(resource.monthlyCost * 12).toLocaleString('en-IN')}</div>
                </div>
              </div>
            </div>
          )}

          {/* Scenario options */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {scenarios.map(scenario => {
              const isSelected = selectedScenario?.id === scenario.id;
              const isKeep = scenario.id === 'keep';
              return (
                <div
                  key={scenario.id}
                  className={`rounded-xl border-2 p-4 transition-all cursor-pointer ${
                    isSelected
                      ? 'border-blue-500 bg-blue-50 shadow-md'
                      : isKeep
                      ? 'border-slate-200 bg-white opacity-70'
                      : 'border-slate-200 bg-white hover:border-blue-300 hover:shadow-sm'
                  }`}
                  onClick={() => setSelectedScenario(scenario)}
                >
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-bold text-slate-500 uppercase tracking-wide">
                      {scenario.id === 'resize' ? 'Option A' : scenario.id === 'scheduled' ? 'Option B' : 'Option C'}
                    </span>
                    {isSelected && <CheckCircle className="w-4 h-4 text-blue-600" />}
                  </div>
                  <div className="text-sm font-semibold text-slate-900 mb-1">
                    {scenario.id === 'resize' ? 'Resize Instance' :
                     scenario.id === 'scheduled' ? 'Scheduled Shutdown' : 'Keep Current'}
                  </div>
                  <div className="text-xs text-slate-500 mb-3">{scenario.config}</div>

                  <div className="text-xl font-bold text-slate-900">
                    ₹{scenario.monthlyCost.toLocaleString('en-IN')}
                    <span className="text-xs font-normal text-slate-500">/mo</span>
                  </div>

                  {scenario.monthlySaving > 0 && (
                    <div className="mt-1 text-sm font-semibold text-green-600">
                      Save ₹{scenario.monthlySaving.toLocaleString('en-IN')}/mo
                    </div>
                  )}

                  <div className="mt-2">
                    <ImpactBadge impact={scenario.performanceImpact} />
                  </div>

                  {!isKeep && (
                    <button
                      onClick={e => { e.stopPropagation(); handleSimulate(scenario); }}
                      className="mt-3 w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold py-1.5 rounded-lg transition-colors"
                    >
                      Simulate
                    </button>
                  )}
                </div>
              );
            })}
          </div>

          {/* Simulation results */}
          {simulated && selectedScenario && resource && selectedScenario.id !== 'keep' && (
            <Card className="p-5">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle className="w-5 h-5 text-green-600" />
                <h3 className="text-sm font-bold text-slate-900">Simulation Results</h3>
              </div>

              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-5">
                <div className="bg-red-50 rounded-lg p-3 text-center">
                  <div className="text-xs text-slate-500 mb-1">Current Cost</div>
                  <div className="text-lg font-bold text-red-600">₹{resource.monthlyCost.toLocaleString('en-IN')}</div>
                </div>
                <div className="flex items-center justify-center">
                  <ArrowRight className="w-6 h-6 text-slate-400" />
                </div>
                <div className="bg-green-50 rounded-lg p-3 text-center">
                  <div className="text-xs text-slate-500 mb-1">Optimized Cost</div>
                  <div className="text-lg font-bold text-green-600">₹{selectedScenario.monthlyCost.toLocaleString('en-IN')}</div>
                </div>
                <div className="bg-blue-50 rounded-lg p-3 text-center">
                  <div className="text-xs text-slate-500 mb-1">Monthly Saving</div>
                  <div className="text-lg font-bold text-blue-600">₹{selectedScenario.monthlySaving.toLocaleString('en-IN')}</div>
                </div>
              </div>

              <div className="grid grid-cols-3 gap-3 mb-5">
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-xs text-slate-500 mb-1">Annual Saving</div>
                  <div className="text-base font-bold text-slate-900">₹{selectedScenario.annualSaving.toLocaleString('en-IN')}</div>
                </div>
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-xs text-slate-500 mb-1">Performance Impact</div>
                  <ImpactBadge impact={selectedScenario.performanceImpact} />
                </div>
                <div className="text-center p-3 bg-slate-50 rounded-lg">
                  <div className="text-xs text-slate-500 mb-1">Risk Level</div>
                  <span className={`text-sm font-semibold ${selectedScenario.riskLevel === 'Low' ? 'text-green-600' : selectedScenario.riskLevel === 'Medium' ? 'text-yellow-600' : 'text-red-600'}`}>
                    {selectedScenario.riskLevel} Risk
                  </span>
                </div>
              </div>

              <div className="bg-slate-50 rounded-lg p-3 text-sm text-slate-700 mb-5">
                <strong>Performance Assessment: </strong>{getPerformanceDescription(selectedScenario.performanceImpact)}
                <span className="block text-xs text-slate-400 mt-1">
                  Estimated impact is based on simulated resource utilization and workload assumptions.
                </span>
              </div>

              {/* Before/after chart */}
              <div className="h-48 mb-4">
                <div className="text-xs font-semibold text-slate-500 uppercase tracking-wide mb-2">Cost Comparison</div>
                <ResponsiveContainer width="100%" height="100%">
                  <BarChart data={chartData} barSize={40}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis dataKey="name" tick={{ fontSize: 11 }} />
                    <YAxis tick={{ fontSize: 10 }} tickFormatter={v => `₹${Math.round(v/1000)}K`} />
                    <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Monthly Cost']} />
                    <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
                      {chartData.map((d, i) => <Cell key={i} fill={d.color} />)}
                    </Bar>
                  </BarChart>
                </ResponsiveContainer>
              </div>

              <DemoBanner />

              <div className="flex gap-3 mt-4">
                <button
                  onClick={handleRequestApproval}
                  className="flex-1 bg-green-600 hover:bg-green-700 text-white px-4 py-2.5 rounded-lg font-semibold text-sm transition-colors"
                >
                  Request Approval
                </button>
                <button
                  onClick={() => navigate('/approvals')}
                  className="px-4 py-2.5 border border-slate-200 text-slate-700 rounded-lg font-medium text-sm hover:bg-slate-50"
                >
                  View Approvals
                </button>
              </div>
            </Card>
          )}
        </div>
      </div>
    </div>
  );
}
