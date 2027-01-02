import { useState, useEffect, lazy, Suspense } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import axios from 'axios';
import { Code2, Save, Edit3, Plus, Tag, FileText, Globe, Lock, AlertCircle, ArrowLeft, Loader2 } from 'lucide-react';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { SUPPORTED_LANGUAGES } from '../../utils/languages.js';

const CodeEditor = lazy(() => import('./CodeEditor.jsx'));

function SnippetForm() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const { id } = useParams();
  const navigate = useNavigate();
  const [form, setForm] = useState({ title: '', code: '', language: 'JavaScript', tags: '', description: '', isPublic: false });
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(false);
  const [fetching, setFetching] = useState(!!id);

  useEffect(() => {
    if (id) {
      const f = async () => {
        setFetching(true);
        setError('');
        try {
          const res = await axios.get(`/api/snippets/${id}`);
          setForm({ title: res.data.title, code: res.data.code, language: res.data.language, tags: res.data.tags.join(', '), description: res.data.description || '', isPublic: res.data.isPublic });
        } catch (e) {
          setError(e.response?.data?.message || 'Load failed');
        } finally {
          setFetching(false);
        }
      };
      void f();
    }
  }, [id]);

  const change = (e) => {
    const { name, value, type, checked } = e.target;
    setForm(p => ({ ...p, [name]: type === 'checkbox' ? checked : value }));
  };

  let trackBg = isDark ? '#52525b' : '#d4d4d4';
  if (form.isPublic) {
    trackBg = '#FF5F1F';
  }
  const thumbTransform = form.isPublic ? 'translateX(20px)' : 'translateX(0)';
  const thumbIcon = form.isPublic ? <Globe size={10} className="text-[#FF5F1F]" /> : <Lock size={10} className="text-neutral-500" />;
  const thumbLabel = form.isPublic ? 'Public' : 'Private';

  const submit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    const data = { title: form.title.trim(), code: form.code.trim(), language: form.language, tags: form.tags.split(',').map(t => t.trim()).filter(Boolean), description: form.description.trim(), isPublic: form.isPublic };
    try {
      if (id) {
        await axios.put(`/api/snippets/${id}`, data);
        showToast('Updated', 'success');
      } else {
        await axios.post('/api/snippets', data);
        showToast('Created', 'success');
      }
      navigate('/mysnippet', { state: { fromEdit: true } });
    } catch (e) {
      setError(e.response?.data?.message || 'Save failed');
      showToast(e.response?.data?.message || 'Save failed', 'error');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-start justify-center px-4 py-10">
      <div className="card w-full max-w-3xl p-6 lg:p-8 animate-fade-in-up">
        <button onClick={() => navigate('/mysnippet')} className="btn btn-ghost mb-5"><ArrowLeft size={16} /><span className="ml-1">Back</span></button>

        <div className="text-center mb-6 animate-pulse-soft">
          <div className="inline-flex p-2.5 rounded-lg mb-3 bg-gradient-to-r from-[#FF5F1F] to-[#FF854D] transition-transform hover:scale-105">{id ? <Edit3 size={26} className="text-white" /> : <Plus size={26} className="text-white" />}</div>
          <h1 className="text-h1 mb-1">{id ? 'Edit Snippet' : 'New Snippet'}</h1>
          <p className="text-body text-neutral-600 dark:text-neutral-400">{id ? 'Update your snippet' : 'Create a new code snippet'}</p>
        </div>

        {fetching ? (
          <div className="flex items-center justify-center py-12"><div className="text-center"><Loader2 size={40} className="animate-spin mb-2 text-[#FF5F1F]" /><p className="text-body-sm text-neutral-500 dark:text-neutral-400">Loading...</p></div></div>
        ) : (
          <>
            {error && <div className="p-3 rounded-lg mb-5 flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div>}

            <form onSubmit={submit} className="space-y-5">
              <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.05s' }}>
                <label className="label"><FileText size={14} className="mr-1.5" />Title *</label>
                <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><FileText size={16} /></div><input type="text" name="title" value={form.title} onChange={change} maxLength={100} placeholder="Snippet title..." required className="input pl-10" /></div>
              </div>

              <div className="grid gap-4 md:grid-cols-3 animate-fade-in-up" style={{ animationDelay: '0.1s' }}>
                <div className="md:col-span-2 space-y-1.5">
                  <label className="label"><Code2 size={14} className="mr-1.5" />Language *</label>
                  <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Code2 size={16} /></div><select name="language" value={form.language} onChange={change} className="input pl-10">{SUPPORTED_LANGUAGES.map(l => <option key={l} value={l}>{l}</option>)}</select></div>
                  <span className="badge badge-primary text-xs"><Code2 size={10} className="mr-1" />{form.language}</span>
                </div>
                <div className="space-y-1.5">
                  <div>
                    <span className="label">Visibility</span>
                    <div className="p-3 rounded-lg border border-neutral-200 bg-neutral-50 dark:border-border-primary dark:bg-neutral-900/30">
                      <label htmlFor="snippet-visibility" className="flex items-center cursor-pointer">
                        <input id="snippet-visibility" type="checkbox" name="isPublic" checked={form.isPublic} onChange={change} className="sr-only" />
                        <div className="relative w-10 h-5 rounded-full transition-colors" style={{ backgroundColor: trackBg }}>
                          <div className="absolute top-0.5 left-0.5 w-4 h-4 bg-white rounded-full transition-transform flex items-center justify-center" style={{ transform: thumbTransform }}>
                            {thumbIcon}
                          </div>
                        </div>
                        <span className="ml-3 text-sm font-medium text-neutral-700 dark:text-neutral-300">{thumbLabel}</span>
                      </label>
                    </div>
                  </div>
                </div>
              </div>

              <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.15s' }}>
                <label className="label"><Tag size={14} className="mr-1.5" />Tags</label>
                <div className="relative"><div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none text-neutral-400"><Tag size={16} /></div><input type="text" name="tags" value={form.tags} onChange={change} placeholder="algorithm, sorting, utility..." className="input pl-10" /></div>
              </div>

              <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.2s' }}>
                <label className="label"><FileText size={14} className="mr-1.5" />Description</label>
                <div className="relative"><div className="absolute top-3 left-0 pl-3 flex items-start pointer-events-none text-neutral-400"><FileText size={16} /></div><textarea name="description" value={form.description} onChange={change} maxLength={500} placeholder="What does this snippet do?" rows={3} className="input pl-10 resize-none" /></div>
                <p className="text-caption text-right text-neutral-500 dark:text-neutral-400">{form.description.length}/500</p>
              </div>

              <div className="space-y-1.5 animate-fade-in-up" style={{ animationDelay: '0.25s' }}>
                <div className="flex items-center justify-between"><label className="label mb-0"><Code2 size={14} className="mr-1.5" />Code *</label><span className="text-caption font-mono text-neutral-500 dark:text-neutral-400">{form.code ? form.code.split('\n').length : 0} lines</span></div>
                <Suspense fallback={<div className="flex h-[340px] items-center justify-center rounded-xl border border-neutral-200 bg-neutral-50 text-neutral-500 dark:border-border-primary dark:bg-neutral-900 dark:text-neutral-400"><Loader2 size={18} className="mr-2 animate-spin" />Loading editor...</div>}>
                  <CodeEditor value={form.code} onChange={v => setForm(p => ({ ...p, code: v }))} language={form.language} isDark={isDark} placeholder="// Write your code here..." />
                </Suspense>
              </div>

              <div className="flex justify-end gap-3 pt-2 animate-fade-in-up" style={{ animationDelay: '0.3s' }}>
                <button type="button" onClick={() => navigate('/mysnippet')} className="btn btn-secondary">Cancel</button>
                <button type="submit" disabled={loading || !form.title.trim() || !form.code.trim()} className="btn btn-primary">
                  {loading ? (<> <Loader2 size={16} className="animate-spin mr-2" /> Saving... </>) : (<> <Save size={16} className="mr-2" /> {id ? 'Update' : 'Create'} </>)}
                </button>
              </div>
            </form>
          </>
        )}
      </div>
    </div>
  );
}

export default SnippetForm;