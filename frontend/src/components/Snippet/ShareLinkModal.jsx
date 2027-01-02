import { useEffect, useRef, useState } from 'react';
import axios from 'axios';
import { Copy, Link2, Loader2, Plus, Trash2, X } from 'lucide-react';
import { useToast } from '../../context/ToastContext.jsx';

const EXPIRY_OPTIONS = [
  { hours: 1, label: '1 hour' },
  { hours: 24, label: '24 hours' },
  { hours: 168, label: '7 days' },
  { hours: 720, label: '30 days' },
];

function ShareLinkModal({ show, snippetId, onClose }) {
  const { showToast } = useToast();
  const dialogRef = useRef(null);
  const [links, setLinks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [creating, setCreating] = useState(false);
  const [expiresInHours, setExpiresInHours] = useState(24);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;
    if (show && !dialog.open) {
      dialog.showModal();
    } else if (!show && dialog.open) {
      dialog.close();
    }
  }, [show]);

  useEffect(() => {
    if (!show || !snippetId) return;
    const fetchLinks = async () => {
      setLoading(true);
      try {
        const res = await axios.get(`/api/snippets/${snippetId}/share-links`);
        setLinks(Array.isArray(res.data) ? res.data : []);
      } catch (err) {
        showToast(err.response?.data?.message || 'Failed to load share links', 'error');
      } finally {
        setLoading(false);
      }
    };
    void fetchLinks();
  }, [show, snippetId, showToast]);

  const createLink = async () => {
    setCreating(true);
    try {
      const res = await axios.post(`/api/snippets/${snippetId}/share-links`, {
        expiresInHours,
      });
      setLinks((prev) => [res.data, ...prev]);
      const shareUrl = `${window.location.origin}/shared/${res.data.token}`;
      await navigator.clipboard.writeText(shareUrl).catch(() => {});
      showToast('Share link created and copied', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to create link', 'error');
    } finally {
      setCreating(false);
    }
  };

  const copyLink = async (token) => {
    try {
      await navigator.clipboard.writeText(`${window.location.origin}/shared/${token}`);
      showToast('Share link copied', 'success');
    } catch {
      showToast('Failed to copy link', 'error');
    }
  };

  const revokeLink = async (token) => {
    try {
      await axios.delete(`/api/snippets/${snippetId}/share-links/${token}`);
      setLinks((prev) => prev.filter((item) => item.token !== token));
      showToast('Share link revoked', 'success');
    } catch (err) {
      showToast(err.response?.data?.message || 'Failed to revoke link', 'error');
    }
  };

  if (!show) return null;

  return (
    <dialog
      ref={dialogRef}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
      className="fixed inset-0 z-50 m-0 flex h-screen w-screen max-h-none max-w-none items-center justify-center p-4 bg-transparent backdrop:bg-black/65 backdrop:backdrop-blur-sm"
    >
      <button
        type="button"
        onClick={onClose}
        aria-label="Close share links backdrop"
        className="fixed inset-0 h-full w-full cursor-default bg-black/65 backdrop-blur-sm"
      />
      <div className="card relative z-10 w-full max-w-lg p-6">
        <div className="mb-4 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <Link2 size={18} className="text-[#FF5F1F]" />
            <h2 className="text-h3">Expiring Share Links</h2>
          </div>
          <button type="button" onClick={onClose} className="btn btn-ghost p-1.5" aria-label="Close">
            <X size={16} />
          </button>
        </div>

        <p className="text-body-sm text-neutral-600 dark:text-neutral-400 mb-4">
          Generate temporary read-only links to share this snippet privately without making it public.
        </p>

        <div className="mb-5 flex flex-col sm:flex-row gap-2.5">
          <select
            value={expiresInHours}
            onChange={(e) => setExpiresInHours(Number(e.target.value))}
            aria-label="Link expiration"
            className="input flex-1"
          >
            {EXPIRY_OPTIONS.map((opt) => (
              <option key={opt.hours} value={opt.hours}>
                Expires in {opt.label}
              </option>
            ))}
          </select>
          <button
            type="button"
            onClick={createLink}
            disabled={creating}
            className="btn btn-primary shrink-0"
          >
            {creating ? <Loader2 size={15} className="animate-spin" /> : <Plus size={15} />}
            <span>Generate link</span>
          </button>
        </div>

        <div className="max-h-60 space-y-2 overflow-y-auto pr-1">
          {loading && (
            <p className="py-6 text-center text-body-sm text-neutral-500">Loading active links...</p>
          )}
          {!loading && links.length === 0 && (
            <p className="py-6 text-center text-body-sm text-neutral-500">
              No active share links yet.
            </p>
          )}
          {!loading &&
            links.map((link) => (
              <div
                key={link.token}
                className="flex items-center justify-between gap-3 rounded-lg border border-neutral-200 dark:border-white/10 bg-neutral-50 dark:bg-white/[0.03] p-3"
              >
                <div className="min-w-0 flex-1">
                  <p className="truncate font-mono text-xs text-neutral-800 dark:text-neutral-200">
                    /shared/{link.token.slice(0, 12)}…{link.token.slice(-6)}
                  </p>
                  <p className="text-[11px] text-neutral-500 dark:text-neutral-400">
                    Expires {new Date(link.expiresAt).toLocaleString()}
                  </p>
                </div>
                <div className="flex items-center gap-1 shrink-0">
                  <button
                    type="button"
                    onClick={() => copyLink(link.token)}
                    className="btn btn-ghost btn-sm p-2"
                    aria-label="Copy share link"
                    title="Copy share link"
                  >
                    <Copy size={14} />
                  </button>
                  <button
                    type="button"
                    onClick={() => revokeLink(link.token)}
                    className="btn btn-ghost btn-sm p-2 text-red-500 hover:text-red-600"
                    aria-label="Revoke share link"
                    title="Revoke share link"
                  >
                    <Trash2 size={14} />
                  </button>
                </div>
              </div>
            ))}
        </div>
      </div>
    </dialog>
  );
}

export default ShareLinkModal;
