import { useSearchParams } from 'react-router-dom';
import { ThumbsUp, ThumbsDown, Share2, Download, MoreHorizontal, CheckCircle, Bookmark, Loader2 } from 'lucide-react';
import { useState, useEffect } from 'react';
import api from '../api';
import QualityModal from '../components/QualityModal';

interface VideoInfo {
  title: string;
  channel: string;
  thumbnail?: string;
  duration?: number;
  qualities: number[];
}

export default function Watch() {
  const [searchParams] = useSearchParams();
  const url = searchParams.get('url');

  const [isSaving, setIsSaving] = useState(false);
  const [saved, setSaved] = useState(false);
  const [qualityOpen, setQualityOpen] = useState(false);

  const [info, setInfo] = useState<VideoInfo | null>(null);
  const [infoLoading, setInfoLoading] = useState(false);
  const [infoError, setInfoError] = useState(false);

  // Extract video ID for embed
  let videoId = '';
  if (url) {
    try {
      const parsedUrl = new URL(url);
      if (parsedUrl.hostname.includes('youtube.com')) {
        videoId = parsedUrl.searchParams.get('v') || '';
      } else if (parsedUrl.hostname.includes('youtu.be')) {
        videoId = parsedUrl.pathname.slice(1);
      }
    } catch (e) {
      console.error('Invalid URL');
    }
  }

  // Fetch real metadata (title, channel, available qualities) without saving.
  useEffect(() => {
    if (!url) return;
    setInfoLoading(true);
    setInfoError(false);
    setInfo(null);
    api
      .get<VideoInfo>('/api/videos/info', {
        params: { url },
        headers: { Authorization: `Bearer ${localStorage.getItem('token')}` },
      })
      .then((res) => setInfo(res.data))
      .catch((err) => {
        console.error('Failed to fetch video info:', err);
        setInfoError(true);
      })
      .finally(() => setInfoLoading(false));
  }, [url]);

  // Save: add the video to the user's library (history), no file download.
  const handleSave = async () => {
    if (!url) return;
    setIsSaving(true);
    try {
      await api.post('/api/videos/process', { url }, {
        headers: {
          Authorization: `Bearer ${localStorage.getItem('token')}`
        }
      });
      setSaved(true);
    } catch (error) {
      console.error("Save failed:", error);
      alert("Failed to save video.");
    } finally {
      setIsSaving(false);
    }
  };

  const displayTitle = info?.title || url || 'Unknown Video';
  const displayChannel = info?.channel || 'External Source';

  return (
    <div className="max-w-[1800px] mx-auto p-4 sm:p-6 flex flex-col lg:flex-row gap-6 lg:gap-8">
      {/* Main Content */}
      <div className="flex-1 lg:max-w-[70%]">
        <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-black shadow-lg">
          {videoId ? (
            <iframe
              className="w-full h-full"
              src={`https://www.youtube.com/embed/${videoId}?autoplay=1`}
              title="YouTube video player"
              frameBorder="0"
              allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
              allowFullScreen
            ></iframe>
          ) : (
            <div className="w-full h-full flex items-center justify-center text-white">
              {url ? "Unsupported video URL" : "No video URL provided"}
            </div>
          )}
        </div>

        <div className="mt-6">
          <h1 className="text-xl sm:text-2xl font-bold text-gray-900 dark:text-gray-100 tracking-tight line-clamp-2 break-words">
            {infoLoading ? 'Loading…' : displayTitle}
          </h1>

          <div className="flex flex-col sm:flex-row sm:items-center justify-between mt-4 gap-4">
            {/* Channel Info */}
            <div className="flex items-center space-x-4">
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-red-500 to-orange-500 flex items-center justify-center text-white font-bold border border-gray-100 dark:border-neutral-700">
                YT
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 dark:text-gray-100">{displayChannel}</h3>
                <p className="text-sm text-gray-500 dark:text-gray-400">
                  {info?.duration ? `${Math.floor(info.duration / 60)}:${String(info.duration % 60).padStart(2, '0')}` : 'YouTube'}
                </p>
              </div>
            </div>

            {/* Actions */}
            <div className="flex items-center space-x-2 overflow-x-auto no-scrollbar pb-2 sm:pb-0">
              <div className="flex bg-gray-100 dark:bg-neutral-800 rounded-full">
                <button className="flex items-center space-x-2 px-4 py-2.5 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-900 dark:text-gray-100 rounded-l-full transition-colors border-r border-gray-300/50 dark:border-neutral-700">
                  <ThumbsUp size={18} />
                  <span className="text-sm font-medium">Like</span>
                </button>
                <button className="px-4 py-2.5 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-900 dark:text-gray-100 rounded-r-full transition-colors">
                  <ThumbsDown size={18} />
                </button>
              </div>

              <button className="flex items-center space-x-2 px-4 py-2.5 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-900 dark:text-gray-100 rounded-full transition-colors">
                <Share2 size={18} />
                <span className="text-sm font-medium">Share</span>
              </button>

              {/* Save: add to library only */}
              <button
                onClick={handleSave}
                disabled={isSaving || saved || !url}
                className={`flex items-center space-x-2 px-4 py-2.5 rounded-full transition-colors ${
                  saved
                    ? 'bg-green-100 text-green-700 dark:bg-green-900/40 dark:text-green-400'
                    : isSaving
                    ? 'bg-gray-200 text-gray-500 dark:bg-neutral-800 dark:text-gray-400'
                    : 'bg-gray-900 text-white hover:bg-black dark:bg-white dark:text-black dark:hover:bg-gray-200'
                }`}
              >
                {saved ? <CheckCircle size={18} /> : isSaving ? <Loader2 size={18} className="animate-spin" /> : <Bookmark size={18} />}
                <span className="text-sm font-medium">
                  {saved ? 'Saved' : isSaving ? 'Saving...' : 'Save'}
                </span>
              </button>

              {/* Download: open quality picker, downloads the file only */}
              <button
                onClick={() => setQualityOpen(true)}
                disabled={!url || infoLoading}
                className="flex items-center space-x-2 px-4 py-2.5 bg-blue-600 text-white hover:bg-blue-700 disabled:opacity-60 rounded-full transition-colors"
              >
                <Download size={18} />
                <span className="text-sm font-medium">Download</span>
              </button>

              <button className="p-2.5 bg-gray-100 dark:bg-neutral-800 hover:bg-gray-200 dark:hover:bg-neutral-700 text-gray-900 dark:text-gray-100 rounded-full transition-colors">
                <MoreHorizontal size={18} />
              </button>
            </div>
          </div>

          {infoError && (
            <p className="mt-3 text-xs text-amber-600 dark:text-amber-400">
              Couldn't load video metadata — the download quality picker will use default options.
            </p>
          )}
        </div>
      </div>

      {/* Up Next Sidebar */}
      <div className="w-full lg:w-[30%] min-w-0 lg:min-w-[300px]">
        <h3 className="font-semibold text-lg mb-4 text-gray-900 dark:text-gray-100">Up Next</h3>
        <div className="flex flex-col space-y-4 text-gray-500 dark:text-gray-400 text-sm">
          More videos will appear here...
        </div>
      </div>

      <QualityModal
        url={url || ''}
        open={qualityOpen}
        onClose={() => setQualityOpen(false)}
        availableHeights={info?.qualities}
        title={displayTitle}
      />
    </div>
  );
}
