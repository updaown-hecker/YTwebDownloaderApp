import { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import api from '../api';
import VideoCardMenu from './VideoCardMenu';

export default function VideoGrid() {
  const [videos, setVideos] = useState<any[]>([]);

  const fetchVideos = () => {
    api.get('/api/history', {
      headers: {
        Authorization: `Bearer ${localStorage.getItem('token')}`
      }
    })
    .then(res => setVideos(res.data))
    .catch(err => console.error("Failed to fetch videos:", err));
  };

  useEffect(() => {
    fetchVideos();
  }, []);

  // Remove a deleted card from the grid without refetching.
  const handleDeleted = (historyId: number) => {
    setVideos((prev) => prev.filter((v) => v.id !== historyId));
  };

  return (
    <div className="p-4 sm:p-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-x-4 gap-y-8">
        {videos.map((video) => (
          <Link to={`/watch?url=${encodeURIComponent(video.url)}`} key={video.id} className="group flex flex-col cursor-pointer">
            <div className="relative w-full aspect-video rounded-2xl overflow-hidden bg-gray-200 dark:bg-neutral-800 mb-3 shadow-sm group-hover:shadow-md transition-all duration-300">
              <img
                src={`https://img.youtube.com/vi/${video.url.split('v=')[1]?.split('&')[0] || video.url.split('/').pop()}/maxresdefault.jpg`}
                alt={video.title}
                className="w-full h-full object-cover transform group-hover:scale-105 transition-transform duration-500"
                onError={(e) => {
                  (e.target as HTMLImageElement).src = 'https://picsum.photos/seed/fallback/640/360';
                }}
              />
              <div className="absolute bottom-2 right-2 bg-black/70 backdrop-blur-md text-white text-xs px-2 py-1 rounded-md font-medium">
                Saved
              </div>
            </div>

            <div className="flex space-x-3 pr-4">
              <div className="w-9 h-9 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex-shrink-0 mt-0.5 border border-gray-100 dark:border-neutral-700 flex items-center justify-center text-white text-xs font-bold">
                YT
              </div>
              <div className="flex flex-col flex-1 min-w-0">
                <h3 className="text-sm font-semibold text-gray-900 dark:text-gray-100 line-clamp-2 leading-tight group-hover:text-blue-600 dark:group-hover:text-blue-400 transition-colors">
                  {video.title}
                </h3>
                <div className="text-sm text-gray-500 dark:text-gray-400 mt-1 flex flex-col">
                  <div className="flex items-center text-xs mt-0.5">
                    <span>{new Date(video.processed_at).toLocaleDateString()}</span>
                  </div>
                </div>
              </div>
              <VideoCardMenu
                historyId={video.id}
                url={video.url}
                onDeleted={handleDeleted}
              />
            </div>
          </Link>
        ))}
        {videos.length === 0 && (
          <div className="col-span-full flex flex-col items-center justify-center py-20 text-gray-500 dark:text-gray-400">
            <p className="text-lg font-medium">No videos saved yet.</p>
            <p className="text-sm">Paste a YouTube link in the search bar to get started.</p>
          </div>
        )}
      </div>
    </div>
  );
}
