import { useEffect, useState } from 'react';
import { UserMinus, AlertTriangle, ArrowRight, ShieldAlert } from 'lucide-react';
import API from '../api';

const riskBadge = {
  orphaned: 'bg-red-500/20 text-red-400 border-red-500/30',
  critical: 'bg-rose-500/20 text-rose-400 border-rose-500/30',
  medium: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  low: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export default function ExitSimulator() {
  const [users, setUsers] = useState([]);
  const [selectedUserId, setSelectedUserId] = useState('');
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    API.get('/auth/users').then(({ data }) => {
      setUsers(data);
      if (data.length > 0) setSelectedUserId(data[0]._id);
    });
  }, []);

  const runSimulation = async () => {
    if (!selectedUserId) return;
    setLoading(true);
    try {
      const { data } = await API.get(`/analytics/simulate-exit/${selectedUserId}`);
      setResult(data);
    } catch (err) {
      console.error('Simulation failed', err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold text-white flex items-center gap-2">
          <UserMinus className="w-6 h-6 text-rose-400" />
          Developer Exit Simulator
        </h2>
        <p className="text-sm text-slate-400">
          Simulate what breaks if a key engineer leaves tomorrow.
        </p>
      </div>

      {/* Selector Bar */}
      <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 flex flex-col sm:flex-row gap-4 items-end">
        <div className="flex-1 w-full">
          <label className="block text-sm text-slate-300 mb-2">
            Select Departing Developer
          </label>
          <select
            value={selectedUserId}
            onChange={(e) => setSelectedUserId(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white focus:outline-none focus:border-rose-500"
          >
            {users.map((u) => (
              <option key={u._id} value={u._id}>
                {u.name} — {u.jobTitle} ({u.role})
              </option>
            ))}
          </select>
        </div>

        <button
          onClick={runSimulation}
          disabled={loading}
          className="px-6 py-2.5 bg-rose-600 hover:bg-rose-500 text-white font-semibold rounded-xl transition flex items-center gap-2 disabled:opacity-50"
        >
          <ShieldAlert className="w-4 h-4" />
          {loading ? 'Simulating...' : 'Simulate Exit'}
        </button>
      </div>

      {/* Simulation Results */}
      {result && (
        <div className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <div className="bg-slate-900 border border-slate-800 rounded-xl p-4">
              <div className="text-xs text-slate-400">Affected Modules</div>
              <div className="text-2xl font-bold text-white mt-1">
                {result.totalAffected}
              </div>
            </div>
            <div className="bg-red-500/10 border border-red-500/30 rounded-xl p-4">
              <div className="text-xs text-red-300">Become Orphaned (Score 0)</div>
              <div className="text-2xl font-bold text-red-400 mt-1">
                {result.orphanedCount}
              </div>
            </div>
            <div className="bg-rose-500/10 border border-rose-500/30 rounded-xl p-4">
              <div className="text-xs text-rose-300">Become Critical (Score 1)</div>
              <div className="text-2xl font-bold text-rose-400 mt-1">
                {result.criticalCount}
              </div>
            </div>
          </div>

          <div className="bg-slate-900 border border-slate-800 rounded-2xl overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-800 font-semibold text-white">
              Impact Report for {result.developer.name}
            </div>
            {result.impact.length === 0 ? (
              <div className="p-6 text-slate-400 text-sm">
                This developer is not currently maintaining any modules. Zero impact!
              </div>
            ) : (
              <div className="divide-y divide-slate-800">
                {result.impact.map((item) => (
                  <div
                    key={item._id}
                    className="p-5 flex flex-col sm:flex-row sm:items-center justify-between gap-4"
                  >
                    <div>
                      <div className="font-semibold text-white flex items-center gap-2">
                        {item.newRisk === 'orphaned' && (
                          <AlertTriangle className="w-4 h-4 text-red-400" />
                        )}
                        {item.name}
                      </div>
                      <div className="text-xs text-slate-400 mt-0.5">
                        Project: {item.project} • Remaining:{' '}
                        {item.remainingMaintainers.length > 0
                          ? item.remainingMaintainers.join(', ')
                          : 'NONE (Orphaned!)'}
                      </div>
                    </div>

                    <div className="flex items-center gap-3 text-xs font-semibold">
                      <span
                        className={`px-2.5 py-1 rounded-full border uppercase ${riskBadge[item.currentRisk]}`}
                      >
                        {item.currentRisk} ({item.currentScore})
                      </span>
                      <ArrowRight className="w-4 h-4 text-slate-500" />
                      <span
                        className={`px-2.5 py-1 rounded-full border uppercase ${riskBadge[item.newRisk]}`}
                      >
                        {item.newRisk} ({item.newScore})
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}