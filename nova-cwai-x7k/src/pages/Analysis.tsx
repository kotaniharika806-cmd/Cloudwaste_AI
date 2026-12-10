import { useState, useEffect } from 'react';
import { Brain, CheckCircle, AlertTriangle, Zap } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { StatusBadge, ProviderBadge, WasteScoreBadge, Card, DemoBanner, ProgressBar } from '@/components/ui';
import { generateExplanation } from '@/services/wasteAnalyzer';
import { useNavigate } from 'react-router-dom';

const ANALYSIS_STEPS = [
  { label: 'Scanning resources...', detail: 'Connecting to simulated cloud inventory' },
  { label: 'Analyzing utilization...', detail: 'CPU, memory, and storage metrics' },
  { label: 'Calculating waste scores...', detail: 'Applying explainable scoring algorithm' },
  { label: 'Evaluating optimization opportunities...', detail: 'Cross-referencing cost and utilization' },
  { label: 'Predicting future waste...', detail: 'Trend analysis on 7-day history' },
  { label: 'Generating recommendations...', detail: 'Creating actionable optimization plan' },
];

export default function AnalysisPage() {
  const { resources, isAnalyzing, isAnalyzed, startAnalysis, completeAnalysis } = useStore();
  const navigate = useNavigate();
  const [currentStep, setCurrentStep] = useState(-1);
  const [analysisProgress, setAnalysisProgress] = useState(0);
  const [localAnalyzing, setLocalAnalyzing] = useState(false);

  const highWaste = resources.filter(r => r.wasteScore >= 61);
  const underused = resources.filter(r => r.wasteScore >= 31 && r.wasteScore < 61);
  const totalWaste = resources.filter(r => r.wasteScore >= 61).reduce((s, r) => s + r.monthlySaving, 0);
  const potentialSaving = resources.reduce((s, r) => s + r.monthlySaving, 0);

  const runAnalysis = async () => {
    if (localAnalyzing) return;
    setLocalAnalyzing(true);
    setCurrentStep(0);
    setAnalysisProgress(0);
    startAnalysis();

    for (let i = 0; i < ANALYSIS_STEPS.length; i++) {
      setCurrentStep(i);
      setAnalysisProgress(Math.round(((i + 1) / ANALYSIS_STEPS.length) * 100));
      await delay(600);
    }
    completeAnalysis();
    setLocalAnalyzing(false);
  };

  function delay(ms: number) {
    return new Promise(resolve => setTimeout(resolve, ms));
  }

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="AI analysis uses deterministic algorithms — no external LLM required." />

      {/* Header card */}
      <Card className="p-6">
        <div className="flex items-center gap-4 mb-4">
          <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center">
            <Brain className="w-7 h-7 text-blue-600" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900">AI Analysis Center</h2>
            <p className="text-sm text-slate-500">Explainable waste detection using deterministic rule-based algorithms</p>
          </div>
        </div>
        <div className="flex gap-3">
          <button
            onClick={runAnalysis}
            disabled={localAnalyzing}
            className="flex items-center gap-2 bg-blue-600 hover:bg-blue-700 disabled:bg-blue-300 text-white px-5 py-2.5 rounded-lg font-semibold text-sm transition-colors"
          >
            {localAnalyzing ? (
              <>
                <div className="w-4 h-4 border-2 border-white/30 border-t-white rounded-full animate-spin" />
                Analyzing...
              </>
            ) : (
              <>
                <Brain className="w-4 h-4" />
                Run AI Analysis
              </>
            )}
          </button>
          {isAnalyzed && !localAnalyzing && (
            <div className="flex items-center gap-2 px-3 py-2 bg-green-50 border border-green-200 rounded-lg text-sm text-green-700 font-medium">
              <CheckCircle className="w-4 h-4" />
              Analysis Complete
            </div>
          )}
        </div>
      </Card>

      {/* Analysis progress */}
      {(localAnalyzing || (isAnalyzed && currentStep >= 0)) && (
        <Card className="p-6">
          <div className="flex items-center justify-between mb-4">
            <h3 className="text-sm font-semibold text-slate-900">
              {localAnalyzing ? 'Analysis in progress...' : 'Analysis Complete'}
            </h3>
            <span className="text-sm font-semibold text-blue-600">{analysisProgress}%</span>
          </div>
          <ProgressBar value={analysisProgress} color="bg-blue-500" />
          <div className="mt-4 space-y-2">
            {ANALYSIS_STEPS.map((step, i) => (
              <div key={i} className={`flex items-center gap-3 py-1.5 px-3 rounded-lg text-sm transition-all ${
                i < currentStep ? 'text-green-700' :
                i === currentStep ? 'text-blue-700 bg-blue-50 border border-blue-100' :
                'text-slate-400'
              }`}>
                {i < currentStep ? (
                  <CheckCircle className="w-4 h-4 text-green-500 flex-shrink-0" />
                ) : i === currentStep ? (
                  <div className="w-4 h-4 border-2 border-blue-500 border-t-transparent rounded-full animate-spin flex-shrink-0" />
                ) : (
                  <div className="w-4 h-4 border-2 border-slate-200 rounded-full flex-shrink-0" />
                )}
                <div>
                  <span className="font-medium">{step.label}</span>
                  {i === currentStep && <span className="text-xs text-slate-500 ml-2">{step.detail}</span>}
                </div>
              </div>
            ))}
          </div>
        </Card>
      )}

      {/* Results */}
      {isAnalyzed && (
        <>
          {/* Summary */}
          <div className="grid grid-cols-2 md:grid-cols-5 gap-3">
            {[
              { label: 'Resources Analyzed', value: resources.length.toString(), color: 'text-blue-600 bg-blue-50' },
              { label: 'High-Waste', value: highWaste.length.toString(), color: 'text-red-600 bg-red-50' },
              { label: 'Underutilized', value: underused.length.toString(), color: 'text-yellow-600 bg-yellow-50' },
              { label: 'Estimated Waste', value: `₹${Math.round(totalWaste / 1000)}K`, color: 'text-orange-600 bg-orange-50' },
              { label: 'Potential Savings', value: `₹${Math.round(potentialSaving / 1000)}K`, color: 'text-green-600 bg-green-50' },
            ].map(s => (
              <div key={s.label} className={`rounded-xl border border-slate-200 p-4 ${s.color.split(' ')[1]} text-center`}>
                <div className={`text-2xl font-bold ${s.color.split(' ')[0]}`}>{s.value}</div>
                <div className="text-xs font-medium text-slate-600 mt-1">{s.label}</div>
              </div>
            ))}
          </div>

          {/* High waste resources */}
          <Card className="p-5">
            <div className="flex items-center gap-2 mb-4">
              <AlertTriangle className="w-4 h-4 text-red-500" />
              <h3 className="text-sm font-semibold text-slate-900">High-Waste Resources Detected</h3>
            </div>
            <div className="space-y-4">
              {highWaste.map(r => {
                const explanation = generateExplanation(
                  r.name, r.cpuUtilization, r.memoryUtilization, r.runningHours,
                  r.monthlyCost, r.wasteScore, r.recommendation
                );
                return (
                  <div key={r.id} className="border border-red-100 bg-red-50/30 rounded-xl p-4">
                    <div className="flex items-center justify-between mb-3">
                      <div className="flex items-center gap-3">
                        <div>
                          <div className="flex items-center gap-2">
                            <span className="font-bold text-slate-900 text-sm">{r.name}</span>
                            {r.name === 'EC2-SERVER-03' && (
                              <span className="text-xs bg-blue-100 text-blue-700 px-1.5 py-0.5 rounded-full">Demo</span>
                            )}
                          </div>
                          <div className="flex items-center gap-2 mt-0.5">
                            <ProviderBadge provider={r.provider} size="sm" />
                            <span className="text-xs text-slate-500">{r.type}</span>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-3">
                        <WasteScoreBadge score={r.wasteScore} showLabel />
                        <StatusBadge status={r.status} size="sm" />
                      </div>
                    </div>

                    {/* Metrics */}
                    <div className="grid grid-cols-4 gap-3 mb-3">
                      <div className="text-center">
                        <div className="text-xs text-slate-500">CPU</div>
                        <div className="text-base font-bold text-red-600">{r.cpuUtilization}%</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500">Memory</div>
                        <div className="text-base font-bold text-red-600">{r.memoryUtilization}%</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500">Monthly Cost</div>
                        <div className="text-base font-bold text-slate-900">₹{r.monthlyCost.toLocaleString('en-IN')}</div>
                      </div>
                      <div className="text-center">
                        <div className="text-xs text-slate-500">Potential Saving</div>
                        <div className="text-base font-bold text-green-600">₹{r.monthlySaving.toLocaleString('en-IN')}</div>
                      </div>
                    </div>

                    {/* Explanation */}
                    <div className="bg-blue-50 border border-blue-100 rounded-lg p-3 mb-3">
                      <div className="text-xs font-semibold text-blue-700 uppercase tracking-wide mb-1 flex items-center gap-1">
                        <Zap className="w-3 h-3" /> AI Explanation
                      </div>
                      <p className="text-xs text-blue-900">{explanation}</p>
                    </div>

                    {/* Factor bars */}
                    <div className="grid grid-cols-2 gap-2 mb-3">
                      <ProgressBar value={r.cpuUtilization} label={`CPU: ${r.cpuUtilization}%`} showValue />
                      <ProgressBar value={r.memoryUtilization} label={`Memory: ${r.memoryUtilization}%`} showValue />
                    </div>

                    <div className="flex gap-2">
                      <button
                        onClick={() => navigate(`/simulator?resource=${r.id}`)}
                        className="text-xs bg-blue-600 text-white px-3 py-1.5 rounded-lg hover:bg-blue-700 font-semibold transition-colors"
                      >
                        Simulate Optimization
                      </button>
                      <button
                        onClick={() => navigate('/recommendations')}
                        className="text-xs border border-slate-200 text-slate-700 px-3 py-1.5 rounded-lg hover:bg-slate-50 font-medium transition-colors"
                      >
                        View Recommendation
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          </Card>

          {/* Underutilized resources */}
          {underused.length > 0 && (
            <Card className="p-5">
              <h3 className="text-sm font-semibold text-slate-900 mb-4">Underutilized Resources</h3>
              <div className="space-y-2">
                {underused.map(r => (
                  <div key={r.id} className="flex items-center justify-between p-3 bg-yellow-50/50 border border-yellow-100 rounded-lg">
                    <div className="flex items-center gap-3">
                      <ProviderBadge provider={r.provider} size="sm" />
                      <span className="text-sm font-semibold text-slate-900">{r.name}</span>
                      <span className="text-xs text-slate-500">{r.type}</span>
                    </div>
                    <div className="flex items-center gap-4">
                      <span className="text-sm text-slate-600">CPU: <strong>{r.cpuUtilization}%</strong></span>
                      <WasteScoreBadge score={r.wasteScore} showLabel />
                      <StatusBadge status={r.status} size="sm" />
                    </div>
                  </div>
                ))}
              </div>
            </Card>
          )}
        </>
      )}
    </div>
  );
}
