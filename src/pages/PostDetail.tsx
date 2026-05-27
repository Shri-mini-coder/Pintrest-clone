import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { supabase } from '../lib/supabase';
import { useAuth } from '../hooks/useAuth';
import Header from '../components/layout/Header';
import Sidebar from '../components/layout/Sidebar';
import Button from '../components/ui/Button';
import { Heart, Bookmark, Share2, ExternalLink, ChevronLeft, MoreHorizontal, Send, Flag, Copy, Link as LinkIcon, Trash2 } from 'lucide-react';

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
    bio: string;
  };
  likes?: { count: number }[];
  comments?: Comment[];
}

interface Comment {
  id: string;
  user_id: string;
  post_id: string;
  content: string;
  created_at: string;
  profiles: {
    id: string;
    username: string;
    display_name: string;
    avatar_url: string;
  };
}

export default function PostDetail() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [post, setPost] = useState<Post | null>(null);
  const [loading, setLoading] = useState(true);
  const [hasLiked, setHasLiked] = useState(false);
  const [hasSaved, setHasSaved] = useState(false);
  const [likesCount, setLikesCount] = useState(0);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [submittingComment, setSubmittingComment] = useState(false);
  const [showActionsMenu, setShowActionsMenu] = useState(false);
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleting, setDeleting] = useState(false);

  useEffect(() => {
    if (id) {
      fetchPost();
      fetchComments();
    }
  }, [id]);

  const fetchPost = async () => {
    try {
      const { data, error } = await supabase
        .from('posts')
        .select(`
          *,
          profiles (
            id,
            username,
            display_name,
            avatar_url,
            bio
          )
        `)
        .eq('id', id)
        .single();

      if (error) throw error;
      setPost(data);

      const { count } = await supabase
        .from('likes')
        .select('*', { count: 'exact', head: true })
        .eq('post_id', id);

      setLikesCount(count || 0);

      if (user) {
        const { data: likeData } = await supabase
          .from('likes')
          .select('id')
          .eq('user_id', user.id)
          .eq('post_id', id)
          .maybeSingle();

        setHasLiked(!!likeData);
      }
    } catch (error) {
      console.error('Error fetching post:', error);
      navigate('/');
    } finally {
      setLoading(false);
    }
  };

  const fetchComments = async () => {
    try {
      const { data, error } = await supabase
        .from('comments')
        .select(`
          *,
          profiles (
            id,
            username,
            display_name,
            avatar_url
          )
        `)
        .eq('post_id', id)
        .order('created_at', { ascending: false });

      if (error) throw error;
      setComments(data || []);
    } catch (error) {
      console.error('Error fetching comments:', error);
    }
  };

  const handleLike = async () => {
    if (!user) {
      navigate('/login');
      return;
    }

    const newLikedState = !hasLiked;
    setHasLiked(newLikedState);
    setLikesCount(prev => prev + (newLikedState ? 1 : -1));

    try {
      if (newLikedState) {
        await supabase.from('likes').insert({
          user_id: user.id,
          post_id: id,
        });
      } else {
        await supabase
          .from('likes')
          .delete()
          .eq('user_id', user.id)
          .eq('post_id', id);
      }
    } catch (error) {
      console.error('Error updating like:', error);
      setHasLiked(!newLikedState);
      setLikesCount(prev => prev + (newLikedState ? -1 : 1));
    }
  };

  const handleSubmitComment = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      navigate('/login');
      return;
    }

    if (!newComment.trim()) return;

    setSubmittingComment(true);

    try {
      const { error } = await supabase.from('comments').insert({
        user_id: user.id,
        post_id: id,
        content: newComment.trim(),
      });

      if (error) throw error;
      setNewComment('');
      fetchComments();
    } catch (error) {
      console.error('Error posting comment:', error);
    } finally {
      setSubmittingComment(false);
    }
  };

  const handleDeleteComment = async (commentId: string) => {
    if (!user) return;

    try {
      await supabase
        .from('comments')
        .delete()
        .eq('id', commentId)
        .eq('user_id', user.id);

      setComments(prev => prev.filter(c => c.id !== commentId));
    } catch (error) {
      console.error('Error deleting comment:', error);
    }
  };

  const handleShare = async () => {
    try {
      await navigator.clipboard.writeText(window.location.href);
      alert('Link copied to clipboard!');
    } catch (error) {
      console.error('Failed to copy link:', error);
    }
  };

  const handleDeletePost = async () => {
    if (!user || !post) return;

    setDeleting(true);

    try {
      const { error } = await supabase
        .from('posts')
        .delete()
        .eq('id', post.id)
        .eq('user_id', user.id);

      if (error) throw error;

      navigate('/');
    } catch (error) {
      console.error('Error deleting post:', error);
      alert('Failed to delete post');
    } finally {
      setDeleting(false);
      setShowDeleteConfirm(false);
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

  if (!post) {
    return (
      <div className="min-h-screen bg-white">
        <Sidebar />
        <Header />
        <div className="ml-72 mt-16 text-center py-20">
          <p className="text-gray-600">Post not found</p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-white">
      <Sidebar />
      <Header />

      <div className="md:ml-72 mt-16 max-w-7xl mx-auto px-4 py-6">
        <button
          onClick={() => navigate(-1)}
          className="flex items-center gap-2 text-gray-600 hover:text-gray-900 transition-colors mb-6"
        >
          <ChevronLeft className="w-5 h-5" />
          <span>Back</span>
        </button>

        <div className="bg-white rounded-3xl shadow-xl overflow-hidden">
          <div className="flex flex-col lg:flex-row">
            <div className="lg:flex-1 bg-gray-100 flex items-center justify-center p-4">
              <img
                src={post.image_url}
                alt={post.title}
                className="max-h-[80vh] w-auto object-contain rounded-2xl"
              />
            </div>

            <div className="lg:w-[450px] flex flex-col">
              <div className="p-6 border-b border-gray-100">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-3">
                    <button
                      onClick={() => setShowActionsMenu(!showActionsMenu)}
                      className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
                    >
                      <MoreHorizontal className="w-5 h-5 text-gray-600" />
                    </button>

                    {showActionsMenu && (
                      <>
                        <div
                          className="fixed inset-0 z-10"
                          onClick={() => setShowActionsMenu(false)}
                        />
                        <div className="absolute right-6 top-24 w-56 bg-white rounded-2xl shadow-xl border border-gray-100 py-2 z-20">
                          <button
                            onClick={() => {
                              handleShare();
                              setShowActionsMenu(false);
                            }}
                            className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 transition-colors"
                          >
                            <Copy className="w-5 h-5 text-gray-600" />
                            <span>Copy link</span>
                          </button>
                          <button
                            onClick={() => setShowActionsMenu(false)}
                            className="flex items-center gap-3 w-full px-4 py-2 hover:bg-gray-50 transition-colors"
                          >
                            <Flag className="w-5 h-5 text-gray-600" />
                            <span>Report pin</span>
                          </button>
                          {user?.id === post.user_id && (
                            <>
                              <div className="border-t border-gray-100"></div>
                              <button
                                onClick={() => {
                                  setShowDeleteConfirm(true);
                                  setShowActionsMenu(false);
                                }}
                                className="flex items-center gap-3 w-full px-4 py-2 hover:bg-red-50 transition-colors text-red-600"
                              >
                                <Trash2 className="w-5 h-5" />
                                <span>Delete pin</span>
                              </button>
                            </>
                          )}
                        </div>
                      </>
                    )}
                  </div>

                  <div className="flex items-center gap-2">
                    {post.source_url && (
                      <a
                        href={post.source_url}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex items-center gap-2 px-4 py-2 bg-gray-100 rounded-full hover:bg-gray-200 transition-colors text-sm font-medium"
                      >
                        <LinkIcon className="w-4 h-4" />
                        Visit site
                      </a>
                    )}
                    <button
                      onClick={handleShare}
                      className="w-10 h-10 rounded-full hover:bg-gray-100 flex items-center justify-center transition-colors"
                    >
                      <Share2 className="w-5 h-5 text-gray-600" />
                    </button>
                    <Button variant="primary" onClick={handleSave}>
                      Save
                    </Button>
                  </div>
                </div>

                <h1 className="text-2xl font-bold text-gray-900 mb-2">{post.title}</h1>
                {post.description && (
                  <p className="text-gray-600 mb-3">{post.description}</p>
                )}
                {post.tags && post.tags.length > 0 && (
                  <div className="flex flex-wrap gap-2">
                    {post.tags.map((tag, index) => (
                      <Link
                        key={index}
                        to={`/search?q=${encodeURIComponent(tag)}`}
                        className="px-3 py-1 bg-gray-100 rounded-full text-sm text-gray-700 hover:bg-gray-200 transition-colors"
                      >
                        #{tag}
                      </Link>
                    ))}
                  </div>
                )}
              </div>

              <div className="p-6 border-b border-gray-100">
                <Link
                  to={`/user/${post.profiles.username}`}
                  className="flex items-center gap-3"
                >
                  <img
                    src={post.profiles.avatar_url || `https://ui-avatars.com/api/?name=${post.profiles.username}&background=random`}
                    alt={post.profiles.username}
                    className="w-12 h-12 rounded-full object-cover"
                  />
                  <div>
                    <p className="font-semibold text-gray-900">
                      {post.profiles.display_name || post.profiles.username}
                    </p>
                    <p className="text-sm text-gray-500">
                      {post.profiles.bio?.slice(0, 50)}
                      {post.profiles.bio && post.profiles.bio.length > 50 ? '...' : ''}
                    </p>
                  </div>
                </Link>
              </div>

              <div className="flex-1 overflow-y-auto p-6">
                <div className="flex items-center gap-4 mb-4">
                  <button
                    onClick={handleLike}
                    className="flex items-center gap-2 hover:opacity-70 transition-opacity"
                  >
                    <Heart
                      className={`w-6 h-6 ${
                        hasLiked ? 'fill-red-500 text-red-500' : 'text-gray-600'
                      }`}
                    />
                    <span className="font-semibold text-gray-900">{likesCount}</span>
                  </button>
                </div>

                <h3 className="font-semibold text-lg text-gray-900 mb-4">Comments</h3>

                {comments.length === 0 ? (
                  <p className="text-gray-500 text-sm">
                    No comments yet. Be the first to comment!
                  </p>
                ) : (
                  <div className="space-y-4">
                    {comments.map(comment => (
                      <div key={comment.id} className="flex gap-3">
                        <Link to={`/user/${comment.profiles.username}`}>
                          <img
                            src={comment.profiles.avatar_url || `https://ui-avatars.com/api/?name=${comment.profiles.username}&background=random`}
                            alt={comment.profiles.username}
                            className="w-8 h-8 rounded-full object-cover"
                          />
                        </Link>
                        <div className="flex-1">
                          <div className="bg-gray-100 rounded-2xl px-4 py-2">
                            <Link
                              to={`/user/${comment.profiles.username}`}
                              className="font-semibold text-gray-900 text-sm hover:underline"
                            >
                              {comment.profiles.display_name || comment.profiles.username}
                            </Link>
                            <p className="text-gray-700 text-sm">{comment.content}</p>
                          </div>
                          <div className="flex items-center gap-4 mt-1 text-xs text-gray-500 px-2">
                            <span>
                              {new Date(comment.created_at).toLocaleDateString()}
                            </span>
                            {user?.id === comment.user_id && (
                              <button
                                onClick={() => handleDeleteComment(comment.id)}
                                className="hover:text-red-500 transition-colors"
                              >
                                Delete
                              </button>
                            )}
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {user && (
                <div className="p-4 border-t border-gray-100">
                  <form onSubmit={handleSubmitComment} className="flex gap-2">
                    <input
                      type="text"
                      value={newComment}
                      onChange={(e) => setNewComment(e.target.value)}
                      placeholder="Add a comment..."
                      className="flex-1 px-4 py-3 border border-gray-300 rounded-full focus:outline-none focus:ring-2 focus:ring-red-500 focus:border-transparent"
                      disabled={submittingComment}
                    />
                    <Button
                      type="submit"
                      disabled={!newComment.trim() || submittingComment}
                      variant="primary"
                    >
                      <Send className="w-4 h-4" />
                    </Button>
                  </form>
                </div>
              )}
            </div>
          </div>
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
                Once deleted, pins can't be recovered. Are you sure you want to delete this pin?
              </p>
              <div className="flex gap-3">
                <Button
                  variant="ghost"
                  className="flex-1"
                  onClick={() => setShowDeleteConfirm(false)}
                >
                  Cancel
                </Button>
                <Button
                  variant="danger"
                  className="flex-1"
                  onClick={handleDeletePost}
                  disabled={deleting}
                >
                  {deleting ? 'Deleting...' : 'Delete'}
                </Button>
              </div>
            </div>
          </>
        )}
      </div>
    </div>
  );

  function handleSave() {
    setHasSaved(!hasSaved);
  }
}
