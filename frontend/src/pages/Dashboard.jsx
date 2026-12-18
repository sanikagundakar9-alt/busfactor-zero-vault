import { useEffect, useState } from 'react';
import {
  ShieldAlert,
  Layers,
  BookOpen,
  AlertTriangle,
  Activity,
  Users,
} from 'lucide-react';
import API from '../api';

const riskStyles = {
  orphaned: 'bg-red-500/20 text-red-400 border-red-500/30',
  critical: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export default function Dashboard() {
  const [stats, setStats] = useState(null);
  const [modules, setModules] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [statsRes, modulesRes] = await Promise.all([
          API.get('/analytics/dashboard'),
          API.get('/modules'),
        ]);
        setStats(statsRes.data);
        setModules(modulesRes.data);
      } catch (err) {
        console.error('Failed to load dashboard', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  if (loading) {
    return <div className="p-8 text-slate-400">Loading dashboard metrics...</div>;
  }

  return (
    <div className="space-y-8">
      <div>
        <h2 className="text-2xl font-bold text-white">Risk Overview</h2>
        <p className="text-sm text-slate-400">
          Real-time bus factor health across all services and projects.
        </p>
      </div>

      {/* Stat Cards */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <StatCard
          icon={<Layers className="w-5 h-5 text-indigo-400" />}
          label="Total Modules"
          value={stats?.totalModules ?? 0}
          sub={`${stats?.totalProjects ?? 0} active projects`}
        />
        <StatCard
          icon={<Activity className="w-5 h-5 text-emerald-400" />}
          label="Avg Bus Factor"
          value={stats?.avgBusFactor ?? 0}
          sub="Maintainers per module"
        />
        <StatCard
          icon={<ShieldAlert className="w-5 h-5 text-rose-400" />}
          label="Critical Risk Modules"
          value={(stats?.riskBreakdown?.critical ?? 0) + (stats?.riskBreakdown?.orphaned ?? 0)}
          sub="Score 0 or 1 maintainer"
        />
        <StatCard
          icon={<AlertTriangle className="w-5 h-5 text-amber-400" />}
          label="Danger Zones"
          value={stats?.dangerZones ?? 0}
          sub={`${stats?.totalDocs ?? 0} total knowledge docs`}
        />
      </div>

      {/* Modules Table */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-800 flex items-center justify-between">
          <h3 className="font-semibold text-white">System Modules & Bus Factor Risk</h3>
          <span className="text-xs text-slate-400">Sorted by highest risk first</span>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950/60 text-slate-400 text-xs uppercase">
              <tr>
                <th className="px-6 py-3">Module</th>
                <th className="px-6 py-3">Project</th>
                <th className="px-6 py-3">Maintainers</th>
                <th className="px-6 py-3 text-center">Score</th>
                <th className="px-6 py-3">Risk Level</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-800">
              {modules.map((mod) => (
                <tr key={mod._id} className="hover:bg-slate-800/40 transition">
                  <td className="px-6 py-4">
                    <div className="font-medium text-white">{mod.name}</div>
                    <div className="text-xs text-slate-400">{mod.description}</div>
                  </td>
                  <td className="px-6 py-4 text-slate-300">
                    {mod.projectId?.name || 'N/A'}
                  </td>
                  <td className="px-6 py-4">
                    <div className="flex flex-wrap gap-1.5">
                      {mod.maintainers.map((m) => (
                        <span
                          key={m._id}
                          className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-slate-800 text-slate-200 text-xs"
                        >
                          <Users className="w-3 h-3 text-slate-400" />
                          {m.name}
                        </span>
                      ))}
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center font-bold text-white">
                    {mod.busFactorScore}
                  </td>
                  <td className="px-6 py-4">
                    <span
                      className={`inline-block px-2.5 py-1 rounded-full text-xs font-semibold border uppercase ${
                        riskStyles[mod.riskLevel] || riskStyles.medium
                      }`}
                    >
                      {mod.riskLevel}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}

function StatCard({ icon, label, value, sub }) {
  return (
    <div className="bg-slate-900 border border-slate-800 rounded-2xl p-5">
      <div className="flex items-center justify-between mb-3">
        <span className="text-sm text-slate-400">{label}</span>
        <div className="p-2 bg-slate-950 rounded-lg border border-slate-800">{icon}</div>
      </div>
      <div className="text-3xl font-bold text-white">{value}</div>
      <div className="text-xs text-slate-500 mt-1">{sub}</div>
    </div>
  );
}