import { useState, useEffect, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { Heart, Bookmark, ExternalLink, MoreHorizontal, Trash2 } from 'lucide-react';
import { supabase } from '../../lib/supabase';
import { useAuth } from '../../hooks/useAuth';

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

interface MasonryGridProps {
  posts: Post[];
  loading?: boolean;
  onSavePost?: (postId: string) => void;
  onLikePost?: (postId: string) => void;
}

export default function MasonryGrid({ posts, loading, onSavePost, onLikePost }: MasonryGridProps) {
  const [loadedImages, setLoadedImages] = useState<Set<string>>(new Set());

  const handleImageLoad = (postId: string) => {
    setLoadedImages(prev => new Set(prev).add(postId));
  };

  if (loading) {
    return (
      <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
        {[...Array(12)].map((_, i) => (
          <div key={i} className="break-inside-avoid mb-4">
            <div className="bg-gray-200 rounded-2xl overflow-hidden animate-pulse">
              <div style={{ height: Math.random() * 200 + 200 }}></div>
            </div>
          </div>
        ))}
      </div>
    );
  }

  if (posts.length === 0) {
    return (
      <div className="flex flex-col items-center justify-center py-20">
        <div className="text-center max-w-md">
          <div className="w-24 h-24 bg-gray-100 rounded-full flex items-center justify-center mx-auto mb-6">
            <Bookmark className="w-12 h-12 text-gray-400" />
          </div>
          <h3 className="text-xl font-bold text-gray-900 mb-2">Nothing to see here yet</h3>
          <p className="text-gray-600">Check back later for more inspiration</p>
        </div>
      </div>
    );
  }

  return (
    <div className="columns-1 sm:columns-2 md:columns-3 lg:columns-4 xl:columns-5 2xl:columns-6 gap-4">
      {posts.map((post) => (
        <PostCard
          key={post.id}
          post={post}
          imageLoaded={loadedImages.has(post.id)}
          onImageLoad={() => handleImageLoad(post.id)}
          onSave={() => onSavePost?.(post.id)}
          onLike={() => onLikePost?.(post.id)}
        />
      ))}
    </div>
  );
}

interface PostCardProps {
  post: Post;
  imageLoaded: boolean;
  onImageLoad: () => void;
  onSave: () => void;
  onLike: () => void;
}

function PostCard({ post, imageLoaded, onImageLoad, onSave, onLike }: PostCardProps) {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [isHovered, setIsHovered] = useState(false);
  const [showMenu, setShowMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  const height = Math.max(150, Math.min(400, 300 * post.aspect_ratio));

  const handleDeletePost = async () => {
    if (!user || user.id !== post.user_id) return;

    setDeleting(true);

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)
        .eq('user_id', user.id);

      if (error) throw error;

      window.location.reload();
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post');
      setDeleting(false);
      setShowDeleteConfirm(false);
    }
  };

  return (
    <div className="break-inside-avoid mb-4">
      <div
        className="relative rounded-2xl overflow-hidden bg-gray-100 group cursor-pointer"
        style={{ minHeight: height }}
        onMouseEnter={() => setIsHovered(true)}
        onMouseLeave={() => {
          setIsHovered(false);
          setShowMenu(false);
        }}
      >
        <Link to={`/pin/${post.id}`}>
          <img
            src={post.image_url}
            alt={post.title}
            className={`w-full h-full object-cover transition-all duration-300 ${
              imageLoaded ? 'opacity-100' : 'opacity-0'
            } ${isHovered ? 'scale-105' : 'scale-100'}`}
            onLoad={onImageLoad}
            loading="lazy"
          />
        </Link>

        {!imageLoaded && (
          <div className="absolute inset-0 flex items-center justify-center">
            <div className="w-8 h-8 border-4 border-gray-300 border-t-red-500 rounded-full animate-spin"></div>
          </div>
        )}

        <div
          className={`absolute inset-0 bg-black transition-opacity duration-200 ${
            isHovered ? 'opacity-30' : 'opacity-0'
          }`}
        />

        {user && (
          <div
            className={`absolute top-3 right-3 flex gap-2 transition-opacity duration-200 ${
              isHovered ? 'opacity-100' : 'opacity-0'
            }`}
          >
            <button
              onClick={(e) => {
                e.preventDefault();
                onSave();
              }}
              className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-lg"
            >
              <Bookmark className="w-4 h-4 text-gray-900" />
            </button>
            {user?.id === post.user_id && (
              <div className="relative">
                <button
                  onClick={(e) => {
                    e.preventDefault();
                    setShowMenu(!showMenu);
                  }}
                  className="w-8 h-8 bg-white rounded-full flex items-center justify-center hover:bg-gray-100 transition-colors shadow-lg"
                >
                  <MoreHorizontal className="w-4 h-4 text-gray-900" />
                </button>

                {showMenu && (
                  <>
                    <div
                      className="fixed inset-0 z-10"
                      onClick={() => setShowMenu(false)}
                    />
                    <div className="absolute right-0 top-full mt-1 w-40 bg-white rounded-xl shadow-lg border border-gray-100 py-1 z-20">
                      <button
                        onClick={(e) => {
                          e.preventDefault();
                          setShowDeleteConfirm(true);
                          setShowMenu(false);
                        }}
                        className="flex items-center gap-2 w-full px-3 py-2 hover:bg-red-50 transition-colors text-red-600 text-sm"
                      >
                        <Trash2 className="w-4 h-4" />
                        Delete
                      </button>
                    </div>
                  </>
                )}
              </div>
            )}
          </div>
        )}

        {post.source_url && isHovered && (
          <a
            href={post.source_url}
            target="_blank"
            rel="noopener noreferrer"
            className="absolute bottom-16 left-3 flex items-center gap-2 bg-white px-3 py-2 rounded-full shadow-lg hover:bg-gray-100 transition-colors"
            onClick={(e) => e.stopPropagation()}
          >
            <ExternalLink className="w-4 h-4 text-gray-700" />
            <span className="text-sm font-medium text-gray-900">Visit site</span>
          </a>
        )}

        <div
          className={`absolute bottom-3 left-3 right-3 transition-opacity duration-200 ${
            isHovered ? 'opacity-100' : 'opacity-0'
          }`}
        >
          <button
            onClick={(e) => {
              e.preventDefault();
              onLike();
            }}
            className="flex items-center gap-1 bg-white px-3 py-1.5 rounded-full shadow-lg hover:bg-gray-100 transition-colors"
          >
            <Heart
              className={`w-4 h-4 ${
                post.user_has_liked ? 'fill-red-500 text-red-500' : 'text-gray-700'
              }`}
            />
            {post.likes_count && post.likes_count > 0 && (
              <span className="text-sm font-medium text-gray-900">{post.likes_count}</span>
            )}
          </button>
        </div>
      </div>

      <div className="mt-2 px-1">
        <Link
          to={`/pin/${post.id}`}
          className="block font-medium text-gray-900 hover:underline truncate"
        >
          {post.title}
        </Link>
        <Link
          to={`/user/${post.profiles.username}`}
          className="flex items-center gap-2 mt-1.5 group/avatar"
        >
          <img
            src={post.profiles.avatar_url || `https://ui-avatars.com/api/?name=${post.profiles.username}&background=random`}
            alt={post.profiles.username}
            className="w-6 h-6 rounded-full object-cover"
          />
          <span className="text-sm text-gray-600 group-hover/avatar:text-gray-900 group-hover/avatar:underline">
            {post.profiles.display_name || post.profiles.username}
          </span>
        </Link>
      </div>

      {/* Delete Confirmation Modal */}
      {showDeleteConfirm && (
        <>
          <div
            className="fixed inset-0 bg-black bg-opacity-50 z-40"
            onClick={() => setShowDeleteConfirm(false)}
          />
          <div className="fixed top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 bg-white rounded-2xl shadow-xl z-50 p-6 max-w-sm">
            <h3 className="text-xl font-bold text-gray-900 mb-2">Delete pin?</h3>
            <p className="text-gray-600 mb-6">
              Once deleted, pins can't be recovered. Are you sure?
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => setShowDeleteConfirm(false)}
                className="flex-1 px-4 py-2 rounded-full hover:bg-gray-100 transition-colors text-gray-700 font-semibold"
              >
                Cancel
              </button>
              <button
                onClick={handleDeletePost}
                disabled={deleting}
                className="flex-1 px-4 py-2 rounded-full bg-red-600 hover:bg-red-700 text-white font-semibold transition-colors disabled:opacity-50"
              >
                {deleting ? 'Deleting...' : 'Delete'}
              </button>
            </div>
          </div>
        </>
      )}
    </div>
  );
}
