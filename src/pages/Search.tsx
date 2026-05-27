import { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import MasonryGrid from '../components/posts/MasonryGrid';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { ArrowLeft, X } from 'lucide-react';

interface Post {
  id: string;
  user_id: string;
  title: string;
  description: string;
  image_url: string;
  source_url: string;
  category: string;
  tags: string[];
  aspect_ratio: number;
  created_at: string;
  profiles: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string;
  };
  likes_count?: number;
  user_has_liked?: boolean;
  user_has_saved?: boolean;
}

const SUGGESTIONS = [
  'Home decor',
  'Travel photography',
  'Art and design',
  'DIY crafts',
  'Fashion ideas',
  'Food recipes',
  'Architecture',
  'Nature photography',
  'Wedding ideas',
  'Fitness motivation',
  'Minimalist design',
  'Outdoor adventures',
];

const CATEGORIES = [
  'All',
  'Art',
  'Photography',
  'Architecture',
  'Design',
  'DIY & Crafts',
  'Fashion',
  'Food & Drinks',
  'Travel',
  'Nature',
  'Home Decor',
  'Fitness',
];

export default function Search() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { user } = useAuth();
  const query = searchParams.get('q') || '';
  const [searchInput, setSearchInput] = useState(query);
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeCategory, setActiveCategory] = useState(searchParams.get('category') || 'All');

  useEffect(() => {
    if (query || activeCategory !== 'All') {
      performSearch();
    }
  }, [query, activeCategory]);

  useEffect(() => {
    setSearchInput(query);
  }, [query]);

  const performSearch = useCallback(async () => {
    setLoading(true);
    try {
      let dataQuery = supabase
        .from('posts')
        .select(`
          *,
          profiles (
            id,
            username,
            display_name,
            avatar_url
          )
        `);

      if (activeCategory !== 'All') {
        dataQuery = dataQuery.eq('category', activeCategory);
      }

      if (query) {
        dataQuery = dataQuery.or(`title.ilike.%${query}%,description.ilike.%${query}%,tags.cs.["${query}"]`);
      }

      const { data, error } = await dataQuery.order('created_at', { ascending: false }).limit(50);

      if (error) throw error;

      setPosts(data?.map(p => ({
        ...p,
        user_has_liked: false,
        user_has_saved: false,
      })) || []);
    } catch (error) {
      console.error('Error searching posts:', error);
    } finally {
      setLoading(false);
    }
  }, [query, activeCategory]);

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchInput.trim()) {
      const params = new URLSearchParams();
      params.set('q', searchInput.trim());
      if (activeCategory !== 'All') {
        params.set('category', activeCategory);
      }
      navigate(`/search?${params.toString()}`);
    }
  };

  const handleClearSearch = () => {
    setSearchInput('');
    navigate('/');
  };

  const handleLikePost = async (postId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }

    const postIndex = posts.findIndex(p => p.id === postId);
    if (postIndex === -1) return;

    const post = posts[postIndex];
    const newLikedState = !post.user_has_liked;

    setPosts(prev =>
      prev.map(p =>
        p.id === postId
          ? { ...p, user_has_liked: newLikedState, likes_count: (p.likes_count || 0) + (newLikedState ? 1 : -1) }
          : p
      )
    );

    try {
      if (newLikedState) {
        await supabase.from('likes').insert({ user_id: user.id, post_id: postId });
      } else {
        await supabase.from('likes').delete().eq('user_id', user.id).eq('post_id', postId);
      }
    } catch (error) {
      console.error('Error updating like:', error);
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? { ...p, user_has_liked: !newLikedState, likes_count: (p.likes_count || 0) + (newLikedState ? -1 : 1) }
            : p
        )
      );
    }
  };

  const handleSavePost = async (postId: string) => {
    if (!user) {
      navigate('/login');
      return;
    }
  };

  return (
    <div className="min-h-screen bg-white">
      <Sidebar />
      <Header />

      <div className="md:ml-72 mt-16 max-w-screen-2xl mx-auto px-4 py-6">
        <div className="flex items-center gap-4 mb-6">
          <button
            onClick={() => navigate(-1)}
            className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
          >
            <ArrowLeft className="w-5 h-5 text-gray-600" />
          </button>

          <form onSubmit={handleSearch} className="flex-1 max-w-2xl">
            <div className="relative">
              <input
                type="text"
                value={searchInput}
                onChange={(e) => setSearchInput(e.target.value)}
                placeholder="Search for ideas"
                className="w-full px-5 py-3 bg-gray-100 rounded-full focus:outline-none focus:ring-2 focus:ring-gray-900 focus:bg-white transition-all pr-10"
              />
              {searchInput && (
                <button
                  type="button"
                  onClick={handleClearSearch}
                  className="absolute right-3 top-1/2 -translate-y-1/2 w-6 h-6 bg-gray-300 rounded-full flex items-center justify-center hover:bg-gray-400 transition-colors"
                >
                  <X className="w-3 h-3 text-gray-700" />
                </button>
              )}
            </div>
          </form>
        </div>

        {!query && !loading && (
          <div className="py-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6">Ideas for you</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {SUGGESTIONS.map(suggestion => (
                <button
                  key={suggestion}
                  onClick={() => {
                    setSearchInput(suggestion);
                    navigate(`/search?q=${encodeURIComponent(suggestion)}`);
                  }}
                  className="group relative rounded-2xl overflow-hidden aspect-[4/3]"
                >
                  <img
                    src={`https://images.pexels.com/photos/${Math.floor(Math.random() * 1000000)}/pexels-photo-${Math.floor(Math.random() * 1000000)}.jpeg?auto=compress&cs=tinysrgb&w=400`}
                    alt={suggestion}
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent" />
                  <div className="absolute bottom-4 left-4">
                    <p className="text-white font-semibold text-lg">{suggestion}</p>
                  </div>
                </button>
              ))}
            </div>
          </div>
        )}

        {(query || activeCategory !== 'All') && (
          <>
            <div className="flex overflow-x-auto gap-2 pb-4 scrollbar-hide">
              {CATEGORIES.map(category => (
                <button
                  key={category}
                  onClick={() => {
                    setActiveCategory(category);
                    const params = new URLSearchParams();
                    if (query) params.set('q', query);
                    if (category !== 'All') params.set('category', category);
                    navigate(`/search?${params.toString()}`, { replace: true });
                  }}
                  className={`px-4 py-2 rounded-full font-semibold whitespace-nowrap transition-all ${
                    activeCategory === category
                      ? 'bg-black text-white'
                      : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
                  }`}
                >
                  {category}
                </button>
              ))}
            </div>

            {query && (
              <h2 className="text-xl font-bold text-gray-900 mb-2">
                {posts.length} results for "{query}"
              </h2>
            )}

            <MasonryGrid
              posts={posts}
              loading={loading}
              onSavePost={handleSavePost}
              onLikePost={handleLikePost}
            />
          </>
        )}
      </div>
    </div>
  );
}
