import { useState, useEffect } from 'react';
import { Download, X, Loader2, Music, Video } from 'lucide-react';
import api from '../api';

interface QualityModalProps {
  url: string;
  open: boolean;
  onClose: () => void;
  /** Real resolutions the source actually offers (e.g. [1080, 720, 480]).
   *  When provided, the picker is limited to these. When empty/undefined the
   *  full preset list is shown as a fallback. */
  availableHeights?: number[];
  /** Optional title to show in the modal header. */
  title?: string;
}

interface QualityOption {
  value: string;
  label: string;
  hint: string;
  audioOnly?: boolean;
}

// Full preset catalog (kept for the fallback path).
const ALL_PRESETS: QualityOption[] = [
  { value: 'best', label: 'Best available', hint: 'Highest quality video' },
  { value: '2160p', label: '2160p', hint: '4K Ultra HD' },
  { value: '1440p', label: '1440p', hint: 'QHD' },
  { value: '1080p', label: '1080p', hint: 'Full HD' },
  { value: '720p', label: '720p', hint: 'HD' },
  { value: '480p', label: '480p', hint: 'SD' },
  { value: 'mp3', label: 'Audio only', hint: 'MP3 · 192 kbps', audioOnly: true },
];

const HEIGHT_HINTS: Record<number, string> = {
  2160: '4K Ultra HD',
  1440: 'QHD',
  1080: 'Full HD',
  720: 'HD',
  480: 'SD',
  360: 'SD',
};

function heightToOption(h: number): QualityOption {
  return {
    value: `${h}p`,
    label: `${h}p`,
    hint: HEIGHT_HINTS[h] || `${h}p`,
  };
}

