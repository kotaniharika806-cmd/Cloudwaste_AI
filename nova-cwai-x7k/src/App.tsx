import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import Layout from '@/components/layout/Layout';
import DashboardPage from '@/pages/Dashboard';
import ResourcesPage from '@/pages/Resources';
import AnalysisPage from '@/pages/Analysis';
import PredictionsPage from '@/pages/Predictions';
import SimulatorPage from '@/pages/Simulator';
import RecommendationsPage from '@/pages/Recommendations';
import VisualizationPage from '@/pages/Visualization';
import CarbonPage from '@/pages/Carbon';
import ApprovalsPage from '@/pages/Approvals';
import ActivityPage from '@/pages/Activity';
import SettingsPage from '@/pages/Settings';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Navigate to="/dashboard" replace />} />
          <Route path="/dashboard" element={<DashboardPage />} />
          <Route path="/resources" element={<ResourcesPage />} />
          <Route path="/analysis" element={<AnalysisPage />} />
          <Route path="/predictions" element={<PredictionsPage />} />
          <Route path="/simulator" element={<SimulatorPage />} />
          <Route path="/recommendations" element={<RecommendationsPage />} />
          <Route path="/visualization" element={<VisualizationPage />} />
          <Route path="/carbon" element={<CarbonPage />} />
          <Route path="/approvals" element={<ApprovalsPage />} />
          <Route path="/activity" element={<ActivityPage />} />
          <Route path="/settings" element={<SettingsPage />} />
          <Route path="*" element={<Navigate to="/dashboard" replace />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
