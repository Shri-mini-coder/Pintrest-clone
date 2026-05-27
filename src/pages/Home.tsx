import { useState, useEffect, useCallback } from 'react';
import MasonryGrid from '../components/posts/MasonryGrid';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import { useNavigate } from 'react-router-dom';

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

export default function Home() {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [posts, setPosts] = useState<Post[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeCategory, setActiveCategory] = useState('All');
  const [page, setPage] = useState(0);
  const [hasMore, setHasMore] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);

  const POSTS_PER_PAGE = 20;

  const fetchPosts = useCallback(async (pageNum: number, category: string, append: boolean = false) => {
    if (!append) {
      setLoading(true);
    } else {
      setLoadingMore(true);
    }

    try {
      const from = pageNum * POSTS_PER_PAGE;
      const to = from + POSTS_PER_PAGE - 1;

      let query = supabase
        .from('posts')
        .select(`
          *,
          profiles (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .order('created_at', { ascending: false })
        .range(from, to);

      if (category !== 'All') {
        query = query.eq('category', category);
      }

      const { data, error } = await query;

      if (error) throw error;

      const postsWithLikesCheck = data?.map(post => ({
        ...post,
        user_has_liked: false,
        user_has_saved: false,
      })) || [];

      if (postsWithLikesCheck.length < POSTS_PER_PAGE) {
        setHasMore(false);
      }

      if (append) {
        setPosts(prev => [...prev, ...postsWithLikesCheck]);
      } else {
        setPosts(postsWithLikesCheck);
        window.scrollTo(0, 0);
      }
    } catch (error) {
      console.error('Error fetching posts:', error);
    } finally {
      setLoading(false);
      setLoadingMore(false);
    }
  }, []);

  useEffect(() => {
    setPosts([]);
    setPage(0);
    setHasMore(true);
    fetchPosts(0, activeCategory, false);
  }, [activeCategory, fetchPosts]);

  useEffect(() => {
    if (page > 0) {
      fetchPosts(page, activeCategory, true);
    }
  }, [page, activeCategory, fetchPosts]);

  const handleScroll = useCallback(() => {
    if (
      window.innerHeight + document.documentElement.scrollTop >=
      document.documentElement.offsetHeight - 500
    ) {
      if (!loadingMore && hasMore) {
        setPage(prev => prev + 1);
      }
    }
  }, [loadingMore, hasMore]);

  useEffect(() => {
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [handleScroll]);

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
          ? {
              ...p,
              user_has_liked: newLikedState,
              likes_count: (p.likes_count || 0) + (newLikedState ? 1 : -1),
            }
          : p
      )
    );

    try {
      if (newLikedState) {
        await supabase.from('likes').insert({
          user_id: user.id,
          post_id: postId,
        });
      } else {
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', postId);
      }
    } catch (error) {
      console.error('Error updating like:', error);
      setPosts(prev =>
        prev.map(p =>
          p.id === postId
            ? {
                ...p,
                user_has_liked: !newLikedState,
                likes_count: (p.likes_count || 0) + (newLikedState ? -1 : 1),
              }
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

      <main className="md:ml-72 mt-16 pt-6">
        <div className="px-4 md:px-6">
          <div className="flex overflow-x-auto gap-2 pb-4 scrollbar-hide">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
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
        </div>

        <div className="px-4 md:px-6">
          {posts.length === 0 && !loading ? (
            <div className="text-center py-20">
              <p className="text-gray-500 text-lg">No posts available</p>
            </div>
          ) : (
            <MasonryGrid
              posts={posts}
              loading={loading}
              onSavePost={handleSavePost}
              onLikePost={handleLikePost}
            />
          )}

          {loadingMore && (
            <div className="flex justify-center py-8">
              <div className="w-10 h-10 border-4 border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
            </div>
          )}

          {!hasMore && !loading && posts.length > 0 && (
            <div className="text-center py-8 text-gray-500">
              No more pins to show
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
