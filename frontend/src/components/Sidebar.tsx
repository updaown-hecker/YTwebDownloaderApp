import { Home, Compass, PlaySquare, Clock, ThumbsUp, Settings, X } from 'lucide-react';
import { NavLink } from 'react-router-dom';
import { useUIStore } from '../store/uiStore';

export default function Sidebar() {
  const mobileNavOpen = useUIStore((s) => s.mobileNavOpen);
  const setMobileNavOpen = useUIStore((s) => s.setMobileNavOpen);

  const navItems = [
    { icon: Home, label: 'Home', path: '/' },
    { icon: Compass, label: 'Explore', path: '/explore' },
    { icon: PlaySquare, label: 'Subscriptions', path: '/subscriptions' },
  ];

  const libraryItems = [
    { icon: Clock, label: 'History', path: '/history' },
    { icon: ThumbsUp, label: 'Liked Videos', path: '/liked' },
  ];

  const bottomItems = [
    { icon: Settings, label: 'Settings', path: '/settings' },
  ];

  const renderLinks = (items: any[]) => (
    <div className="flex flex-col space-y-1">
      {items.map((item) => (
        <NavLink
          key={item.label}
          to={item.path}
          onClick={() => setMobileNavOpen(false)}
          className={({ isActive }) =>
            `flex items-center space-x-3 px-3 py-2 rounded-xl transition-all duration-200 ${
              isActive
                ? 'bg-gray-200/80 dark:bg-neutral-800 text-gray-900 dark:text-gray-100 font-medium'
                : 'text-gray-600 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800/60 hover:text-gray-900 dark:hover:text-gray-100'
            }`
          }
        >
          <item.icon size={20} className="stroke-[2]" />
          <span className="text-sm">{item.label}</span>
        </NavLink>
      ))}
    </div>
  );

  return (
    <aside
      className={`w-64 h-screen border-r border-gray-200/60 dark:border-neutral-800 bg-gray-50/50 dark:bg-neutral-950/95 backdrop-blur-xl flex flex-col p-4 fixed left-0 top-0 z-40 transform transition-transform duration-300 lg:translate-x-0 ${
        mobileNavOpen ? 'translate-x-0' : '-translate-x-full'
      }`}
    >
      <div className="flex items-center justify-between space-x-2 px-2 mb-8">
        <div className="flex items-center space-x-2">
          <div className="w-8 h-8 bg-black dark:bg-white rounded-lg flex items-center justify-center">
            <PlaySquare size={18} className="text-white dark:text-black" />
          </div>
          <span className="text-lg font-semibold tracking-tight text-gray-900 dark:text-gray-100">
            Yt-Downloader
          </span>
        </div>
        {/* Close button (mobile only) */}
        <button
          type="button"
          onClick={() => setMobileNavOpen(false)}
          className="lg:hidden p-1.5 text-gray-500 dark:text-gray-400 hover:bg-gray-100 dark:hover:bg-neutral-800 rounded-full transition-colors"
          aria-label="Close menu"
        >
          <X size={18} />
        </button>
      </div>

      <div className="flex-1 overflow-y-auto space-y-8">
        <div>
          <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 mb-2 px-2 uppercase tracking-wider">
            Menu
          </div>
          {renderLinks(navItems)}
        </div>

        <div>
          <div className="text-xs font-semibold text-gray-400 dark:text-gray-500 mb-2 px-2 uppercase tracking-wider">
            Library
          </div>
          {renderLinks(libraryItems)}
        </div>
      </div>

      <div className="mt-auto pt-4 border-t border-gray-200/60 dark:border-neutral-800">
        {renderLinks(bottomItems)}
      </div>
    </aside>
  );
}
