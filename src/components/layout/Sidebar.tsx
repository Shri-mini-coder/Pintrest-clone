import { useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { Home, Compass, Bookmark, Plus, Bell, Mail, Settings, HelpCircle, Menu, X } from 'lucide-react';

export default function Sidebar() {
  const [isOpen, setIsOpen] = useState(false);
  const location = useLocation();

  const isActive = (path: string) => location.pathname === path;

  const mainItems = [
    { icon: Home, label: 'Home', path: '/', id: 'home' },
    { icon: Compass, label: 'Explore', path: '/explore', id: 'explore' },
  ];

  const boardsItems = [
    { icon: Bookmark, label: 'Your boards', path: '/boards', id: 'boards' },
  ];

  const actionItems = [
    { icon: Plus, label: 'Create', path: '/create', id: 'create' },
  ];

  const secondaryItems = [
    { icon: Bell, label: 'Updates', path: '/updates', id: 'updates' },
    { icon: Mail, label: 'Messages', path: '/messages', id: 'messages' },
  ];

  const footerItems = [
    { icon: Settings, label: 'Settings', path: '/settings', id: 'settings' },
    { icon: HelpCircle, label: 'Help & support', path: '/help', id: 'help' },
  ];

  const sidebarContent = (
    <>
      <Link to="/" className="flex items-center gap-2 mb-8 group">
        <div className="w-10 h-10 bg-red-600 rounded-full flex items-center justify-center group-hover:bg-red-700 transition-colors">
          <span className="text-white text-xl font-bold">P</span>
        </div>
        <span className="text-2xl font-bold text-red-600">Pinterest</span>
      </Link>

      <nav className="flex-1 space-y-2">
        {mainItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-semibold transition-all ${
                active
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="border-t border-gray-200 my-4"></div>

        {boardsItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-semibold transition-all ${
                active
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="border-t border-gray-200 my-4"></div>

        {actionItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-semibold transition-all ${
                active
                  ? 'bg-red-100 text-red-600'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}

        <div className="border-t border-gray-200 my-4"></div>

        {secondaryItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-semibold transition-all ${
                active
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </nav>

      <div className="space-y-2 border-t border-gray-200 pt-4">
        {footerItems.map(item => {
          const Icon = item.icon;
          const active = isActive(item.path);
          return (
            <Link
              key={item.id}
              to={item.path}
              className={`flex items-center gap-4 px-4 py-3 rounded-full font-semibold transition-all ${
                active
                  ? 'bg-gray-200 text-gray-900'
                  : 'text-gray-700 hover:bg-gray-100'
              }`}
            >
              <Icon className="w-6 h-6" />
              <span>{item.label}</span>
            </Link>
          );
        })}
      </div>
    </>
  );

  return (
    <>
      {/* Mobile Menu Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed md:hidden bottom-6 right-6 w-14 h-14 bg-red-600 text-white rounded-full flex items-center justify-center shadow-lg hover:bg-red-700 transition-colors z-30"
      >
        {isOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
      </button>

      {/* Desktop Sidebar */}
      <div className="hidden md:block fixed left-0 top-0 h-screen w-72 bg-white border-r border-gray-200 overflow-y-auto flex flex-col p-4 z-40">
        {sidebarContent}
      </div>

      {/* Mobile Sidebar */}
      {isOpen && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 md:hidden z-20"
            onClick={() => setIsOpen(false)}
          />
          <div className="fixed left-0 top-0 h-screen w-72 bg-white border-r border-gray-200 overflow-y-auto flex flex-col p-4 z-30 md:hidden">
            {sidebarContent}
          </div>
        </>
      )}
    </>
  );
}
