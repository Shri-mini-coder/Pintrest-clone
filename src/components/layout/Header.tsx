import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../../hooks/useAuth';
import { Search, Mic, ChevronDown, User, Settings, LogOut } from 'lucide-react';

export default function Header() {
  const { user, signOut } = useAuth();
  const navigate = useNavigate();
  const [searchQuery, setSearchQuery] = useState('');
  const [showProfileMenu, setShowProfileMenu] = useState(false);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
    }
  };

  const handleSignOut = async () => {
    await signOut();
    navigate('/login');
  };

  return (
    <header className="fixed top-0 left-0 md:left-72 right-0 h-16 bg-white border-b border-gray-200 px-4 md:px-6 z-50 flex items-center justify-between gap-4">
      <form onSubmit={handleSearch} className="hidden md:block flex-1 max-w-2xl">
        <div className="relative flex items-center bg-gray-100 rounded-full px-4 py-2 hover:bg-gray-200 transition-colors focus-within:ring-2 focus-within:ring-red-500">
          <Search className="w-5 h-5 text-gray-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search for ideas"
            className="w-full ml-2 bg-transparent focus:outline-none text-gray-900 placeholder-gray-500"
          />
        </div>
      </form>

      <div className="flex items-center gap-2 md:gap-4">
        <button className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors">
          <Mic className="w-6 h-6 text-gray-600" />
        </button>

        {user ? (
          <div className="relative">
            <button
              onClick={() => setShowProfileMenu(!showProfileMenu)}
              className="flex items-center gap-1 px-2 py-1 rounded-full hover:bg-gray-100 transition-colors"
            >
              <img
                src={`https://ui-avatars.com/api/?name=${user.email}&background=random`}
                alt="Profile"
                className="w-8 h-8 rounded-full object-cover"
              />
              <ChevronDown className="w-4 h-4 text-gray-600" />
            </button>

            {showProfileMenu && (
              <>
                <div
                  className="fixed inset-0 z-10"
                  onClick={() => setShowProfileMenu(false)}
                />
                <div className="absolute right-0 top-full mt-2 w-64 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20">
                  <div className="px-4 py-3 border-b border-gray-100">
                    <p className="font-medium text-gray-900">{user.user_metadata?.display_name || user.email}</p>
                    <p className="text-sm text-gray-500">@{user.user_metadata?.username || user.email?.split('@')[0]}</p>
                  </div>

                  <div className="py-2">
                    <button
                      onClick={() => {
                        navigate(`/user/${user.user_metadata?.username || user.email?.split('@')[0]}`);
                        setShowProfileMenu(false);
                      }}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors w-full text-left"
                    >
                      <User className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-900">Your profile</span>
                    </button>
                    <button
                      onClick={() => {
                        navigate('/settings');
                        setShowProfileMenu(false);
                      }}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors w-full text-left"
                    >
                      <Settings className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-900">Settings</span>
                    </button>
                  </div>

                  <div className="border-t border-gray-100 pt-2">
                    <button
                      onClick={handleSignOut}
                      className="flex items-center gap-3 px-4 py-2 hover:bg-gray-50 transition-colors w-full text-left"
                    >
                      <LogOut className="w-5 h-5 text-gray-600" />
                      <span className="text-gray-900">Log out</span>
                    </button>
                  </div>
                </div>
              </>
            )}
          </div>
        ) : (
          <div className="flex items-center gap-2">
            <button
              onClick={() => navigate('/login')}
              className="px-4 py-2 font-semibold text-gray-700 hover:bg-gray-100 rounded-full transition-colors"
            >
              Log in
            </button>
            <button
              onClick={() => navigate('/register')}
              className="px-4 py-2 font-semibold text-white bg-red-600 hover:bg-red-700 rounded-full transition-colors"
            >
              Sign up
            </button>
          </div>
        )}
      </div>
    </header>
  );
}
