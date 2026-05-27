import { useState, useEffect } from 'react';
import { useParams, Link, useNavigate } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Button from '../components/ui/Button';
import MasonryGrid from '../components/posts/MasonryGrid';
import { Settings, UserPlus, UserCheck } from 'lucide-react';

interface Profile {
  id: string;
  username: string;
  display_name: string;
  bio: string;
  avatar_url: string;
  website_url: string;
  created_at: string;
}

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

interface Board {
  id: string;
  user_id: string;
  name: string;
  description: string;
  cover_image_url: string;
  is_private: boolean;
  created_at: string;
  posts_count?: number;
}

export default function Profile() {
  const { username } = useParams<{ username: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [profile, setProfile] = useState<Profile | null>(null);
  const [posts, setPosts] = useState<Post[]>([]);
  const [boards, setBoards] = useState<Board[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeTab, setActiveTab] = useState<'created' | 'saved'>('created');
  const [isFollowing, setIsFollowing] = useState(false);
  const [followersCount, setFollowersCount] = useState(0);
  const [followingCount, setFollowingCount] = useState(0);

  const isOwnProfile = user?.user_metadata?.username === username || user?.email?.split('@')[0] === username;

  useEffect(() => {
    if (username) {
      fetchProfile();
    }
  }, [username]);

  const fetchProfile = async () => {
    try {
      setLoading(true);

      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('username', username)
        .single();

      if (profileError || !profileData) {
        console.error('Profile not found:', profileError);
        navigate('/');
        return;
      }

      setProfile(profileData);

      const { data: postsData } = await supabase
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
        .eq('user_id', profileData.id)
        .order('created_at', { ascending: false });

      if (postsData) {
        setPosts(postsData.map(p => ({
          ...p,
          user_has_liked: false,
          user_has_saved: false,
        })));
      }

      const { data: boardsData } = await supabase
        .from('boards')
        .select('*')
        .eq('user_id', profileData.id)
        .or(`is_private.is.false, user_id.eq.${user?.id}`)
        .order('created_at', { ascending: false });

      if (boardsData) {
        setBoards(boardsData);
      }

      const { count: followersCountData } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('following_id', profileData.id);
      setFollowersCount(followersCountData || 0);

      const { count: followingCountData } = await supabase
        .from('followers')
        .select('*', { count: 'exact', head: true })
        .eq('follower_id', profileData.id);
      setFollowingCount(followingCountData || 0);

      if (user && user.id !== profileData.id) {
        const { data: followData } = await supabase
          .from('followers')
          .select('follower_id')
          .eq('follower_id', user.id)
          .eq('following_id', profileData.id)
          .maybeSingle();

        setIsFollowing(!!followData);
      }
    } catch (error) {
      console.error('Error fetching profile:', error);
    } finally {
      setLoading(false);
    }
  };

  const handleFollow = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    if (!profile) return;

    const newFollowState = !isFollowing;
    setIsFollowing(newFollowState);
    setFollowersCount(prev => prev + (newFollowState ? 1 : -1));

    try {
      if (newFollowState) {
        await supabase.from('followers').insert({
          follower_id: user.id,
          following_id: profile.id,
        });
      } else {
        await supabase
          .from('followers')
          .delete()
          .eq('follower_id', user.id)
          .eq('following_id', profile.id);
      }
    } catch (error) {
      console.error('Error updating follow:', error);
      setIsFollowing(!newFollowState);
      setFollowersCount(prev => prev + (newFollowState ? -1 : 1));
    }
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

  if (loading) {
    return (
      <div className="min-h-screen bg-white">
        <Sidebar />
        <Header />
        <div className="ml-72 mt-16 flex items-center justify-center py-20">
          <div className="w-12 h-12 border-4 border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
        </div>
      </div>
    );
  }

  if (!profile) {
    return (
      <div className="min-h-screen bg-white">
        <Sidebar />
        <Header />
        <div className="ml-72 mt-16 text-center py-20">
          <p className="text-gray-600">User not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Sidebar />
      <Header />

      <div className="md:ml-72 mt-16 max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col items-center text-center">
          <img
            src={profile.avatar_url || `https://ui-avatars.com/api/?name=${profile.username}&background=random&size=200`}
            alt={profile.username}
            className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
          />

          <h1 className="text-3xl font-bold text-gray-900 mt-4">
            {profile.display_name || profile.username}
          </h1>
          <p className="text-gray-500">@{profile.username}</p>

          {profile.bio && (
            <p className="text-gray-700 mt-3 max-w-md">{profile.bio}</p>
          )}

          {profile.website_url && (
            <a
              href={profile.website_url}
              target="_blank"
              rel="noopener noreferrer"
              className="text-red-600 hover:underline mt-2"
            >
              {profile.website_url.replace(/^https?:\/\//, '')}
            </a>
          )}

          <div className="flex items-center gap-6 mt-4 text-sm">
            <div className="text-center">
              <p className="font-bold text-gray-900">{posts.length}</p>
              <p className="text-gray-500">pins</p>
            </div>
            <div className="text-center cursor-pointer hover:opacity-70">
              <p className="font-bold text-gray-900">{followersCount}</p>
              <p className="text-gray-500">followers</p>
            </div>
            <div className="text-center cursor-pointer hover:opacity-70">
              <p className="font-bold text-gray-900">{followingCount}</p>
              <p className="text-gray-500">following</p>
            </div>
          </div>

          <div className="flex items-center gap-3 mt-6">
            {isOwnProfile ? (
              <>
                <Button
                  variant="secondary"
                  onClick={() => navigate('/settings')}
                >
                  Edit profile
                </Button>
                <Button
                  variant="ghost"
                  onClick={() => navigate('/settings')}
                  className="!px-3"
                >
                  <Settings className="w-5 h-5" />
                </Button>
              </>
            ) : (
              <>
                <Button
                  variant={isFollowing ? 'secondary' : 'primary'}
                  onClick={handleFollow}
                  className="flex items-center gap-2"
                >
                  {isFollowing ? (
                    <>
                      <UserCheck className="w-4 h-4" />
                      Following
                    </>
                  ) : (
                    <>
                      <UserPlus className="w-4 h-4" />
                      Follow
                    </>
                  )}
                </Button>
                <Button variant="secondary">Message</Button>
              </>
            )}
          </div>
        </div>

        {boards.length > 0 && (
          <div className="mt-12">
            <h2 className="text-xl font-bold text-gray-900 mb-4">Boards</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
              {boards.map(board => (
                <Link
                  key={board.id}
                  to={`/board/${board.id}`}
                  className="group"
                >
                  <div className="relative rounded-2xl overflow-hidden aspect-[4/3]">
                    <img
                      src={board.cover_image_url || 'https://images.pexels.com/photos/1964471/pexels-photo-1964471.jpeg?auto=compress&cs=tinysrgb&w=400'}
                      alt={board.name}
                      className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                    />
                    {board.is_private && (
                      <div className="absolute top-2 right-2 bg-black bg-opacity-60 px-2 py-1 rounded-full text-white text-xs">
                        Private
                      </div>
                    )}
                  </div>
                  <h3 className="font-semibold text-gray-900 mt-2">{board.name}</h3>
                  <p className="text-sm text-gray-500">{board.posts_count || 0} pins</p>
                </Link>
              ))}
            </div>
          </div>
        )}

        <div className="mt-12">
          <div className="flex items-center gap-6 border-b border-gray-200 mb-6">
            <button
              onClick={() => setActiveTab('created')}
              className={`pb-4 font-semibold transition-colors ${
                activeTab === 'created'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Created
            </button>
            <button
              onClick={() => setActiveTab('saved')}
              className={`pb-4 font-semibold transition-colors ${
                activeTab === 'saved'
                  ? 'text-gray-900 border-b-2 border-gray-900'
                  : 'text-gray-500 hover:text-gray-700'
              }`}
            >
              Saved
            </button>
          </div>

          {activeTab === 'created' && (
            posts.length > 0 ? (
              <MasonryGrid
                posts={posts}
                onSavePost={handleSavePost}
                onLikePost={handleLikePost}
              />
            ) : (
              <div className="text-center py-12">
                <p className="text-gray-500">No pins yet</p>
                {isOwnProfile && (
                  <Button variant="primary" className="mt-4" onClick={() => navigate('/create')}>
                    Create your first pin
                  </Button>
                )}
              </div>
            )
          )}

          {activeTab === 'saved' && (
            <div className="text-center py-12">
              <p className="text-gray-500">Saved pins will appear here</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
