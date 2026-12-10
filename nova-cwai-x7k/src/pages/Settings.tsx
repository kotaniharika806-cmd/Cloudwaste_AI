import { useState } from 'react';
import { Settings, Shield, Cloud } from 'lucide-react';
import { useStore } from '@/store/useStore';
import { Card, DemoBanner } from '@/components/ui';

export default function SettingsPage() {
  const { settings, updateSettings } = useStore();
  const [local, setLocal] = useState({ ...settings });

  const handleSave = () => {
    updateSettings(local);
  };

  return (
    <div className="p-6 space-y-6">
      <DemoBanner message="Real cloud credentials are NOT required. CloudWaste AI operates in demo mode." />

      {/* Waste Score Thresholds */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Settings className="w-5 h-5 text-slate-600" />
          <h2 className="text-sm font-semibold text-slate-900">Waste Score Thresholds</h2>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {[
            { key: 'criticalWasteThreshold' as const, label: 'Critical Waste (≥)', color: 'border-red-300 focus:ring-red-500' },
            { key: 'highWasteThreshold' as const, label: 'High Waste (≥)', color: 'border-orange-300 focus:ring-orange-500' },
            { key: 'underutilizedThreshold' as const, label: 'Underutilized (≥)', color: 'border-yellow-300 focus:ring-yellow-500' },
          ].map(({ key, label, color }) => (
            <div key={key}>
              <label className="block text-xs font-medium text-slate-600 mb-1">{label}</label>
              <div className="flex items-center gap-2">
                <input
                  type="number"
                  min={0}
                  max={100}
                  value={local[key]}
                  onChange={e => setLocal(prev => ({ ...prev, [key]: Number(e.target.value) }))}
                  className={`w-full px-3 py-2 text-sm border ${color} rounded-lg focus:outline-none focus:ring-2`}
                />
                <span className="text-xs text-slate-500">/100</span>
              </div>
            </div>
          ))}
        </div>
        <div className="mt-3 text-xs text-slate-500">
          Default: Critical ≥ 81, High ≥ 61, Underutilized ≥ 31
        </div>
      </Card>

      {/* Analysis Settings */}
      <Card className="p-5">
        <h2 className="text-sm font-semibold text-slate-900 mb-4">Analysis Settings</h2>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Prediction Period (days)</label>
            <select
              value={local.predictionPeriodDays}
              onChange={e => setLocal(prev => ({ ...prev, predictionPeriodDays: Number(e.target.value) }))}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
            >
              <option value={7}>7 days</option>
              <option value={14}>14 days</option>
              <option value={30}>30 days</option>
            </select>
          </div>
          <div>
            <label className="block text-xs font-medium text-slate-600 mb-1">Currency</label>
            <select
              value={local.currency}
              className="w-full px-3 py-2 text-sm border border-slate-200 rounded-lg bg-slate-50"
              disabled
            >
              <option value="INR">INR ₹</option>
            </select>
          </div>
        </div>

        {/* Toggles */}
        <div className="mt-4 space-y-3">
          {[
            { key: 'carbonEstimationEnabled' as const, label: 'Carbon Estimation', desc: 'Show estimated carbon impact' },
            { key: 'demoMode' as const, label: 'Demo Mode', desc: 'Use simulated data (required for this demo)' },
          ].map(({ key, label, desc }) => (
            <div key={key} className="flex items-center justify-between p-3 bg-slate-50 rounded-lg">
              <div>
                <div className="text-sm font-medium text-slate-900">{label}</div>
                <div className="text-xs text-slate-500">{desc}</div>
              </div>
              <button
                onClick={() => setLocal(prev => ({ ...prev, [key]: !prev[key] }))}
                className={`w-11 h-6 rounded-full transition-colors ${local[key] ? 'bg-blue-600' : 'bg-slate-300'}`}
              >
                <div className={`w-4 h-4 bg-white rounded-full shadow transition-transform mx-1 ${local[key] ? 'translate-x-5' : 'translate-x-0'}`} />
              </button>
            </div>
          ))}
        </div>
      </Card>

      {/* Cloud Integrations */}
      <Card className="p-5">
        <div className="flex items-center gap-2 mb-4">
          <Cloud className="w-5 h-5 text-slate-600" />
          <h2 className="text-sm font-semibold text-slate-900">Cloud Integrations</h2>
        </div>
        <div className="bg-amber-50 border border-amber-200 rounded-lg p-3 mb-4 flex items-start gap-2">
          <Shield className="w-4 h-4 text-amber-600 flex-shrink-0 mt-0.5" />
          <p className="text-xs text-amber-800">
            <strong>No cloud credentials required.</strong> CloudWaste AI operates in Demo Mode using simulated data.
            Real cloud integration is disabled for this hackathon prototype. All optimization actions are simulated.
          </p>
        </div>
        <div className="space-y-3">
          {(['AWS', 'Azure', 'GCP'] as const).map(provider => (
            <div key={provider} className="flex items-center justify-between p-3 border border-slate-200 rounded-lg">
              <div className="flex items-center gap-3">
                <div className={`w-8 h-8 rounded-lg flex items-center justify-center text-xs font-bold text-white ${
                  provider === 'AWS' ? 'bg-orange-500' : provider === 'Azure' ? 'bg-blue-500' : 'bg-green-500'
                }`}>
                  {provider[0]}
                </div>
                <div>
                  <div className="text-sm font-semibold text-slate-900">{provider}</div>
                  <div className="text-xs text-slate-500">No credentials required</div>
                </div>
              </div>
              <span className="text-xs bg-blue-100 text-blue-700 px-2 py-1 rounded-full font-semibold">Demo Only</span>
            </div>
          ))}
        </div>
      </Card>

      {/* Save button */}
      <div className="flex justify-end">
        <button
          onClick={handleSave}
          className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-2.5 rounded-lg font-semibold text-sm transition-colors"
        >
          Save Settings
        </button>
      </div>
    </div>
  );
}
