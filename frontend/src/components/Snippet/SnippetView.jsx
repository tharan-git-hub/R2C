import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation } from 'react-router-dom';
import { Code2, Globe, Lock, AlertCircle, Copy, Check, Download, ArrowLeft, Share2, User, Calendar } from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { downloadSnippetFile, getLanguageColor } from '../../utils/languages.js';
import { formatShortDate, getAuthorLabel, getShareUrl } from '../../utils/format.js';
import CodeBlock from './CodeBlock.jsx';

function SnippetView() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const { isAuthenticated } = useContext(AuthContext);
  const { id } = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const [snippet, setSnippet] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copyOk, setCopyOk] = useState(false);

  useEffect(() => {
    const f = async () => { setLoading(true); setError(''); try { const res = await axios.get(`/api/snippets/${id}`); setSnippet(res.data); } catch (e) { setError(e.response?.data?.message || 'Load failed'); } finally { setLoading(false); } };
    f();
  }, [id, isAuthenticated]);

  const back = () => { const from = location.state?.fromList; navigate(from ? '/mysnippet' : '/collection', { state: { fromView: true } }); };
  const copyCode = async () => { try { await navigator.clipboard.writeText(snippet.code); setCopyOk(true); showToast('Copied', 'success'); setTimeout(() => setCopyOk(false), 2000); } catch { showToast('Failed', 'error'); } };
  const copyLink = async () => { try { await navigator.clipboard.writeText(getShareUrl(snippet._id)); showToast('Link copied', 'success'); } catch { showToast('Failed', 'error'); } };
  const download = () => downloadSnippetFile(snippet);
  const badgeColor = getLanguageColor(snippet.language, isDark);

  if (loading) return <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg-bg-primary"><div className="text-center"><div className="animate-spin w-10 h-10 border-3 border-[#FF5F1F] border-t-transparent rounded-full mx-auto mb-3" /><p className="text-body text-neutral-600 dark:text-neutral-400">Loading snippet...</p></div></div>;
  if (error) return <div className="min-h-screen flex items-center justify-center bg-neutral-50 dark:bg:bg-primary"><div className="p-4 rounded-lg flex items-center gap-2 animate-fade-in bg-red-50 border border-red-200 text-red-700 dark:bg-red-900/20 dark:border-red-700 dark:text-red-400"><AlertCircle size={16} /><span className="text-sm">{error}</span></div></div>;

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-10 bg-neutral-50 dark:bg-bg-primary">
      <div className="card w-full max-w-4xl p-6 lg:p-8 animate-slide-in-up">
        <button onClick={back} className="btn btn-ghost mb-5"><ArrowLeft size={16} /><span className="ml-1">Back</span></button>

        <div className="flex items-start justify-between mb-5">
          <h1 className="text-h1 flex-1 pr-4">{snippet.title}</h1>
          <span className={`badge badge-primary ml-3 ${badgeColor}`}>{snippet.language}</span>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span className={`badge badge-success flex items-center gap-1 ${snippet.isPublic ? 'bg-green-50 text-green-700 border-green-200 dark:bg-green-900/30 dark:text-green-400 dark:border-green-600/30' : 'bg-neutral-100 text-neutral-700 border-neutral-200 dark:bg-neutral-800 dark:text-neutral-400 dark:border-neutral-700'}`}>
            {snippet.isPublic ? <> <Globe size={11} className="mr-1" />Public </> : <> <Lock size={11} className="mr-1" />Private </>}
          </span>
          <span className="text-caption text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5"><User size={12} />{getAuthorLabel(snippet.userId)}</span>
          {snippet.createdAt && <span className="text-caption text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5"><Calendar size={12} />{formatShortDate(snippet.createdAt)}</span>}
          {snippet.isPublic && <button onClick={copyLink} className="btn btn-ghost btn-sm text-caption"><Share2 size={12} />Copy link</button>}
        </div>

        {snippet.description && <div className="bg-neutral-100 dark:bg-neutral-900/30 rounded-xl p-5 mb-5"><h2 className="text-h4 mb-2">Description</h2><p className="text-body text-neutral-600 dark:text-neutral-400 leading-relaxed">{snippet.description}</p></div>}

        {snippet.tags.length > 0 && <div className="bg-[#FF5F1F]/10 dark:bg-[#FF5F1F]/10 rounded-xl p-5 mb-5"><h2 className="text-h4 mb-3">Tags</h2><div className="flex flex-wrap gap-2">{snippet.tags.map((t, i) => <span key={i} className="badge badge-primary">#{t}</span>)}</div></div>}

        <div className="relative">
          <div className="flex items-center justify-between mb-3">
            <h2 className="text-h4 flex items-center gap-2"><Code2 size={16} />Code</h2>
            <div className="flex items-center gap-2">
              <button onClick={copyCode} className={`btn btn-secondary btn-sm ${copyOk ? 'bg-green-500 text-white border-green-500' : ''}`} aria-label={copyOk ? 'Copied' : 'Copy code'}>
                {copyOk ? (<> <Check size={13} /> Copied </>) : (<> <Copy size={13} /> Copy </>)}
              </button>
              <button onClick={download} className="btn btn-secondary btn-sm" aria-label="Download"><Download size={13} /> Download</button>
            </div>
          </div>
          <CodeBlock code={snippet.code} language={snippet.language} isDark={isDark} />
          <div className="mt-3 flex items-center gap-4 text-caption text-neutral-500 dark:text-neutral-400 font-mono">
            <span>Lines: {snippet.code.split('\n').length}</span>
            <span>Chars: {snippet.code.length}</span>
            <span>Size: {(new Blob([snippet.code]).size / 1024).toFixed(1)} KB</span>
          </div>
        </div>
      </div>
    </div>
  );
}

export default SnippetView;