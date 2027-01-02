import React, { useState, useEffect, useContext } from 'react';
import { useParams, useNavigate, useLocation, Link } from 'react-router-dom';
import {
  Code2,
  Globe,
  Lock,
  AlertCircle,
  Copy,
  Check,
  Download,
  ArrowLeft,
  Share2,
  User,
  Calendar,
  Star,
  GitFork,
  History,
  Link2,
} from 'lucide-react';
import axios from 'axios';
import { AuthContext } from '../../context/AuthContext.jsx';
import { useTheme } from '../../Theme/ThemeContext.jsx';
import { useToast } from '../../context/ToastContext.jsx';
import { downloadSnippetFile, getLanguageColor } from '../../utils/languages.js';
import { formatShortDate, getAuthorLabel, getShareUrl } from '../../utils/format.js';
import CodeBlock from './CodeBlock.jsx';
import DiffViewer from './DiffViewer.jsx';
import ShareLinkModal from './ShareLinkModal.jsx';

const getCurrentUserId = () => {
  try {
    const token = localStorage.getItem('token');
    if (!token) return null;
    const base64 = token.split('.')[1].replaceAll('-', '+').replaceAll('_', '/');
    const padded = base64.padEnd(Math.ceil(base64.length / 4) * 4, '=');
    return JSON.parse(atob(padded)).id || null;
  } catch {
    return null;
  }
};

function HistoryPanel({ loading, revisions, selectedRevision, onSelect, currentCode }) {
  if (loading) {
    return <p className="py-8 text-center text-body-sm text-neutral-500">Loading history...</p>;
  }
  if (revisions.length === 0) {
    return (
      <p className="py-8 text-center text-body-sm text-neutral-500">
        No previous revisions yet. Edit this snippet to create its first revision snapshot.
      </p>
    );
  }
  return (
    <>
      <div className="flex flex-wrap gap-2">
        {revisions.map((rev) => (
          <button
            key={rev._id}
            type="button"
            onClick={() => onSelect(rev)}
            className={`btn btn-sm ${
              selectedRevision?._id === rev._id ? 'btn-primary' : 'btn-secondary'
            }`}
          >
            v{rev.version} • {formatShortDate(rev.createdAt)}
          </button>
        ))}
      </div>
      {selectedRevision && (
        <DiffViewer
          before={selectedRevision.code}
          after={currentCode}
          beforeLabel={`Revision v${selectedRevision.version}`}
          afterLabel="Current"
        />
      )}
    </>
  );
}