export default function QualityModal({ url, open, onClose, availableHeights, title }: QualityModalProps) {
  const [quality, setQuality] = useState('1080p');
  const [status, setStatus] = useState<'idle' | 'starting' | 'started'>('idle');

  // Build the option list from real availability (preferred) or full fallback.
  const hasRealQualities = availableHeights && availableHeights.length > 0;
  const options: QualityOption[] = hasRealQualities
    ? [
        { value: 'best', label: 'Best available', hint: 'Highest quality video' },
        ...availableHeights!.map(heightToOption),
        { value: 'mp3', label: 'Audio only', hint: 'MP3 · 192 kbps', audioOnly: true },
      ]
    : ALL_PRESETS;

  // Smart default: the highest resolution at or below 1080p that actually
  // exists; if none qualify, use 'best'. Falls back to 1080p preset when we
  // have no real data yet (it'll be resolved server-side as best<=1080p).
  function pickDefault(opts: QualityOption[]): string {
    const heights = opts
      .map((o) => parseInt(o.value, 10))
      .filter((n) => !Number.isNaN(n));
    const atOrBelow = heights.filter((h) => h <= 1080);
    if (atOrBelow.length) return `${Math.max(...atOrBelow)}p`;
    if (heights.length) return `${Math.min(...heights)}p`; // only >1080 available
    return '1080p';
  }

  // Reset to a clean state each time the modal opens, defaulting to a real
  // available quality when known.
  useEffect(() => {
    if (open) {
      setStatus('idle');
      setQuality(pickDefault(options));
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [open]);

  // Close on Escape. NOTE: must stay ABOVE any early `return` so the number of
  // hooks called is identical on every render (Rules of Hooks).
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  const handleDownload = () => {
    if (!url) return;
    setStatus('starting');

    // Hand off to the browser so it downloads the file directly. The backend
    // streams the file as a FileResponse; using a programmatic link avoids CORS
    // complications and keeps the file out of memory.
    const downloadUrl = `${api.defaults.baseURL}/api/videos/download?url=${encodeURIComponent(url)}&quality=${encodeURIComponent(quality)}`;
    const link = document.createElement('a');
    link.href = downloadUrl;
    link.rel = 'noopener';
    // No download attr: the server sets the filename via Content-Disposition.
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    // Give the browser a moment to start the request, then reflect success.
    setTimeout(() => setStatus('started'), 800);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm"
      onClick={onClose}
    >
      <div
        className="w-full max-w-md rounded-2xl bg-white dark:bg-neutral-900 border border-gray-200 dark:border-neutral-800 shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="flex items-center justify-between px-5 py-4 border-b border-gray-100 dark:border-neutral-800">
          <div className="min-w-0">
            <h2 className="text-base font-semibold text-gray-900 dark:text-gray-100">Choose quality</h2>
            {title && (
              <p className="text-xs text-gray-500 dark:text-gray-400 truncate mt-0.5">{title}</p>
            )}
          </div>
          <button
            type="button"
            onClick={onClose}
            className="p-1.5 text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors flex-shrink-0"
            aria-label="Close"
          >
            <X size={18} />
          </button>
        </div>

        {status === 'started' ? (
          <div className="px-5 py-8 flex flex-col items-center text-center">
            <div className="w-12 h-12 rounded-full bg-green-100 dark:bg-green-900/40 flex items-center justify-center mb-3">
              <Download size={22} className="text-green-600 dark:text-green-400" />
            </div>
            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">Download started</p>
            <p className="text-xs text-gray-500 dark:text-gray-400 mt-1">
              Your file is being prepared and will save to your downloads folder.
            </p>
            <button
              type="button"
              onClick={onClose}
              className="mt-5 px-4 py-2 text-sm font-medium rounded-full bg-gray-100 hover:bg-gray-200 dark:bg-neutral-800 dark:hover:bg-neutral-700 text-gray-800 dark:text-gray-100 transition-colors"
            >
              Done
            </button>
          </div>
        ) : (
          <>
            <div className="px-5 py-4 max-h-72 overflow-y-auto">
              <div className="flex flex-col gap-1.5">
                {options.map((opt) => {
                  const selected = quality === opt.value;
                  return (
                    <button
                      key={opt.value}
                      type="button"
                      onClick={() => setQuality(opt.value)}
                      className={`flex items-center gap-3 px-3 py-2.5 rounded-xl border text-left transition-colors ${
                        selected
                          ? 'border-blue-500 bg-blue-50 dark:bg-blue-950/40'
                          : 'border-transparent hover:bg-gray-50 dark:hover:bg-neutral-800'
                      }`}
                    >
                      <span
                        className={`w-4 h-4 rounded-full border-2 flex items-center justify-center flex-shrink-0 ${
                          selected ? 'border-blue-500' : 'border-gray-300 dark:border-neutral-600'
                        }`}
                      >
                        {selected && <span className="w-2 h-2 rounded-full bg-blue-500" />}
                      </span>
                      {opt.audioOnly ? (
                        <Music size={16} className="text-gray-400 dark:text-gray-500" />
                      ) : (
                        <Video size={16} className="text-gray-400 dark:text-gray-500" />
                      )}
                      <span className="flex-1">
                        <span className="block text-sm font-medium text-gray-900 dark:text-gray-100">
                          {opt.label}
                        </span>
                        <span className="block text-xs text-gray-500 dark:text-gray-400">
                          {opt.hint}
                        </span>
                      </span>
                    </button>
                  );
                })}
              </div>
            </div>

            <div className="flex items-center justify-end gap-2 px-5 py-4 border-t border-gray-100 dark:border-neutral-800">
              <button
                type="button"
                onClick={onClose}
                className="px-4 py-2 text-sm font-medium rounded-full text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 transition-colors"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={handleDownload}
                disabled={!url || status === 'starting'}
                className="flex items-center gap-2 px-4 py-2 text-sm font-medium rounded-full bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 transition-colors"
              >
                {status === 'starting' ? (
                  <Loader2 size={16} className="animate-spin" />
                ) : (
                  <Download size={16} />
                )}
                Download
              </button>
            </div>
          </>
        )}
      </div>
    </div>
  );
}
