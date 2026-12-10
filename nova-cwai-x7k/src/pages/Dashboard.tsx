import { useNavigate } from 'react-router-dom';
import { Brain, Box, Zap, DollarSign, AlertTriangle, TrendingUp, Activity, ArrowRight, Server } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { MetricCard, AnimatedCounter, Card } from '@/components/ui';
import { StatusBadge, ProviderBadge, WasteScoreBadge } from '@/components/ui';
import { formatINRFull } from '@/utils/formatters';
import { PROVIDER_COLORS } from '@/utils/constants';
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell } from 'recharts';

export default function DashboardPage() {
  const navigate = useNavigate();
  const { resources, loadDemoData, isAnalyzed, completeAnalysis, isAnalyzing, startAnalysis } = useStore();

  // Compute stats
  const totalSpend = resources.reduce((s, r) => s + r.monthlyCost, 0);
  const totalWaste = resources.filter(r => r.wasteScore >= 61).reduce((s, r) => s + r.monthlySaving, 0);
  const potentialSaving = resources.reduce((s, r) => s + r.monthlySaving, 0);
  const efficiency = totalSpend > 0 ? Math.round(((totalSpend - potentialSaving) / totalSpend) * 100) : 100;
  const highWaste = resources.filter(r => r.wasteScore >= 61);
  const underused = resources.filter(r => r.wasteScore >= 31 && r.wasteScore < 61);
  const efficient = resources.filter(r => r.wasteScore < 31);

  // Provider breakdown
  const providers = ['AWS', 'Azure', 'GCP'] as const;
  const providerData = providers.map(p => ({
    name: p,
    resources: resources.filter(r => r.provider === p).length,
    cost: resources.filter(r => r.provider === p).reduce((s, r) => s + r.monthlyCost, 0),
    saving: resources.filter(r => r.provider === p).reduce((s, r) => s + r.monthlySaving, 0),
    color: PROVIDER_COLORS[p],
  }));

  // Waste chart data
  const wasteChartData = [
    { name: 'Critical/High', value: highWaste.length, color: '#ef4444' },
    { name: 'Underutilized', value: underused.length, color: '#eab308' },
    { name: 'Efficient', value: efficient.length, color: '#22c55e' },
  ];

  // Top 5 wasteful resources
  const topWasteful = [...resources].sort((a, b) => b.wasteScore - a.wasteScore).slice(0, 5);

  const handleAnalyze = async () => {
    if (isAnalyzing) return;
    startAnalysis();
    // Simulate analysis delay
    setTimeout(() => {
      completeAnalysis();
    }, 3500);
    navigate('/analysis');
  };

  return (
    <div className="p-6 space-y-6">
      {/* Hero Section */}
      <div className="bg-gradient-to-br from-slate-900 via-blue-950 to-slate-900 rounded-2xl p-8 text-white relative overflow-hidden">
        <div className="absolute inset-0 opacity-10">
          <div className="absolute top-0 right-0 w-80 h-80 bg-blue-400 rounded-full -translate-y-1/2 translate-x-1/2" />
          <div className="absolute bottom-0 left-0 w-60 h-60 bg-indigo-400 rounded-full translate-y-1/2 -translate-x-1/2" />
        </div>
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-2">
            <div className="w-8 h-8 bg-blue-500 rounded-lg flex items-center justify-center">
              <Zap className="w-5 h-5" />
            </div>
            <span className="text-blue-300 text-sm font-semibold tracking-wide uppercase">CloudWaste AI</span>
          </div>
          <h1 className="text-3xl font-bold mb-2">Turn cloud waste into measurable savings.</h1>
          <p className="text-slate-300 text-sm max-w-2xl mb-6">
            Analyze multi-cloud infrastructure, understand why resources are inefficient, predict future waste,
            and simulate optimization before approving changes.
          </p>
          <div className="flex flex-wrap gap-3">
            <button
              onClick={handleAnalyze}
              className="flex items-center gap-2 bg-blue-600 hover:bg-blue-500 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors"
            >
              <Brain className="w-4 h-4" />
              AI ANALYZE
            </button>
            <button
              onClick={() => navigate('/visualization')}
              className="flex items-center gap-2 bg-white/10 hover:bg-white/20 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors border border-white/20"
            >
              <Box className="w-4 h-4" />
              3D / AR VIEW
            </button>
            <button
              onClick={loadDemoData}
              className="flex items-center gap-2 bg-green-600 hover:bg-green-500 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors"
            >
              <Zap className="w-4 h-4" />
              LOAD DEMO DATA
            </button>
          </div>
          <div className="mt-4 inline-flex items-center gap-2 px-3 py-1.5 bg-white/10 rounded-full text-xs font-semibold border border-white/20">
            <Zap className="w-3 h-3 text-yellow-400" />
            AI recommends. Humans approve.
          </div>
        </div>
      </div>

      {/* Summary Metrics */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <MetricCard
          label="Monthly Spend"
          value={`₹${Math.round(totalSpend / 1000)}K`}
          subtext={formatINRFull(totalSpend)}
          icon={<DollarSign className="w-5 h-5" />}
          color="blue"
        />
        <MetricCard
          label="Waste Detected"
          value={`₹${Math.round(totalWaste / 1000)}K`}
          subtext={`${resources.filter(r => r.wasteScore >= 61).length} high-waste resources`}
          icon={<AlertTriangle className="w-5 h-5" />}
          color="red"
        />
        <MetricCard
          label="Possible Saving"
          value={`₹${Math.round(potentialSaving / 1000)}K`}
          subtext="per month if all recommendations applied"
          icon={<TrendingUp className="w-5 h-5" />}
          color="green"
        />
        <MetricCard
          label="Cloud Efficiency"
          value={`${efficiency}/100`}
          subtext={efficiency >= 80 ? 'Good' : efficiency >= 60 ? 'Needs attention' : 'Critical'}
          icon={<Activity className="w-5 h-5" />}
          color={efficiency >= 80 ? 'green' : efficiency >= 60 ? 'orange' : 'red'}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Resource Health */}
        <Card className="p-5">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Resource Health</h2>
            <span className="text-xs text-slate-500">{resources.length} total</span>
          </div>

          <div className="space-y-3">
            <button
              onClick={() => navigate('/resources?status=High+Waste')}
              className="w-full flex items-center justify-between p-3 bg-red-50 border border-red-200 rounded-lg hover:bg-red-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-red-500 rounded-full" />
                <span className="text-sm font-semibold text-red-700">HIGH WASTE</span>
              </div>
              <span className="text-2xl font-bold text-red-600">{highWaste.length}</span>
            </button>
            <button
              onClick={() => navigate('/resources?status=Underutilized')}
              className="w-full flex items-center justify-between p-3 bg-yellow-50 border border-yellow-200 rounded-lg hover:bg-yellow-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-yellow-500 rounded-full" />
                <span className="text-sm font-semibold text-yellow-700">UNDERUSED</span>
              </div>
              <span className="text-2xl font-bold text-yellow-600">{underused.length}</span>
            </button>
            <button
              onClick={() => navigate('/resources?status=Efficient')}
              className="w-full flex items-center justify-between p-3 bg-green-50 border border-green-200 rounded-lg hover:bg-green-100 transition-colors"
            >
              <div className="flex items-center gap-2">
                <div className="w-2.5 h-2.5 bg-green-500 rounded-full" />
                <span className="text-sm font-semibold text-green-700">EFFICIENT</span>
              </div>
              <span className="text-2xl font-bold text-green-600">{efficient.length}</span>
            </button>
          </div>

          {/* Pie chart */}
          <div className="mt-4 h-32">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie data={wasteChartData} cx="50%" cy="50%" innerRadius={30} outerRadius={55} dataKey="value" stroke="none">
                  {wasteChartData.map((entry, i) => (
                    <Cell key={i} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip formatter={(v) => [`${v} resources`]} />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </Card>

        {/* Multi-Cloud Overview */}
        <Card className="p-5 lg:col-span-2">
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-sm font-semibold text-slate-900">Multi-Cloud Overview</h2>
            <button onClick={() => navigate('/resources')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
              View all <ArrowRight className="w-3 h-3" />
            </button>
          </div>

          <div className="grid grid-cols-3 gap-3 mb-4">
            {providerData.map(p => (
              <button
                key={p.name}
                onClick={() => navigate(`/resources?provider=${p.name}`)}
                className="p-3 rounded-lg border border-slate-200 hover:border-slate-300 hover:shadow-sm transition-all text-left"
              >
                <div className="flex items-center justify-between mb-2">
                  <ProviderBadge provider={p.name as any} size="sm" />
                  <span className="text-xs text-slate-400">{p.resources} resources</span>
                </div>
                <div className="text-base font-bold text-slate-900">₹{Math.round(p.cost / 1000)}K</div>
                <div className="text-xs text-green-600 font-medium">Save ₹{Math.round(p.saving / 1000)}K</div>
              </button>
            ))}
          </div>

          {/* Bar chart */}
          <div className="h-36">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={providerData} barSize={32}>
                <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                <XAxis dataKey="name" tick={{ fontSize: 11, fill: '#64748b' }} />
                <YAxis tick={{ fontSize: 10, fill: '#94a3b8' }} tickFormatter={v => `₹${Math.round(v/1000)}K`} />
                <Tooltip formatter={(v: number) => [`₹${v.toLocaleString('en-IN')}`, 'Monthly Cost']} />
                <Bar dataKey="cost" radius={[4, 4, 0, 0]}>
                  {providerData.map((p, i) => <Cell key={i} fill={p.color} />)}
                </Bar>
              </BarChart>
            </ResponsiveContainer>
          </div>
        </Card>
      </div>

      {/* Top Wasteful Resources */}
      <Card className="p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-sm font-semibold text-slate-900">Top Wasteful Resources</h2>
          <button onClick={() => navigate('/resources')} className="text-xs text-blue-600 hover:underline flex items-center gap-1">
            View all resources <ArrowRight className="w-3 h-3" />
          </button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-slate-100">
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Resource</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Provider</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">CPU</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">RAM</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Monthly Cost</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Waste Score</th>
                <th className="text-left py-2 text-xs font-semibold text-slate-500 uppercase tracking-wide">Status</th>
                <th className="py-2" />
              </tr>
            </thead>
            <tbody>
              {topWasteful.map(r => (
                <tr key={r.id} className="border-b border-slate-50 hover:bg-slate-50 transition-colors">
                  <td className="py-2.5 font-semibold text-slate-900 flex items-center gap-2">
                    <Server className="w-3.5 h-3.5 text-slate-400 flex-shrink-0" />
                    {r.name}
                    {r.name === 'EC2-SERVER-03' && (
                      <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full font-semibold">Demo</span>
                    )}
                  </td>
                  <td className="py-2.5"><ProviderBadge provider={r.provider} size="sm" /></td>
                  <td className="py-2.5 text-slate-700">{r.cpuUtilization}%</td>
                  <td className="py-2.5 text-slate-700">{r.memoryUtilization}%</td>
                  <td className="py-2.5 font-semibold text-slate-900">₹{r.monthlyCost.toLocaleString('en-IN')}</td>
                  <td className="py-2.5"><WasteScoreBadge score={r.wasteScore} showLabel /></td>
                  <td className="py-2.5"><StatusBadge status={r.status} size="sm" /></td>
                  <td className="py-2.5">
                    <button
                      onClick={() => navigate(`/resources?highlight=${r.id}`)}
                      className="text-blue-600 hover:text-blue-800 text-xs font-medium"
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

      {/* Quick Actions */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        {[
          { label: 'Run AI Analysis', desc: 'Detect & explain waste', path: '/analysis', icon: <Brain className="w-5 h-5" />, color: 'blue' },
          { label: 'Explore Infrastructure', desc: 'Interactive 3D view', path: '/visualization', icon: <Box className="w-5 h-5" />, color: 'purple' },
          { label: 'View Recommendations', desc: `${resources.filter(r => r.wasteScore >= 31).length} actions ready`, path: '/recommendations', icon: <TrendingUp className="w-5 h-5" />, color: 'green' },
          { label: 'Pending Approvals', desc: 'Review & approve', path: '/approvals', icon: <Activity className="w-5 h-5" />, color: 'orange' },
        ].map(a => (
          <button
            key={a.path}
            onClick={() => navigate(a.path)}
            className="p-4 bg-white rounded-xl border border-slate-200 hover:border-slate-300 hover:shadow-md transition-all text-left group"
          >
            <div className={`w-10 h-10 rounded-lg mb-3 flex items-center justify-center ${
              a.color === 'blue' ? 'bg-blue-100 text-blue-600' :
              a.color === 'purple' ? 'bg-purple-100 text-purple-600' :
              a.color === 'green' ? 'bg-green-100 text-green-600' :
              'bg-orange-100 text-orange-600'
            }`}>
              {a.icon}
            </div>
            <div className="text-sm font-semibold text-slate-900 group-hover:text-blue-700 transition-colors">{a.label}</div>
            <div className="text-xs text-slate-500 mt-0.5">{a.desc}</div>
          </button>
        ))}
      </div>
    </div>
  );
}
