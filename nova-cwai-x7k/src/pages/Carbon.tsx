import { Leaf } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { ProviderBadge, Card, DemoBanner } from '@/components/ui';
import { formatCarbon, formatEnergy } from '@/utils/formatters';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Cell, Legend } from 'recharts';

export default function CarbonPage() {
  const { resources } = useStore();

  const totalEnergy = resources.reduce((s, r) => s + r.energyUsage, 0);
  const totalCarbon = resources.reduce((s, r) => s + r.carbonImpact, 0);
  const totalReduction = resources.reduce((s, r) => s + r.carbonReduction, 0);
  const totalSaving = resources.reduce((s, r) => s + r.monthlySaving, 0);

  const topImpact = [...resources].sort((a, b) => b.carbonReduction - a.carbonReduction).slice(0, 10);

  // Provider carbon data
  const providerData = (['AWS', 'Azure', 'GCP'] as const).map(p => {
    const filtered = resources.filter(r => r.provider === p);
    return {
      name: p,
      energy: Math.round(filtered.reduce((s, r) => s + r.energyUsage, 0)),
      carbon: Math.round(filtered.reduce((s, r) => s + r.carbonImpact, 0) * 10) / 10,
      reduction: Math.round(filtered.reduce((s, r) => s + r.carbonReduction, 0) * 10) / 10,
    };
  });

  // Cost vs carbon chart
  const costCarbonData = topImpact.map(r => ({
    name: r.name.length > 12 ? r.name.slice(0, 12) + '…' : r.name,
    saving: r.monthlySaving,
    carbonReduction: Math.round(r.carbonReduction * 10) / 10,
  }));

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="All carbon values are ESTIMATED / SIMULATED for demo purposes. Not real measurements." />

      {/* Disclaimer */}
      <div className="bg-green-50 border border-green-200 rounded-xl p-4 flex items-start gap-3">
        <Leaf className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
        <div>
          <div className="text-sm font-semibold text-green-800">Carbon Estimates — Demo Only</div>
          <p className="text-xs text-green-700 mt-1">
            Carbon values are calculated using simulated energy consumption ratios. These are illustrative estimates
            to demonstrate potential carbon reduction from cloud optimization. Actual values would require real energy
            consumption data from cloud providers.
          </p>
        </div>
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-blue-700">{Math.round(totalEnergy)} kWh</div>
          <div className="text-xs font-medium text-slate-600 mt-1">Est. Monthly Energy</div>
        </div>
        <div className="bg-red-50 border border-red-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-red-600">{Math.round(totalCarbon)} kg</div>
          <div className="text-xs font-medium text-slate-600 mt-1">Est. Monthly CO₂e</div>
        </div>
        <div className="bg-green-50 border border-green-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-green-600">{Math.round(totalReduction)} kg</div>
          <div className="text-xs font-medium text-slate-600 mt-1">Est. Reduction Potential</div>
        </div>
        <div className="bg-purple-50 border border-purple-200 rounded-xl p-4 text-center">
          <div className="text-2xl font-bold text-purple-600">{Math.round(totalReduction / totalCarbon * 100)}%</div>
          <div className="text-xs font-medium text-slate-600 mt-1">Est. Reduction %</div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {/* Provider breakdown */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Carbon by Provider (Estimated)</h3>
          <div className="h-48 mb-4">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 10 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="carbon" name="Carbon (kg CO₂e)" fill="#ef4444" radius={[4, 4, 0, 0]} />
                <Bar dataKey="reduction" name="Reduction Potential" fill="#22c55e" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
          <div className="space-y-2">
            {providerData.map(p => (
              <div key={p.name} className="flex items-center justify-between p-2 bg-slate-50 rounded-lg">
                <ProviderBadge provider={p.name as any} size="sm" />
                <div className="text-xs text-slate-600">{p.energy} kWh/mo</div>
                <div className="text-xs font-semibold text-red-600">{p.carbon} kg CO₂e</div>
                <div className="text-xs font-semibold text-green-600">-{p.reduction} kg</div>
              </div>
            ))}
          </div>
        </Card>

        {/* Cost vs Carbon savings */}
        <Card className="p-5">
          <h3 className="text-sm font-semibold text-slate-900 mb-4">Cost Saving vs Carbon Reduction (Estimated)</h3>
          <div className="h-64">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={costCarbonData} layout="vertical" margin={{ left: 80 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis type="number" tick={{ fontSize: 10 }} />
                <YAxis type="category" dataKey="name" tick={{ fontSize: 10 }} width={80} />
                <Tooltip />
                <Legend />
                <Bar dataKey="carbonReduction" name="CO₂e (kg/mo)" fill="#22c55e" radius={[0, 4, 4, 0]} />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Resource table */}
      <Card className="p-5">
        <h3 className="text-sm font-semibold text-slate-900 mb-4">Resource Carbon Impact (Estimated, Top 10 by Reduction Potential)</h3>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100 bg-slate-50">
                {['Resource', 'Provider', 'Monthly Cost', 'Est. Energy (kWh)', 'Est. CO₂e (kg)', 'Optimized Cost', 'Est. CO₂e Reduction', 'Monthly Saving'].map(h => (
                  <th key={h} className="px-3 py-2 text-left text-xs font-semibold text-slate-500 uppercase tracking-wide whitespace-nowrap">{h}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {topImpact.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50">
                  <td className="px-3 py-2.5 font-semibold text-slate-900 whitespace-nowrap">{r.name}</td>
                  <td className="px-3 py-2.5"><ProviderBadge provider={r.provider} size="sm" /></td>
                  <td className="px-3 py-2.5 text-slate-900">₹{r.monthlyCost.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 text-blue-600">{formatEnergy(r.energyUsage)}</td>
                  <td className="px-3 py-2.5 text-red-600">{formatCarbon(r.carbonImpact)}</td>
                  <td className="px-3 py-2.5 text-green-600">₹{r.optimizedCost.toLocaleString('en-IN')}</td>
                  <td className="px-3 py-2.5 font-semibold text-green-600">-{formatCarbon(r.carbonReduction)}</td>
                  <td className="px-3 py-2.5 font-semibold text-blue-600">₹{r.monthlySaving.toLocaleString('en-IN')}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="mt-3 text-xs text-slate-400 italic">
          * Energy and carbon values are estimates using simulated ratios. Actual values require real cloud provider energy data.
        </div>
      </Card>
    </div>
  );
}