function SnippetView() {
  const { isDark } = useTheme();
  const { showToast } = useToast();
  const { isAuthenticated } = useContext(AuthContext);
  const { id, token: shareToken } = useParams();
  const navigate = useNavigate();
  const location = useLocation();

  const [snippet, setSnippet] = useState(null);
  const [error, setError] = useState('');
  const [loading, setLoading] = useState(true);
  const [copyOk, setCopyOk] = useState(false);

  const [activeTab, setActiveTab] = useState('code');
  const [revisions, setRevisions] = useState([]);
  const [revisionsLoading, setRevisionsLoading] = useState(false);
  const [selectedRevision, setSelectedRevision] = useState(null);

  const [starBusy, setStarBusy] = useState(false);
  const [forkBusy, setForkBusy] = useState(false);
  const [shareModalOpen, setShareModalOpen] = useState(false);

  const isSharedMode = Boolean(shareToken);
  const currentUserId = isAuthenticated ? getCurrentUserId() : null;
  const ownerId = snippet?.userId?._id || snippet?.userId;
  const isOwner = Boolean(currentUserId && ownerId && ownerId === currentUserId);

  useEffect(() => {
    const loadSnippet = async () => {
      setLoading(true);
      setError('');
      setActiveTab('code');
      setRevisions([]);
      setSelectedRevision(null);
      try {
        const endpoint = shareToken ? `/api/snippets/shared/${shareToken}` : `/api/snippets/${id}`;
        const res = await axios.get(endpoint);
        setSnippet(res.data);
      } catch (e) {
        setError(e.response?.data?.message || 'Failed to load snippet');
      } finally {
        setLoading(false);
      }
    };
    void loadSnippet();
  }, [id, shareToken, isAuthenticated]);

  const loadRevisions = async () => {
    if (isSharedMode || !snippet?._id) return;
    setRevisionsLoading(true);
    try {
      const res = await axios.get(`/api/snippets/${snippet._id}/revisions`);
      const list = Array.isArray(res.data) ? res.data : [];
      setRevisions(list);
      setSelectedRevision(list[0] || null);
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to load history', 'error');
    } finally {
      setRevisionsLoading(false);
    }
  };

  const switchTab = (tab) => {
    setActiveTab(tab);
    if (tab === 'history' && revisions.length === 0 && !revisionsLoading) {
      void loadRevisions();
    }
  };

  const handleToggleStar = async () => {
    if (!isAuthenticated) {
      showToast('Sign in to star snippets', 'info');
      navigate('/login');
      return;
    }
    setStarBusy(true);
    try {
      const res = await axios.post(`/api/snippets/${snippet._id}/star`);
      setSnippet((prev) => ({
        ...prev,
        isStarred: res.data.starred,
        starCount: res.data.starCount,
      }));
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to update star', 'error');
    } finally {
      setStarBusy(false);
    }
  };

  const handleFork = async () => {
    if (!isAuthenticated) {
      showToast('Sign in to fork snippets', 'info');
      navigate('/login');
      return;
    }
    setForkBusy(true);
    try {
      const res = await axios.post(`/api/snippets/${snippet._id}/fork`);
      showToast('Forked to your snippets', 'success');
      navigate(`/mysnippet/${res.data._id}`, { state: { fromList: true } });
    } catch (e) {
      showToast(e.response?.data?.message || 'Failed to fork snippet', 'error');
    } finally {
      setForkBusy(false);
    }
  };

  const back = () => {
    const from = location.state?.fromList;
    navigate(from ? '/mysnippet' : '/collection', { state: { fromView: true } });
  };
  const copyCode = async () => {
    try {
      await navigator.clipboard.writeText(snippet.code);
      setCopyOk(true);
      showToast('Copied', 'success');
      setTimeout(() => setCopyOk(false), 2000);
    } catch {
      showToast('Failed', 'error');
    }
  };
  const copyLink = async () => {
    try {
      await navigator.clipboard.writeText(getShareUrl(snippet._id));
      showToast('Link copied', 'success');
    } catch {
      showToast('Failed', 'error');
    }
  };
  const download = () => downloadSnippetFile(snippet);

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center">
        <div className="text-center">
          <div className="animate-spin w-10 h-10 border-3 border-[#FF5F1F] border-t-transparent rounded-full mx-auto mb-3" />
          <p className="text-body text-neutral-600 dark:text-neutral-400">Loading snippet...</p>
        </div>
      </div>
    );
  }
  if (error) {
    return (
      <div className="min-h-[calc(100vh-3.5rem)] flex items-center justify-center px-4">
        <div className="card p-5 flex items-center gap-2.5 text-red-600 dark:text-red-400">
          <AlertCircle size={18} />
          <span className="text-sm font-medium">{error}</span>
        </div>
      </div>
    );
  }

  const badgeColor = getLanguageColor(snippet.language, isDark);

  return (
    <div className="min-h-[calc(100vh-3.5rem)] flex items-start justify-center px-4 py-10">
      <div className="card w-full max-w-4xl p-6 lg:p-8 animate-slide-in-up">
        <div className="mb-5 flex flex-wrap items-center justify-between gap-3">
          <button onClick={back} className="btn btn-ghost">
            <ArrowLeft size={16} />
            <span>Back</span>
          </button>

          {!isSharedMode && (
            <div className="flex flex-wrap items-center gap-2">
              <button
                type="button"
                onClick={handleToggleStar}
                disabled={starBusy}
                className={`btn btn-secondary btn-sm ${
                  snippet.isStarred ? 'text-amber-500 dark:text-amber-400' : ''
                }`}
              >
                <Star size={14} fill={snippet.isStarred ? 'currentColor' : 'none'} />
                <span>{snippet.starCount || 0}</span>
              </button>
              <button
                type="button"
                onClick={handleFork}
                disabled={forkBusy}
                className="btn btn-secondary btn-sm"
              >
                <GitFork size={14} />
                <span>Fork ({snippet.forkCount || 0})</span>
              </button>
              {isOwner && (
                <button
                  type="button"
                  onClick={() => setShareModalOpen(true)}
                  className="btn btn-secondary btn-sm"
                >
                  <Link2 size={14} />
                  <span>Share Link</span>
                </button>
              )}
            </div>
          )}
        </div>

        <div className="flex items-start justify-between gap-3 mb-4 min-w-0">
          <h1 className="text-h1 flex-1 break-words min-w-0">{snippet.title}</h1>
          <span className={`badge shrink-0 ${badgeColor}`}>{snippet.language}</span>
        </div>

        <div className="mb-5 flex flex-wrap items-center gap-3">
          <span
            className={`badge flex items-center gap-1 ${
              snippet.isPublic
                ? 'bg-emerald-50 text-emerald-700 dark:bg-emerald-900/30 dark:text-emerald-400'
                : 'bg-neutral-100 text-neutral-700 dark:bg-white/10 dark:text-neutral-300'
            }`}
          >
            {snippet.isPublic ? (
              <>
                <Globe size={11} className="mr-1" />
                Public
              </>
            ) : (
              <>
                <Lock size={11} className="mr-1" />
                {isSharedMode ? 'Shared (Read-only)' : 'Private'}
              </>
            )}
          </span>
          <span className="text-caption text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
            <User size={12} />
            {getAuthorLabel(snippet.userId)}
          </span>
          {snippet.createdAt && (
            <span className="text-caption text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
              <Calendar size={12} />
              {formatShortDate(snippet.createdAt)}
            </span>
          )}
          {snippet.sharedExpiresAt && (
            <span className="text-caption text-amber-600 dark:text-amber-400">
              Expires {new Date(snippet.sharedExpiresAt).toLocaleString()}
            </span>
          )}
          {snippet.isPublic && !isSharedMode && (
            <button onClick={copyLink} className="btn btn-ghost btn-sm text-caption">
              <Share2 size={12} />
              Copy link
            </button>
          )}
        </div>

        {snippet.forkedFrom && (
          <p className="mb-4 text-xs text-neutral-500 dark:text-neutral-400 flex items-center gap-1.5">
            <GitFork size={12} />
            Forked from{' '}
            <Link
              to={`/snippets/${snippet.forkedFrom._id || snippet.forkedFrom}`}
              className="text-[#FF5F1F] hover:underline"
            >
              {snippet.forkedFrom.title || 'original snippet'}
            </Link>
          </p>
        )}

        {snippet.description && (
          <div className="bg-neutral-100/80 dark:bg-white/[0.04] rounded-xl p-5 mb-5">
            <h2 className="text-h4 mb-2">Description</h2>
            <p className="text-body text-neutral-600 dark:text-neutral-400 leading-relaxed break-words">
              {snippet.description}
            </p>
          </div>
        )}

        {snippet.tags?.length > 0 && (
          <div className="flex flex-wrap gap-2 mb-5">
            {snippet.tags.map((t) => (
              <span key={t} className="badge badge-primary">
                #{t}
              </span>
            ))}
          </div>
        )}

        {/* Code / History tabs */}
        {!isSharedMode && (
          <div className="mb-4 flex items-center gap-2 border-b border-neutral-200 dark:border-white/10 pb-2">
            <button
              type="button"
              onClick={() => switchTab('code')}
              className={`btn btn-sm ${activeTab === 'code' ? 'btn-primary' : 'btn-ghost'}`}
            >
              <Code2 size={14} />
              <span>Code</span>
            </button>
            <button
              type="button"
              onClick={() => switchTab('history')}
              className={`btn btn-sm ${activeTab === 'history' ? 'btn-primary' : 'btn-ghost'}`}
            >
              <History size={14} />
              <span>History</span>
            </button>
          </div>
        )}

        {activeTab === 'code' ? (
          <div className="relative">
            <div className="flex items-center justify-between mb-3">
              <h2 className="text-h4 flex items-center gap-2">
                <Code2 size={16} />
                Code
              </h2>
              <div className="flex items-center gap-2">
                <button
                  onClick={copyCode}
                  className={`btn btn-secondary btn-sm ${
                    copyOk ? 'bg-emerald-600 text-white' : ''
                  }`}
                  aria-label={copyOk ? 'Copied' : 'Copy code'}
                >
                  {copyOk ? (
                    <>
                      <Check size={13} /> Copied
                    </>
                  ) : (
                    <>
                      <Copy size={13} /> Copy
                    </>
                  )}
                </button>
                <button onClick={download} className="btn btn-secondary btn-sm" aria-label="Download">
                  <Download size={13} /> Download
                </button>
              </div>
            </div>
            <CodeBlock code={snippet.code} language={snippet.language} isDark={isDark} />
            <div className="mt-3 flex items-center gap-4 text-caption text-neutral-500 dark:text-neutral-400 font-mono">
              <span>Lines: {snippet.code.split('\n').length}</span>
              <span>Chars: {snippet.code.length}</span>
              <span>Size: {(new Blob([snippet.code]).size / 1024).toFixed(1)} KB</span>
            </div>
          </div>
        ) : (
          <div className="space-y-4">
            <HistoryPanel
              loading={revisionsLoading}
              revisions={revisions}
              selectedRevision={selectedRevision}
              onSelect={setSelectedRevision}
              currentCode={snippet.code}
            />
          </div>
        )}
      </div>

      {isOwner && (
        <ShareLinkModal
          show={shareModalOpen}
          snippetId={snippet._id}
          onClose={() => setShareModalOpen(false)}
        />
      )}
    </div>
  );
}

export default SnippetView;
