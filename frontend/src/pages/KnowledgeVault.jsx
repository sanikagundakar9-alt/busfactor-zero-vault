import { useEffect, useState } from 'react';
import { BookOpen, AlertTriangle, Search, Plus, Tag } from 'lucide-react';
import API from '../api';

const severityBadge = {
  critical: 'bg-red-500/20 text-red-400 border-red-500/30',
  warning: 'bg-amber-500/20 text-amber-400 border-amber-500/30',
  info: 'bg-indigo-500/20 text-indigo-400 border-indigo-500/30',
};

export default function KnowledgeVault() {
  const [docs, setDocs] = useState([]);
  const [modules, setModules] = useState([]);
  const [search, setSearch] = useState('');
  const [showForm, setShowForm] = useState(false);
  const [form, setForm] = useState({
    moduleId: '',
    title: '',
    type: 'danger_zone',
    severity: 'warning',
    content: '',
    tags: '',
  });

  const fetchDocs = async (q = '') => {
    const { data } = await API.get('/knowledge', { params: { search: q } });
    setDocs(data);
  };

  useEffect(() => {
    fetchDocs();
    API.get('/modules').then(({ data }) => {
      setModules(data);
      if (data.length > 0) setForm((f) => ({ ...f, moduleId: data[0]._id }));
    });
  }, []);

  const handleSearch = (e) => {
    e.preventDefault();
    fetchDocs(search);
  };

  const handleCreate = async (e) => {
    e.preventDefault();
    await API.post('/knowledge', {
      ...form,
      tags: form.tags
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
    });
    setShowForm(false);
    setForm((f) => ({ ...f, title: '', content: '', tags: '' }));
    fetchDocs(search);
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold text-white flex items-center gap-2">
            <BookOpen className="w-6 h-6 text-indigo-400" />
            Knowledge Vault & Danger Zones
          </h2>
          <p className="text-sm text-slate-400">
            Capture tribal knowledge, hidden gotchas, and production runbooks.
          </p>
        </div>

        <button
          onClick={() => setShowForm(!showForm)}
          className="px-4 py-2 bg-indigo-600 hover:bg-indigo-500 text-white text-sm font-semibold rounded-xl flex items-center gap-2 w-fit"
        >
          <Plus className="w-4 h-4" />
          Add Entry
        </button>
      </div>

      {/* Add New Entry Form */}
      {showForm && (
        <form
          onSubmit={handleCreate}
          className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-4"
        >
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            <select
              value={form.moduleId}
              onChange={(e) => setForm({ ...form, moduleId: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
            >
              {modules.map((m) => (
                <option key={m._id} value={m._id}>
                  {m.name}
                </option>
              ))}
            </select>
            <select
              value={form.type}
              onChange={(e) => setForm({ ...form, type: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
            >
              <option value="danger_zone">Danger Zone</option>
              <option value="runbook">Runbook</option>
              <option value="deployment">Deployment</option>
              <option value="documentation">Documentation</option>
            </select>
            <select
              value={form.severity}
              onChange={(e) => setForm({ ...form, severity: e.target.value })}
              className="bg-slate-950 border border-slate-800 rounded-xl px-3 py-2 text-white text-sm"
            >
              <option value="info">Info</option>
              <option value="warning">Warning</option>
              <option value="critical">Critical</option>
            </select>
          </div>
          <input
            type="text"
            placeholder="Title (e.g., Sunday Midnight Cron Lockup)"
            value={form.title}
            onChange={(e) => setForm({ ...form, title: e.target.value })}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-sm"
          />
          <textarea
            rows="4"
            placeholder="Write steps, commands, or warnings here..."
            value={form.content}
            onChange={(e) => setForm({ ...form, content: e.target.value })}
            required
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-sm"
          />
          <input
            type="text"
            placeholder="Tags (comma separated: prod, mongodb, hotfix)"
            value={form.tags}
            onChange={(e) => setForm({ ...form, tags: e.target.value })}
            className="w-full bg-slate-950 border border-slate-800 rounded-xl px-4 py-2 text-white text-sm"
          />
          <button
            type="submit"
            className="px-5 py-2 bg-emerald-600 hover:bg-emerald-500 text-white text-sm font-semibold rounded-xl"
          >
            Save to Vault
          </button>
        </form>
      )}

      {/* Search Bar */}
      <form onSubmit={handleSearch} className="flex gap-2">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-slate-500 absolute left-3.5 top-3" />
          <input
            type="text"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search runbooks, tags, or danger zones..."
            className="w-full bg-slate-900 border border-slate-800 rounded-xl py-2.5 pl-10 pr-4 text-white text-sm focus:outline-none focus:border-indigo-500"
          />
        </div>
        <button
          type="submit"
          className="px-5 py-2.5 bg-slate-800 hover:bg-slate-700 text-white text-sm rounded-xl"
        >
          Search
        </button>
      </form>

      {/* Docs List */}
      <div className="grid grid-cols-1 gap-4">
        {docs.map((doc) => (
          <div
            key={doc._id}
            className="bg-slate-900 border border-slate-800 rounded-2xl p-6 space-y-3"
          >
            <div className="flex flex-wrap items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                {doc.type === 'danger_zone' && (
                  <AlertTriangle className="w-5 h-5 text-rose-400" />
                )}
                <h3 className="font-semibold text-white text-lg">{doc.title}</h3>
              </div>
              <span
                className={`px-2.5 py-0.5 rounded-full text-xs font-semibold border uppercase ${
                  severityBadge[doc.severity] || severityBadge.info
                }`}
              >
                {doc.type.replace('_', ' ')} • {doc.severity}
              </span>
            </div>

            <div className="text-xs text-slate-400">
              Module: <span className="text-slate-200">{doc.moduleId?.name}</span> • Author:{' '}
              <span className="text-slate-200">{doc.author?.name}</span>
            </div>

            <pre className="whitespace-pre-wrap font-mono text-xs bg-slate-950 border border-slate-800 rounded-xl p-4 text-slate-300">
              {doc.content}
            </pre>

            {doc.tags?.length > 0 && (
              <div className="flex flex-wrap gap-2">
                {doc.tags.map((tag) => (
                  <span
                    key={tag}
                    className="inline-flex items-center gap-1 text-xs px-2 py-0.5 rounded-md bg-slate-800 text-slate-300"
                  >
                    <Tag className="w-3 h-3" />
                    {tag}
                  </span>
                ))}
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}