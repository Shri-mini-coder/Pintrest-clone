import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';
import { X, Eye, EyeOff } from 'lucide-react';

export default function Landing() {
  const navigate = useNavigate();
  const { signUp, signInWithPassword } = useAuth();
  const [showLoginModal, setShowLoginModal] = useState(false);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setLoading(true);

    try {
      if (isLogin) {
        await signInWithPassword(email, password);
      } else {
        await signUp(email, password);
      }
      navigate('/');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Authentication failed');
    } finally {
      setLoading(false);
    }
  };

  const handleScroll = () => {
    const section = document.getElementById('ideas');
    if (section) {
      section.scrollIntoView({ behavior: 'smooth' });
    }
  };

  return (
    <div className="min-h-screen bg-white overflow-x-hidden">
      {/* Navigation */}
      <nav className="sticky top-0 bg-white border-b border-gray-200 z-40 px-4 md:px-8 h-16 flex items-center justify-between">
        <div className="flex items-center gap-4 md:gap-8">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
              <span className="text-white font-bold text-lg">P</span>
            </div>
            <span className="text-xl md:text-2xl font-bold text-red-600">Pinterest</span>
          </div>
          <button className="hidden md:block text-gray-700 font-semibold hover:text-gray-900">
            Explore
          </button>
        </div>

        <div className="flex items-center gap-2 md:gap-4">
          <button
            onClick={() => {
              setIsLogin(true);
              setShowLoginModal(true);
            }}
            className="px-4 py-2 text-red-600 font-semibold hover:bg-gray-100 rounded-full transition-colors"
          >
            Log in
          </button>
          <button
            onClick={() => {
              setIsLogin(false);
              setShowLoginModal(true);
            }}
            className="px-4 py-2 bg-red-600 text-white font-semibold hover:bg-red-700 rounded-full transition-colors"
          >
            Sign up
          </button>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="px-4 md:px-8 py-12 md:py-20">
        <div className="max-w-6xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 md:gap-16 items-center">
          {/* Left Content */}
          <div className="space-y-6 md:space-y-8">
            <h1 className="text-4xl md:text-6xl font-bold text-gray-900 leading-tight">
              Create the life you love on Pinterest
            </h1>

            <div className="flex flex-col md:flex-row gap-4">
              <button
                onClick={() => {
                  setIsLogin(false);
                  setShowLoginModal(true);
                }}
                className="px-6 md:px-8 py-3 bg-red-600 text-white font-bold rounded-full hover:bg-red-700 transition-colors"
              >
                Join Pinterest for free
              </button>
              <button
                onClick={() => {
                  setIsLogin(true);
                  setShowLoginModal(true);
                }}
                className="px-6 md:px-8 py-3 bg-gray-200 text-gray-900 font-semibold rounded-full hover:bg-gray-300 transition-colors"
              >
                I already have an account
              </button>
            </div>

            {/* Scroll Indicator */}
            <button
              onClick={handleScroll}
              className="pt-8 text-gray-600 hover:text-gray-900"
            >
              <div className="animate-bounce">↓</div>
            </button>
          </div>

          {/* Right - Masonry Grid */}
          <div className="relative h-96 md:h-[600px]">
            <div className="absolute inset-0 grid grid-cols-3 gap-2 md:gap-3 perspective">
              {/* Column 1 */}
              <div className="flex flex-col gap-2 md:gap-3">
                <div className="rounded-2xl overflow-hidden transform -rotate-3 shadow-lg h-20 md:h-32">
                  <img
                    src="https://images.pexels.com/photos/1308881/pexels-photo-1308881.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop"
                    alt="Flowers"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden transform rotate-2 shadow-lg h-24 md:h-40 flex-1">
                  <img
                    src="https://images.pexels.com/photos/2931923/pexels-photo-2931923.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop"
                    alt="Fashion"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Column 2 */}
              <div className="flex flex-col gap-2 md:gap-3">
                <div className="rounded-2xl overflow-hidden transform rotate-1 shadow-lg h-28 md:h-48">
                  <img
                    src="https://images.pexels.com/photos/1729365/pexels-photo-1729365.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop"
                    alt="Home"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden transform -rotate-1 shadow-lg h-16 md:h-28">
                  <img
                    src="https://images.pexels.com/photos/2144197/pexels-photo-2144197.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop"
                    alt="Food"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>

              {/* Column 3 */}
              <div className="flex flex-col gap-2 md:gap-3">
                <div className="rounded-2xl overflow-hidden transform -rotate-2 shadow-lg h-24 md:h-40">
                  <img
                    src="https://images.pexels.com/photos/1181690/pexels-photo-1181690.jpeg?auto=compress&cs=tinysrgb&w=300&h=400&fit=crop"
                    alt="Style"
                    className="w-full h-full object-cover"
                  />
                </div>
                <div className="rounded-2xl overflow-hidden transform rotate-3 shadow-lg h-20 md:h-32 flex-1">
                  <img
                    src="https://images.pexels.com/photos/1615375/pexels-photo-1615375.jpeg?auto=compress&cs=tinysrgb&w=300&h=300&fit=crop"
                    alt="Art"
                    className="w-full h-full object-cover"
                  />
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Section */}
      <section id="ideas" className="bg-gray-50 px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 text-center mb-8 md:mb-16">
            Bring your favorite ideas to life
          </h2>
          <p className="text-center text-gray-600 text-lg max-w-2xl mx-auto mb-12 md:mb-20">
            With Pinterest, you can unlock tools that spark your creativity and help you find more inspiration.
          </p>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
            {[
              {
                title: 'Discover',
                desc: 'Find millions of ideas from interior design to fashion',
                img: 'https://images.pexels.com/photos/1308881/pexels-photo-1308881.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop',
              },
              {
                title: 'Save',
                desc: 'Collect your favorites and organize them however you like',
                img: 'https://images.pexels.com/photos/2144197/pexels-photo-2144197.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop',
              },
              {
                title: 'Create',
                desc: 'Share your own ideas and inspire others',
                img: 'https://images.pexels.com/photos/1615375/pexels-photo-1615375.jpeg?auto=compress&cs=tinysrgb&w=500&h=400&fit=crop',
              },
            ].map((item, i) => (
              <div key={i} className="group">
                <div className="rounded-3xl overflow-hidden mb-4 h-48 md:h-64">
                  <img
                    src={item.img}
                    alt={item.title}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <h3 className="text-2xl font-bold text-gray-900 mb-2">{item.title}</h3>
                <p className="text-gray-600">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Stats Section */}
      <section className="px-4 md:px-8 py-16 md:py-24">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
            {[
              { num: '400M+', label: 'Monthly users' },
              { num: '500B+', label: 'Pins saved' },
              { num: '1T+', label: 'Ideas explored' },
              { num: '1M+', label: 'Creators' },
            ].map((stat, i) => (
              <div key={i}>
                <p className="text-3xl md:text-4xl font-bold text-gray-900">{stat.num}</p>
                <p className="text-gray-600 text-sm md:text-base mt-2">{stat.label}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-black text-white px-4 md:px-8 py-12 md:py-16">
        <div className="max-w-6xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-5 gap-6 md:gap-12 mb-8">
            <div className="col-span-2 md:col-span-1">
              <div className="flex items-center gap-2 mb-4">
                <div className="w-6 h-6 bg-white rounded-full flex items-center justify-center">
                  <span className="text-black text-xs font-bold">P</span>
                </div>
                <span className="text-lg font-bold">Pinterest</span>
              </div>
            </div>
            <div>
              <h4 className="font-bold mb-3">Get the app</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">iOS</a></li>
                <li><a href="#" className="hover:underline">Android</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">Quick links</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">Explore</a></li>
                <li><a href="#" className="hover:underline">Shop</a></li>
                <li><a href="#" className="hover:underline">Users</a></li>
              </ul>
            </div>
            <div>
              <h4 className="font-bold mb-3">Policies</h4>
              <ul className="space-y-2 text-sm">
                <li><a href="#" className="hover:underline">Terms</a></li>
                <li><a href="#" className="hover:underline">Privacy</a></li>
              </ul>
            </div>
          </div>
          <div className="border-t border-gray-700 pt-6 text-center text-gray-400 text-sm">
            <p>&copy; 2024 Pinterest Clone. All rights reserved.</p>
          </div>
        </div>
      </footer>

      {/* Login/Signup Modal */}
      {showLoginModal && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowLoginModal(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-2xl z-50 w-full max-w-sm mx-4 md:mx-0 max-h-[90vh] overflow-y-auto">
            <div className="p-6">
              <button
                onClick={() => setShowLoginModal(false)}
                className="absolute top-4 right-4 p-2 hover:bg-gray-100 rounded-full transition-colors"
              >
                <X className="w-6 h-6 text-gray-600" />
              </button>

              <div className="text-center mb-6">
                <div className="flex items-center justify-center gap-2 mb-4">
                  <div className="w-8 h-8 bg-red-600 rounded-full flex items-center justify-center">
                    <span className="text-white font-bold">P</span>
                  </div>
                  <span className="text-2xl font-bold text-red-600">Pinterest</span>
                </div>
                <h2 className="text-2xl font-bold text-gray-900 mb-1">
                  {isLogin ? 'Welcome back' : 'Welcome to Pinterest'}
                </h2>
                <p className="text-gray-600">{isLogin ? 'Sign in to your account' : 'Find new ideas to try'}</p>
              </div>

              <form onSubmit={handleSubmit} className="space-y-4">
                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Email</label>
                  <input
                    type="email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="your@email.com"
                    className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                    required
                  />
                </div>

                <div>
                  <label className="block text-sm font-semibold text-gray-900 mb-2">Password</label>
                  <div className="relative">
                    <input
                      type={showPassword ? 'text' : 'password'}
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      placeholder="Create a password"
                      className="w-full px-4 py-3 border border-gray-300 rounded-lg focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent pr-10"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-3 text-gray-600 hover:text-gray-900"
                    >
                      {showPassword ? <EyeOff className="w-5 h-5" /> : <Eye className="w-5 h-5" />}
                    </button>
                  </div>
                </div>

                {error && (
                  <div className="p-3 bg-red-50 border border-red-200 rounded-lg">
                    <p className="text-sm text-red-600">{error}</p>
                  </div>
                )}

                <button
                  type="submit"
                  disabled={loading}
                  className="w-full py-3 bg-red-600 text-white font-bold rounded-lg hover:bg-red-700 transition-colors disabled:opacity-50"
                >
                  {loading ? (isLogin ? 'Logging in...' : 'Creating account...') : isLogin ? 'Log in' : 'Continue'}
                </button>
              </form>

              <div className="mt-6 text-center text-sm">
                {isLogin ? (
                  <p className="text-gray-600">
                    Don't have an account?{' '}
                    <button
                      onClick={() => {
                        setIsLogin(false);
                        setError('');
                      }}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Sign up
                    </button>
                  </p>
                ) : (
                  <p className="text-gray-600">
                    Already have an account?{' '}
                    <button
                      onClick={() => {
                        setIsLogin(true);
                        setError('');
                      }}
                      className="text-red-600 font-semibold hover:underline"
                    >
                      Log in
                    </button>
                  </p>
                )}
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
