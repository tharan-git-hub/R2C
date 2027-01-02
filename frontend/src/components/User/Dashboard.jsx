import { useState, useEffect, useContext } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import axios from 'axios';
import { User, FileText, Plus, Edit3, AlertCircle, Loader2, Globe, Lock, Code2 } from 'lucide-react';
import { AuthContext } from '../../context/AuthContext.jsx';


function Dashboard() {
  const { isAuthenticated } = useContext(AuthContext);
  const navigate = useNavigate();
  const [dashboardData, setDashboardData] = useState({ user: null, snippets: [] });
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!isAuthenticated) { navigate('/login'); return; }
    const fetch = async () => {
      setIsLoading(true); setError('');
      try {
        const res = await axios.get('/api/user/dashboard');
        setDashboardData({ user: res.data.user, snippets: res.data.snippets || [] });
      } catch (e) { setError(e.response?.data?.message || 'Failed to load'); }
      finally { setIsLoading(false); }
    };
    fetch();
  }, [isAuthenticated, navigate]);

  const formatDate = (d) => new Date(d).toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
  const { user, snippets } = dashboardData;
  const total = snippets.length;
  const pub = snippets.filter(s => s.isPublic).length;
  const priv = total - pub;
  const langCounts = snippets.reduce((a, s) => { a[s.language] = (a[s.language] || 0) + 1; return a; }, {});
  const langColors = { javascript: '#FBBF24', python: '#3B82F6', java: '#EF4444', typescript: '#60A5FA', go: '#06B6D4', rust: '#F97316', cpp: '#8B5CF6', csharp: '#10B981', php: '#6366F1', ruby: '#DC2626', swift: '#F05138', kotlin: '#7F52FF', html: '#E34F26', css: '#1572B6', sql: '#00758F', default: '#6B7280' };
  const sorted = [...snippets].sort((a, b) => new Date(b.createdAt) - new Date(a.createdAt));
  const recent = sorted.slice(0, 4).map(s => ({ action: 'Created', item: s.title, time: formatDate(s.createdAt), type: 'create' }));

  if (isLoading) return <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-bg-primary"><div className="text-center"><Loader2 size={40} className="animate-spin mb-3 text-[#FF5F1F]" /><p className="text-body-sm text-neutral-500 dark:text-neutral-400">Loading dashboard...</p></div></div>;

  return (
    <div className="min-h-screen py-8 bg-neutral-50 dark:bg-bg-primary">
      <div className="container mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
        {error && <div className="p-3 rounded-lg flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div>}

        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {[{ label: 'Total', value: total, icon: FileText }, { label: 'Public', value: pub, icon: Globe }, { label: 'Private', value: priv, icon: Lock }, { label: 'Languages', value: Object.keys(langCounts).length, icon: Code2 }].map((s, i) => (
            <div key={s.label} className="card animate-fade-in-up" style={{ animationDelay: `${i * 0.05}s` }}>
              <div className="flex items-center justify-between">
                <div><p className="text-caption text-neutral-500 dark:text-neutral-400">{s.label}</p><p className="text-h1 mt-0.5">{s.value}</p></div>
                <div className="p-2.5 rounded-lg bg-[#FF5F1F]/10"><s.icon size={22} className="text-[#FF5F1F]" /></div>
              </div>
            </div>
          ))}
        </div>

        <div className="grid gap-6 lg:grid-cols-3">
          <div className="lg:col-span-2 space-y-6">
            <div className="card">
              <h2 className="text-h3 mb-4">Quick Actions</h2>
              <div className="grid gap-3 sm:grid-cols-2">
                <Link to="/mysnippet/new" className="btn btn-primary"><Plus size={18} /><span className="ml-2 font-medium">New Snippet</span></Link>
                <Link to="/profile" className="btn btn-secondary"><Edit3 size={18} /><span className="ml-2 font-medium">Edit Profile</span></Link>
              </div>
            </div>
            <div className="card">
              <div className="flex items-center justify-between mb-4"><h2 className="text-h3">Recent Snippets</h2><Link to="/mysnippet" className="btn btn-ghost btn-sm">View All</Link></div>
              <div className="space-y-3">
                {sorted.slice(0, 4).map(s => (
                  <div key={s._id} className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 dark:border-border-primary dark:bg-neutral-900/30 transition-colors hover:bg-neutral-100 dark:hover:bg-neutral-800/50">
                    <div className="flex items-start justify-between mb-2">
                      <div className="flex-1 min-w-0"><h4 className="font-medium truncate text-neutral-900 dark:text-white">{s.title}</h4><p className="text-body-sm text-neutral-600 dark:text-neutral-400 line-clamp-2 mt-0.5">{s.description || 'No description'}</p></div>
                      <span className={`badge badge-success ml-3 px-2 py-0.5 text-xs ${s.isPublic ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600/30' : 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700'}`}>
                        {s.isPublic ? <> <Globe size={10} className="mr-1" />Public </> : <> <Lock size={10} className="mr-1" />Private </>}
                      </span>
                    </div>
                    <div className="flex items-center justify-between"><span className="badge badge-primary">{s.language}</span><span className="text-caption text-neutral-500 dark:text-neutral-400">{formatDate(s.createdAt)}</span></div>
                  </div>
                ))}
                {snippets.length === 0 && <div className="text-center py-8"><p className="text-body-sm text-neutral-500 dark:text-neutral-400 mb-3">No snippets yet</p><Link to="/mysnippet/new" className="btn btn-primary"><Plus size={15} className="mr-1" />Create First Snippet</Link></div>}
              </div>
            </div>
          </div>

          <div className="space-y-6">
            <div className="card text-center">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] flex items-center justify-center"><User size={28} className="text-white" /></div>
              <h3 className="text-h3">{user?.profile?.name || user?.username}</h3>
              <p className="text-body-sm text-neutral-600 dark:text-neutral-400">{user?.email}</p>
              <div className="mt-3 flex items-center justify-center gap-2"><Code2 size={14} className="text-[#FF5F1F]" /><span className="text-body-sm font-medium text-[#FF5F1F] dark:text-[#FF854D]">{user?.profile?.favoriteLanguage || 'Not set'}</span></div>
              <p className="text-body-sm mt-2 text-neutral-600 dark:text-neutral-400">{user?.profile?.bio || 'No bio'}</p>
              <Link to="/profile" className="btn btn-primary mt-4 inline-flex"><Edit3 size={15} /><span className="ml-1">Edit Profile</span></Link>
            </div>

            <div className="card">
              <h2 className="text-h3 mb-4">Recent Activity</h2>
              <div className="space-y-3">
                {recent.map((a, i) => (<div key={i} className="flex items-start gap-3"><div className="p-1.5 rounded-full bg-green-500/10"><Plus size={11} className="text-green-500" /></div><div className="flex-1 min-w-0"><p className="text-body-sm text-neutral-700 dark:text-neutral-300"><span className="font-medium">{a.action}</span> {a.item}</p><p className="text-caption text-neutral-500 dark:text-neutral-400">{a.time}</p></div></div>))}
                {recent.length === 0 && <p className="text-body-sm text-neutral-500 dark:text-neutral-400">No recent activity</p>}
              </div>
            </div>

            <div className="card">
              <h2 className="text-h3 mb-4">Language Usage</h2>
              {Object.keys(langCounts).length > 0 ? (
                <div className="space-y-4">
                  <div className="h-3 w-full rounded-full overflow-hidden flex bg-neutral-200 dark:bg-neutral-800">
                    {Object.entries(langCounts).map(([l, c]) => {
                      const pct = ((c / total) * 100).toFixed(1);
                      const color = langColors[l.toLowerCase()] || langColors.default;
                      return <div key={l} style={{ width: `${pct}%`, backgroundColor: color }} className="h-full transition-all first:rounded-l-full last:rounded-r-full" title={`${l}: ${c} (${pct}%)`} />;
                    })}
                  </div>
                  <div className="space-y-2 max-h-48 overflow-y-auto pr-1">
                    {Object.entries(langCounts).sort((a, b) => b[1] - a[1]).map(([l, c]) => {
                      const pct = ((c / total) * 100).toFixed(1);
                      const color = langColors[l.toLowerCase()] || langColors.default;
                      return <div key={l} className="flex items-center justify-between text-body-sm"><div className="flex items-center gap-2"><span className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: color }} /><span className="font-medium text-neutral-700 dark:text-neutral-300">{l}</span></div><div className="text-caption text-neutral-500 dark:text-neutral-400"><span className="font-semibold">{c}</span> {c === 1 ? 'snippet' : 'snippets'} ({pct}%)</div></div>;
                    })}
                  </div>
                </div>
              ) : <p className="text-body-sm text-neutral-500 dark:text-neutral-400">No language data</p>}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

export default Dashboard;