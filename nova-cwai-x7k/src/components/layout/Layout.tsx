import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import {
  LayoutDashboard, Server, Brain, TrendingUp, Sliders, Star,
  Box, Leaf, CheckCircle, Activity, Settings, ChevronLeft,
  ChevronRight, Menu, X, Zap, AlertCircle
} from 'lucide-react';
import { useStore } from '@/store/useStore';
import ToastContainer from '@/components/ui/ToastContainer';

const MAIN_NAV = [
  { label: 'Dashboard', path: '/dashboard', icon: LayoutDashboard },
  { label: 'Resources', path: '/resources', icon: Server },
  { label: 'AI Analysis', path: '/analysis', icon: Brain },
  { label: 'Predictions', path: '/predictions', icon: TrendingUp },
  { label: 'What-If Simulator', path: '/simulator', icon: Sliders },
  { label: 'Recommendations', path: '/recommendations', icon: Star },
  { label: '3D / AR View', path: '/visualization', icon: Box },
  { label: 'Carbon Impact', path: '/carbon', icon: Leaf },
];

const MGMT_NAV = [
  { label: 'Approval Center', path: '/approvals', icon: CheckCircle },
  { label: 'Activity Log', path: '/activity', icon: Activity },
  { label: 'Settings', path: '/settings', icon: Settings },
];

interface LayoutProps {
  children: React.ReactNode;
}

