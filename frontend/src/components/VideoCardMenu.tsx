import { useState, useEffect, useRef } from 'react';
import { MoreVertical, Download, Trash2, Loader2 } from 'lucide-react';
import api from '../api';
import QualityModal from './QualityModal';

interface VideoCardMenuProps {
  /** The saved video's history id (used to delete). */
  historyId: number;
  /** The source video URL (used to download again). */
  url: string;
  /** Called after a successful delete so the parent can remove the card. */
  onDeleted: (historyId: number) => void;
}

export default function VideoCardMenu({ historyId, url, onDeleted }: VideoCardMenuProps) {
  const [open, setOpen] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);
  const [deleting, setDeleting] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  // Close on outside click
  useEffect(() => {
    if (!open) return;
    const onClick = (e: MouseEvent) => {
      if (containerRef.current && !containerRef.current.contains(e.target as Node)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', onClick);
    return () => document.removeEventListener('mousedown', onClick);
  }, [open]);

  // Close on Escape
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open]);

  const handleDelete = async () => {
    setDeleting(true);
    setError(null);
    try {
      await api.delete(`/api/history/${historyId}`, {
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      });
      onDeleted(historyId);
      setOpen(false);
    } catch (err) {
      console.error('Delete failed:', err);
      setError('Could not delete. Try again.');
    } finally {
      setDeleting(false);
    }
  };

  const handleDownloadAgain = () => {
    setOpen(false);
    setQualityOpen(true);
  };

  return (
    <div ref={containerRef} className="relative">
      <button
        type="button"
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
        className="opacity-0 group-hover:opacity-100 focus:opacity-100 p-1.5 h-fit hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-all text-gray-500 dark:text-gray-400"
        title="More options"
        aria-label="More options"
        aria-haspopup="menu"
        aria-expanded={open}
      >
        <MoreVertical size={16} />
      </button>

      {open && (
        <div
          role="menu"
          className="absolute right-0 top-8 z-30 w-44 rounded-xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-lg py-1"
          onClick={(e) => e.stopPropagation()}
        >
          <button
            type="button"
            role="menuitem"
            onClick={handleDownloadAgain}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-gray-700 dark:text-gray-200 hover:bg-gray-50 dark:hover:bg-neutral-800 transition-colors"
          >
            <Download size={15} />
            Download again
          </button>
          <button
            type="button"
            role="menuitem"
            onClick={handleDelete}
            disabled={deleting}
            className="flex items-center gap-2.5 w-full px-3 py-2 text-sm text-red-600 dark:text-red-400 hover:bg-red-50 dark:hover:bg-red-950/40 transition-colors disabled:opacity-60"
          >
            {deleting ? <Loader2 size={15} className="animate-spin" /> : <Trash2 size={15} />}
            {deleting ? 'Deleting…' : 'Delete'}
          </button>
          {error && (
            <p className="px-3 py-1.5 text-xs text-red-500">{error}</p>
          )}
        </div>
      )}

      <QualityModal url={url} open={qualityOpen} onClose={() => setQualityOpen(false)} />
    </div>
  );
}
