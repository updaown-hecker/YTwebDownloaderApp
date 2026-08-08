import { Search, Bell, User, Menu } from 'lucide-react';
import { useNavigate } from 'react-router-dom';
import { useState } from 'react';
import ThemeToggle from './ThemeToggle';
import { useUIStore } from '../store/uiStore';

export default function SearchBar() {
  const [url, setUrl] = useState('');
  const navigate = useNavigate();
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter' && url.trim()) {
      // Navigate to watch page with URL parameter
      navigate(`/watch?url=${encodeURIComponent(url.trim())}`);
      setUrl('');
    }
  };

  return (
    <header className="h-16 border-b border-gray-200/60 dark:border-neutral-800 bg-white/80 dark:bg-neutral-950/80 backdrop-blur-xl flex items-center justify-between px-4 sm:px-6 sticky top-0 z-20">
      {/* Mobile menu button */}
      <button
        type="button"
        onClick={() => setMobileNavOpen(true)}
        className="lg:hidden p-2 -ml-2 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
        aria-label="Open menu"
      >
        <Menu size={22} />
      </button>

      <div className="flex-1 max-w-2xl mx-auto flex items-center px-2">
        <div className="relative w-full group">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <Search size={18} className="text-gray-400 group-focus-within:text-gray-600 dark:group-focus-within:text-gray-300" />
          </div>
          <input
            type="text"
            placeholder="Paste YouTube link here and press Enter..."
            value={url}
            onChange={(e) => setUrl(e.target.value)}
            onKeyDown={handleKeyDown}
            className="w-full bg-gray-100/80 dark:bg-neutral-800/80 hover:bg-gray-200/50 dark:hover:bg-neutral-800 focus:bg-white dark:focus:bg-neutral-900 border border-transparent focus:border-gray-300 dark:focus:border-neutral-700 rounded-full py-2 pl-10 pr-4 text-sm outline-none transition-all duration-300 placeholder-gray-500 dark:placeholder-gray-400 text-gray-900 dark:text-gray-100 shadow-sm"
          />
        </div>
      </div>

      <div className="flex items-center space-x-1 sm:space-x-4 ml-2 sm:ml-6">
        <ThemeToggle />
        <button className="hidden sm:block p-2 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors relative">
          <Bell size={20} />
          <span className="absolute top-1.5 right-1.5 w-2 h-2 bg-red-500 rounded-full border-2 border-white dark:border-neutral-950"></span>
        </button>
        <div className="w-8 h-8 rounded-full bg-gradient-to-tr from-gray-700 to-gray-900 dark:from-gray-400 dark:to-gray-600 flex items-center justify-center shadow-md">
          <User size={16} className="text-white" />
        </div>
      </div>
    </header>
  );
}