export default function Layout({ children }: LayoutProps) {
  const [mobileOpen, setMobileOpen] = useState(false);
  const { sidebarCollapsed, toggleSidebar, loadDemoData, approvals } = useStore();
  const location = useLocation();

  const pendingCount = approvals.filter(a => a.status === 'Pending').length;

  const getPageTitle = () => {
    const path = location.pathname;
    if (path === '/dashboard') return 'Dashboard';
    if (path === '/resources') return 'Resources';
    if (path === '/analysis') return 'AI Analysis Center';
    if (path === '/predictions') return 'Predictive Waste';
    if (path === '/simulator') return 'What-If Simulator';
    if (path === '/recommendations') return 'Recommendations';
    if (path === '/visualization') return '3D / AR Infrastructure';
    if (path === '/carbon') return 'Carbon Impact';
    if (path === '/approvals') return 'Approval Center';
    if (path === '/activity') return 'Activity Log';
    if (path === '/settings') return 'Settings';
    return 'CloudWaste AI';
  };

  const SidebarContent = () => (
    <div className="flex flex-col h-full">
      {/* Logo */}
      <div className={`flex items-center gap-3 px-4 py-4 border-b border-slate-200 ${sidebarCollapsed ? 'justify-center px-2' : ''}`}>
        <div className="w-8 h-8 bg-blue-600 rounded-lg flex items-center justify-center flex-shrink-0">
          <Zap className="w-5 h-5 text-white" />
        </div>
        {!sidebarCollapsed && (
          <div>
            <div className="font-bold text-slate-900 text-sm leading-tight">CloudWaste AI</div>
            <div className="text-xs text-slate-500 leading-tight">Cloud Optimizer</div>
          </div>
        )}
        {!sidebarCollapsed && (
          <button
            onClick={toggleSidebar}
            className="ml-auto p-1 rounded hover:bg-slate-100 text-slate-400 hidden lg:flex"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
        )}
      </div>

      {/* Load Demo Button */}
      {!sidebarCollapsed && (
        <div className="px-3 py-3 border-b border-slate-200">
          <button
            onClick={loadDemoData}
            className="w-full bg-blue-600 hover:bg-blue-700 text-white text-xs font-semibold px-3 py-2 rounded-lg transition-colors flex items-center justify-center gap-2"
          >
            <Zap className="w-3 h-3" />
            Load Hackathon Demo
          </button>
        </div>
      )}

      {/* Navigation */}
      <nav className="flex-1 overflow-y-auto py-3 px-2">
        {/* Main section */}
        {!sidebarCollapsed && (
          <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1">Main</div>
        )}
        {MAIN_NAV.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-2 py-2 rounded-lg mb-0.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              } ${sidebarCollapsed ? 'justify-center px-2' : ''}`
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            <item.icon className="w-4 h-4 flex-shrink-0" />
            {!sidebarCollapsed && <span>{item.label}</span>}
          </NavLink>
        ))}

        {/* Management section */}
        {!sidebarCollapsed && (
          <div className="px-2 py-1 text-xs font-semibold text-slate-400 uppercase tracking-wider mb-1 mt-4">Management</div>
        )}
        {!sidebarCollapsed && <div className="border-t border-slate-100 my-2" />}
        {MGMT_NAV.map(item => (
          <NavLink
            key={item.path}
            to={item.path}
            onClick={() => setMobileOpen(false)}
            className={({ isActive }) =>
              `flex items-center gap-3 px-2 py-2 rounded-lg mb-0.5 text-sm font-medium transition-colors ${
                isActive
                  ? 'bg-blue-50 text-blue-700 border border-blue-100'
                  : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900'
              } ${sidebarCollapsed ? 'justify-center px-2' : ''}`
            }
            title={sidebarCollapsed ? item.label : undefined}
          >
            <div className="relative flex-shrink-0">
              <item.icon className="w-4 h-4" />
              {item.path === '/approvals' && pendingCount > 0 && (
                <span className="absolute -top-1 -right-1 w-3 h-3 bg-red-500 rounded-full text-white text-[8px] flex items-center justify-center font-bold">
                  {pendingCount}
                </span>
              )}
            </div>
            {!sidebarCollapsed && (
              <span className="flex items-center gap-1">
                {item.label}
                {item.path === '/approvals' && pendingCount > 0 && (
                  <span className="ml-auto bg-red-100 text-red-600 text-xs px-1.5 py-0.5 rounded-full font-semibold">
                    {pendingCount}
                  </span>
                )}
              </span>
            )}
          </NavLink>
        ))}
      </nav>

      {/* Collapsed expand button */}
      {sidebarCollapsed && (
        <div className="px-2 py-3 border-t border-slate-200">
          <button
            onClick={toggleSidebar}
            className="w-full p-2 rounded hover:bg-slate-100 text-slate-400 flex justify-center"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Demo badge */}
      {!sidebarCollapsed && (
        <div className="px-3 py-3 border-t border-slate-200">
          <div className="flex items-center gap-2 px-2 py-1.5 bg-amber-50 border border-amber-200 rounded-lg">
            <AlertCircle className="w-3 h-3 text-amber-500 flex-shrink-0" />
            <span className="text-xs text-amber-700 font-medium">Demo Mode — No real changes</span>
          </div>
        </div>
      )}
    </div>
  );

  return (
    <div className="flex h-screen bg-slate-50 overflow-hidden">
      {/* Desktop Sidebar */}
      <aside
        className={`hidden lg:flex flex-col bg-white border-r border-slate-200 transition-all duration-200 flex-shrink-0 ${
          sidebarCollapsed ? 'w-14' : 'w-56'
        }`}
      >
        <SidebarContent />
      </aside>

      {/* Mobile Sidebar Overlay */}
      {mobileOpen && (
        <div className="lg:hidden fixed inset-0 z-50 flex">
          <div className="fixed inset-0 bg-black/40" onClick={() => setMobileOpen(false)} />
          <aside className="relative w-56 bg-white border-r border-slate-200 flex flex-col z-10">
            <SidebarContent />
          </aside>
        </div>
      )}

      {/* Main content */}
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        {/* Top Header */}
        <header className="bg-white border-b border-slate-200 px-4 py-3 flex items-center gap-3 flex-shrink-0">
          {/* Mobile menu button */}
          <button
            onClick={() => setMobileOpen(true)}
            className="lg:hidden p-1.5 rounded hover:bg-slate-100 text-slate-500"
          >
            <Menu className="w-5 h-5" />
          </button>

          <div className="flex items-center gap-2 flex-1 min-w-0">
            <h1 className="text-base font-semibold text-slate-900 truncate">{getPageTitle()}</h1>
          </div>

          <div className="flex items-center gap-2 flex-shrink-0">
            {/* Demo badge */}
            <div className="hidden sm:flex items-center gap-1.5 px-2.5 py-1 bg-blue-50 border border-blue-200 rounded-full">
              <div className="w-1.5 h-1.5 bg-blue-500 rounded-full animate-pulse" />
              <span className="text-xs font-medium text-blue-700">Demo Mode</span>
            </div>

            {/* Badge */}
            <div className="hidden md:flex items-center gap-1 px-2.5 py-1 bg-slate-900 text-white rounded-full text-xs font-semibold">
              <Zap className="w-3 h-3" />
              AI recommends. Humans approve.
            </div>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 overflow-y-auto">
          {children}
        </main>
      </div>

      {/* Toast notifications */}
      <ToastContainer />
    </div>
  );
}
