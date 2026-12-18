import { useEffect, useState } from 'react';
import {
  ClipboardCheck,
  Plus,
  CheckCircle2,
  Circle,
  ArrowRight,
  Users,
} from 'lucide-react';
import API from '../api';

const statusBadge = {
  pending: 'bg-slate-700/40 text-slate-300 border-slate-600/40',
  in_progress: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  completed: 'bg-emerald-500/20 text-emerald-400 border-emerald-500/30',
};

export default function Handovers() {
  const [handovers, setHandovers] = useState([]);
  const [users, setUsers] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [departingUserId, setDepartingUserId] = useState('');
  const [assignedToId, setAssignedToId] = useState('');
  const [notes, setNotes] = useState('');
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = async () => {
    try {
      const [handoversRes, usersRes] = await Promise.all([
        API.get('/handovers'),
        API.get('/auth/users'),
      ]);
      setHandovers(handoversRes.data);
      setUsers(usersRes.data);
      if (usersRes.data.length >= 2 && !departingUserId) {
        setDepartingUserId(usersRes.data[0]._id);
        setAssignedToId(usersRes.data[1]._id);
      }
    } catch (err) {
      console.error('Failed to load handovers', err);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const handleGenerate = async (e) => {
    e.preventDefault();
    setError('');
    if (departingUserId === assignedToId) {
      setError('Departing developer and replacement cannot be the same person.');
      return;
    }
    try {
      await API.post('/handovers/generate', {
        departingUserId,
        assignedToId,
        notes,
      });
      setNotes('');
      setShowForm(false);
      fetchData();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not generate handover plan.');
    }
  };

  const handleToggleItem = async (handoverId, itemId) => {
    try {
      await API.patch(`/handovers/${handoverId}/items/${itemId}`);
      fetchData();
    } catch (err) {
      console.error('Toggle failed', err);
    }
  };

  if (loading) {
    return <div className="p-8 text-slate-400">Loading handover plans...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <ClipboardCheck className="w-6 h-6 text-emerald-400" />
            Handover Checklists
          </h2>
          <p className="text-sm text-slate-400">
            Auto-generate knowledge transfer plans and track completion in real time.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" />
          Generate Handover
        </button>
      </div>

      {showForm && (
        <form
          onSubmit={handleGenerate}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          {error && (
            <div className="p-3 rounded-lg bg-rose-500/10 border border-rose-500/30 text-rose-300 text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label className="block text-sm text-slate-300 mb-1.5">
                Departing Developer
              </label>
              <select
                value={departingUserId}
                onChange={(e) => setDepartingUserId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} — {u.jobTitle}
                  </option>
                ))}
              </select>
            </div>

            <div>
              <label className="block text-sm text-slate-300 mb-1.5">
                Assign Handover To
              </label>
              <select
                value={assignedToId}
                onChange={(e) => setAssignedToId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
              >
                {users.map((u) => (
                  <option key={u._id} value={u._id}>
                    {u.name} — {u.jobTitle}
                  </option>
                ))}
              </select>
            </div>
          </div>

          <input
            type="text"
            placeholder="Optional notes (e.g., Complete before last working day)"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2.5 text-white text-sm"
          />

          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl"
          >
            Create Checklist
          </button>
        </form>
      )}

      {/* Handover Cards */}
      {handovers.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-2xl p-10 text-center text-slate-400">
          No handover checklists yet. Click <span className="text-white font-medium">Generate Handover</span> to create one!
        </div>
      ) : (
        <div className="space-y-4">
          {handovers.map((h) => {
            const doneCount = h.items.filter((i) => i.isCompleted).length;
            const totalCount = h.items.length;
            const progress = totalCount > 0 ? Math.round((doneCount / totalCount) * 100) : 0;

            return (
              <div
                key={h._id}
                className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
              >
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-white font-semibold">
                    <Users className="w-4 h-4 text-slate-400" />
                    <span>{h.departingUser?.name}</span>
                    <ArrowRight className="w-4 h-4 text-slate-500" />
                    <span className="text-emerald-400">{h.assignedTo?.name}</span>
                  </div>
                  <span
                    className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase ${
                      statusBadge[h.status] || statusBadge.pending
                    }`}
                  >
                    {h.status.replace('_', ' ')} • {progress}%
                  </span>
                </div>

                {/* Progress Bar */}
                <div className="w-full h-2 bg-slate-800 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-emerald-500 transition-all duration-300"
                    style={{ width: `${progress}%` }}
                  />
                </div>

                {h.notes && <p className="text-xs text-slate-400">Note: {h.notes}</p>}

                {/* Checklist Items */}
                <div className="divide-y divide-slate-800 border border-slate-800 rounded-xl overflow-hidden">
                  {h.items.map((item) => (
                    <button
                      key={item._id}
                      onClick={() => handleToggleItem(h._id, item._id)}
                      className="w-full px-4 py-3 flex items-center gap-3 text-left bg-slate-950/50 hover:bg-slate-800/60 transition"
                    >
                      {item.isCompleted ? (
                        <CheckCircle2 className="w-5 h-5 text-emerald-400 shrink-0" />
                      ) : (
                        <Circle className="w-5 h-5 text-slate-500 shrink-0" />
                      )}
                      <div className="flex-1">
                        <div
                          className={`text-sm ${
                            item.isCompleted
                              ? 'line-through text-slate-500'
                              : 'text-slate-200'
                          }`}
                        >
                          {item.taskTitle}
                        </div>
                      </div>
                    </button>
                  ))}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}