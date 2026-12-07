import { useState, useEffect, useCallback } from 'react';
import { Users, MessageCircle, Plus, Heart, Bookmark, Flag, Send, Search, AtSign, Trash2, ChevronDown, ChevronUp, UserPlus, UserCheck, Clock, Check, X, UserMinus } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';
import { Card } from '@/components/ui/Card';
import { Modal } from '@/components/ui/Modal';
import { Button } from '@/components/ui/Button';
import { Badge } from '@/components/ui/Badge';
import { PageLoader, EmptyState } from '@/components/ui/Feedback';
import { getInitials, formatTimeAgo } from '@/lib/utils';
import { useStudentData } from '@/hooks/useStudentData';
import type { PublicProfile, CommunityPost, CommunityComment, FriendRequest } from '@/lib/types';

type Tab = 'feed' | 'discover' | 'friends';

export function CommunityPage() {
  const { profile } = useAuth();
  const data = useStudentData();
  const [tab, setTab] = useState<Tab>('feed');
  const [posts, setPosts] = useState<CommunityPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [form, setForm] = useState({ subject: '', title: '', content: '' });
  const [submitting, setSubmitting] = useState(false);
  const [likedPosts, setLikedPosts] = useState<Set<string>>(new Set());
  const [savedPosts, setSavedPosts] = useState<Set<string>>(new Set());
  const [expandedComments, setExpandedComments] = useState<Set<string>>(new Set());
  const [commentsByPost, setCommentsByPost] = useState<Record<string, CommunityComment[]>>({});
  const [commentForm, setCommentForm] = useState<Record<string, string>>({});
  const [postingComment, setPostingComment] = useState<string | null>(null);
  const [reportPostId, setReportPostId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<PublicProfile[]>([]);
  const [searching, setSearching] = useState(false);
  const [selectedUser, setSelectedUser] = useState<PublicProfile | null>(null);
  const [friendRequests, setFriendRequests] = useState<FriendRequest[]>([]);
  const [friendProfiles, setFriendProfiles] = useState<Record<string, PublicProfile>>({});

  const loadPosts = useCallback(async () => {
    setLoading(true);
    setError(null);
    const { data: postData, error: postErr } = await supabase
      .from('community_posts')
      .select('*')
      .order('created_at', { ascending: false })
      .limit(50);

    if (postErr) {
      setError(postErr.message);
      setLoading(false);
      return;
    }

    setPosts(postData as CommunityPost[]);

    if (postData && postData.length > 0) {
      const postIds = postData.map((p) => p.id);
      const { data: likesData } = await supabase
        .from('community_likes')
        .select('post_id')
        .in('post_id', postIds);

      if (likesData) {
        setLikedPosts(new Set(likesData.map((l) => l.post_id as string)));
      }

      const saved = localStorage.getItem('sos-saved-posts');
      if (saved) {
        setSavedPosts(new Set(JSON.parse(saved)));
      }
    }

    setLoading(false);
  }, []);

  useEffect(() => {
    loadPosts();
  }, [loadPosts]);

  const loadComments = useCallback(async (postId: string) => {
    const { data: comments, error } = await supabase
      .from('community_comments')
      .select('*')
      .eq('post_id', postId)
      .order('created_at', { ascending: true });

    if (!error && comments) {
      setCommentsByPost((prev) => ({ ...prev, [postId]: comments as CommunityComment[] }));
    }
  }, []);

  const toggleComments = (postId: string) => {
    setExpandedComments((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
        loadComments(postId);
      }
      return next;
    });
  };

  const handleSearch = useCallback(async (query: string) => {
    if (query.trim().length < 1) {
      setSearchResults([]);
      return;
    }
    setSearching(true);
    const { data: results, error } = await supabase
      .from('public_profiles')
      .select('*')
      .or(`username.ilike.%${query}%,full_name.ilike.%${query}%`)
      .limit(20);
    if (!error && results) {
      setSearchResults(results as PublicProfile[]);
    }
    setSearching(false);
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => handleSearch(searchQuery), 300);
    return () => clearTimeout(timer);
  }, [searchQuery, handleSearch]);

  const loadFriendData = useCallback(async () => {
    if (!profile) return;
    const { data: requests } = await supabase
      .from('friend_requests')
      .select('*')
      .or(`requester_id.eq.${profile.user_id},addressee_id.eq.${profile.user_id}`)
      .order('created_at', { ascending: false });
    if (!requests) return;
    setFriendRequests(requests as FriendRequest[]);
    const otherIds = (requests as FriendRequest[]).map((r) =>
      r.requester_id === profile.user_id ? r.addressee_id : r.requester_id
    );
    if (otherIds.length > 0) {
      const { data: people } = await supabase.from('public_profiles').select('*').in('user_id', otherIds);
      if (people) {
        const map: Record<string, PublicProfile> = {};
        (people as PublicProfile[]).forEach((p) => { map[p.user_id] = p; });
        setFriendProfiles(map);
      }
    } else {
      setFriendProfiles({});
    }
  }, [profile]);

  useEffect(() => {
    loadFriendData();
  }, [loadFriendData]);

  const myId = profile?.user_id;

  const friendStatusFor = (userId: string): 'friends' | 'pending_out' | 'pending_in' | 'none' => {
    if (!myId || userId === myId) return 'none';
    const rel = friendRequests.find(
      (r) => (r.requester_id === userId && r.addressee_id === myId) || (r.addressee_id === userId && r.requester_id === myId)
    );
    if (!rel) return 'none';
    if (rel.status === 'accepted') return 'friends';
    return rel.requester_id === myId ? 'pending_out' : 'pending_in';
  };

  const sendFriendRequest = async (addresseeId: string) => {
    const { error: err } = await supabase.from('friend_requests').insert({ addressee_id: addresseeId });
    if (err) {
      setError('Could not send the friend request. Please try again.');
      return;
    }
    loadFriendData();
  };

  const respondToRequest = async (requestId: string, accept: boolean) => {
    if (accept) {
      const { error: err } = await supabase.from('friend_requests').update({ status: 'accepted' }).eq('id', requestId);
      if (err) {
        setError('Could not accept the request. Please try again.');
        return;
      }
    } else {
      const { error: err } = await supabase.from('friend_requests').delete().eq('id', requestId);
      if (err) {
        setError('Could not remove the request. Please try again.');
        return;
      }
    }
    loadFriendData();
  };

  const removeFriend = async (requestId: string) => {
    const { error: err } = await supabase.from('friend_requests').delete().eq('id', requestId);
    if (err) {
      setError('Could not remove friend. Please try again.');
      return;
    }
    loadFriendData();
  };

  const incomingRequests = friendRequests.filter((r) => r.status === 'pending' && r.addressee_id === myId);
  const outgoingRequests = friendRequests.filter((r) => r.status === 'pending' && r.requester_id === myId);
  const acceptedFriends = friendRequests.filter((r) => r.status === 'accepted');

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!profile) return;
    setSubmitting(true);
    setError(null);
    const { data: newPost, error: insertErr } = await supabase
      .from('community_posts')
      .insert({
        author_name: profile.full_name || 'You',
        author_username: profile.username,
        subject: form.subject,
        title: form.title,
        content: form.content,
      })
      .select('*')
      .single();

    if (insertErr) {
      setError(insertErr.message);
      setSubmitting(false);
      return;
    }

    if (newPost) {
      setPosts((prev) => [newPost as CommunityPost, ...prev]);
    }
    setShowModal(false);
    setForm({ subject: '', title: '', content: '' });
    setSubmitting(false);
  };

  const handleLike = async (postId: string) => {
    if (likedPosts.has(postId)) {
      setLikedPosts((prev) => {
        const next = new Set(prev);
        next.delete(postId);
        return next;
      });
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes_count: Math.max(0, p.likes_count - 1) } : p));
      await supabase.from('community_likes').delete().eq('post_id', postId);
    } else {
      setLikedPosts((prev) => new Set(prev).add(postId));
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, likes_count: p.likes_count + 1 } : p));
      await supabase.from('community_likes').insert({ post_id: postId });
    }
  };

  const handleSave = (postId: string) => {
    setSavedPosts((prev) => {
      const next = new Set(prev);
      if (next.has(postId)) {
        next.delete(postId);
      } else {
        next.add(postId);
      }
      localStorage.setItem('sos-saved-posts', JSON.stringify([...next]));
      return next;
    });
  };

  const handleComment = async (postId: string) => {
    const text = commentForm[postId]?.trim();
    if (!text || !profile) return;
    setPostingComment(postId);
    const { data: newComment, error } = await supabase
      .from('community_comments')
      .insert({
        post_id: postId,
        author_name: profile.full_name || 'You',
        author_username: profile.username,
        content: text,
      })
      .select('*')
      .single();

    if (!error && newComment) {
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), newComment as CommunityComment],
      }));
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments_count: p.comments_count + 1 } : p));
      setCommentForm((prev) => ({ ...prev, [postId]: '' }));
    }
    setPostingComment(null);
  };

  const handleDeleteComment = async (commentId: string, postId: string) => {
    const { error } = await supabase.from('community_comments').delete().eq('id', commentId);
    if (!error) {
      setCommentsByPost((prev) => ({
        ...prev,
        [postId]: (prev[postId] || []).filter((c) => c.id !== commentId),
      }));
      setPosts((prev) => prev.map((p) => p.id === postId ? { ...p, comments_count: Math.max(0, p.comments_count - 1) } : p));
    }
  };

  const handleDeletePost = async (postId: string) => {
    const { error } = await supabase.from('community_posts').delete().eq('id', postId);
    if (!error) {
      setPosts((prev) => prev.filter((p) => p.id !== postId));
    }
  };

  const handleReport = () => {
    setReportPostId(null);
  };

  if (loading) return <PageLoader />;

  return (
    <div className="space-y-6 animate-fade-in">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl font-bold heading-display flex items-center gap-2">
            <Users className="text-accent-400" /> Community
          </h1>
          <p className="text-ink-400 mt-1">Connect with fellow students, search by username, and share knowledge.</p>
        </div>
        {tab === 'feed' && <Button onClick={() => setShowModal(true)}><Plus size={16} /> New Post</Button>}
      </div>

      {error && (
        <Card className="border-error/30">
          <p className="text-sm text-error">{error}</p>
        </Card>
      )}

      <div className="flex gap-1 p-1 rounded-xl bg-ink-800/50 w-fit">
        <button
          onClick={() => setTab('feed')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'feed' ? 'bg-accent-500 text-white' : 'text-ink-400 hover:text-ink-100'}`}
        >
          <MessageCircle size={14} className="inline mr-1.5" /> Feed
        </button>
        <button
          onClick={() => setTab('friends')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'friends' ? 'bg-accent-500 text-white' : 'text-ink-400 hover:text-ink-100'}`}
        >
          <UserCheck size={14} className="inline mr-1.5" /> Friends
          {incomingRequests.length > 0 && (
            <span className="ml-1.5 px-1.5 py-0.5 rounded-full bg-error text-white text-[10px] font-bold">{incomingRequests.length}</span>
          )}
        </button>
        <button
          onClick={() => setTab('discover')}
          className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${tab === 'discover' ? 'bg-accent-500 text-white' : 'text-ink-400 hover:text-ink-100'}`}
        >
          <Search size={14} className="inline mr-1.5" /> Discover People
        </button>
      </div>

      {tab === 'feed' && (
        <>
          {posts.length === 0 ? (
            <Card>
              <EmptyState
                icon={<MessageCircle size={32} />}
                title="No posts yet"
                description="Be the first to start a discussion."
                action={<Button onClick={() => setShowModal(true)}><Plus size={16} /> New Post</Button>}
              />
            </Card>
          ) : (
            <div className="space-y-4">
              {posts.map((post) => {
                const isLiked = likedPosts.has(post.id);
                const isSaved = savedPosts.has(post.id);
                const isExpanded = expandedComments.has(post.id);
                const comments = commentsByPost[post.id] || [];
                const isOwnPost = profile?.user_id === post.user_id;

                return (
                  <Card key={post.id}>
                    <div className="flex items-start gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-sm font-semibold shrink-0">
                        {getInitials(post.author_name)}
                      </div>
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2 mb-1 flex-wrap">
                          <span className="text-sm font-medium text-ink-100">{post.author_name}</span>
                          {post.author_username && (
                            <span className="text-xs text-accent-400 flex items-center gap-0.5">
                              <AtSign size={11} />{post.author_username}
                            </span>
                          )}
                          <span className="text-xs text-ink-500">{formatTimeAgo(post.created_at)}</span>
                          {post.subject && <Badge variant="blue">{post.subject}</Badge>}
                        </div>
                        <h3 className="font-semibold text-ink-100 mb-1">{post.title}</h3>
                        <p className="text-sm text-ink-300 whitespace-pre-wrap">{post.content}</p>

                        <div className="flex items-center gap-4 mt-3">
                          <button
                            onClick={() => handleLike(post.id)}
                            className={`flex items-center gap-1.5 text-xs transition-colors ${isLiked ? 'text-error' : 'text-ink-400 hover:text-error'}`}
                          >
                            <Heart size={14} fill={isLiked ? 'currentColor' : 'none'} /> {post.likes_count}
                          </button>
                          <button
                            onClick={() => toggleComments(post.id)}
                            className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-ink-200 transition-colors"
                          >
                            <MessageCircle size={14} /> {post.comments_count} Comment{post.comments_count !== 1 ? 's' : ''}
                            {isExpanded ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                          </button>
                          <button
                            onClick={() => handleSave(post.id)}
                            className={`flex items-center gap-1.5 text-xs transition-colors ${isSaved ? 'text-accent-400' : 'text-ink-400 hover:text-ink-200'}`}
                          >
                            <Bookmark size={14} fill={isSaved ? 'currentColor' : 'none'} /> {isSaved ? 'Saved' : 'Save'}
                          </button>
                          <button
                            onClick={() => setReportPostId(post.id)}
                            className="flex items-center gap-1.5 text-xs text-ink-400 hover:text-error transition-colors ml-auto"
                          >
                            <Flag size={14} /> Report
                          </button>
                        </div>

                        {isExpanded && (
                          <div className="mt-4 pt-4 border-t border-ink-700/40 space-y-3 animate-slide-up">
                            {comments.length === 0 ? (
                              <p className="text-xs text-ink-500 text-center py-2">No comments yet. Start the conversation.</p>
                            ) : (
                              comments.map((c) => (
                                <div key={c.id} className="flex items-start gap-2 group">
                                  <div className="w-7 h-7 rounded-lg bg-ink-800 text-ink-300 flex items-center justify-center text-xs font-semibold shrink-0">
                                    {getInitials(c.author_name)}
                                  </div>
                                  <div className="flex-1 min-w-0">
                                    <div className="flex items-center gap-2 mb-0.5">
                                      <span className="text-xs font-medium text-ink-100">{c.author_name}</span>
                                      {c.author_username && (
                                        <span className="text-xs text-accent-400 flex items-center gap-0.5">
                                          <AtSign size={10} />{c.author_username}
                                        </span>
                                      )}
                                      <span className="text-xs text-ink-500">{formatTimeAgo(c.created_at)}</span>
                                    </div>
                                    <p className="text-sm text-ink-300">{c.content}</p>
                                  </div>
                                  {profile?.user_id === c.user_id && (
                                    <button
                                      onClick={() => handleDeleteComment(c.id, post.id)}
                                      className="opacity-0 group-hover:opacity-100 text-ink-500 hover:text-error transition-all p-1"
                                    >
                                      <Trash2 size={12} />
                                    </button>
                                  )}
                                </div>
                              ))
                            )}
                            <div className="flex items-start gap-2 pt-1">
                              <div className="w-7 h-7 rounded-lg bg-accent-500/20 text-accent-400 flex items-center justify-center text-xs font-semibold shrink-0">
                                {profile ? getInitials(profile.full_name || 'Y') : 'Y'}
                              </div>
                              <div className="flex-1 flex gap-2">
                                <input
                                  className="input flex-1 text-sm py-2"
                                  placeholder="Write a comment..."
                                  value={commentForm[post.id] || ''}
                                  onChange={(e) => setCommentForm((prev) => ({ ...prev, [post.id]: e.target.value }))}
                                  onKeyDown={(e) => { if (e.key === 'Enter' && !e.shiftKey) { e.preventDefault(); handleComment(post.id); } }}
                                  disabled={postingComment === post.id}
                                />
                                <button
                                  onClick={() => handleComment(post.id)}
                                  disabled={!commentForm[post.id]?.trim() || postingComment === post.id}
                                  className="btn-primary p-2 rounded-lg disabled:opacity-40"
                                >
                                  <Send size={14} />
                                </button>
                              </div>
                            </div>
                          </div>
                        )}

                        {isOwnPost && (
                          <div className="mt-2">
                            <button
                              onClick={() => handleDeletePost(post.id)}
                              className="text-xs text-ink-500 hover:text-error transition-colors flex items-center gap-1"
                            >
                              <Trash2 size={12} /> Delete post
                            </button>
                          </div>
                        )}
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}
        </>
      )}

      {tab === 'friends' && (
        <div className="space-y-4">
          {incomingRequests.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink-200 uppercase tracking-wide">Friend Requests</h3>
              {incomingRequests.map((req) => {
                const person = friendProfiles[req.requester_id];
                return (
                  <Card key={req.id}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-sm font-semibold shrink-0">
                        {getInitials(person?.full_name || person?.username || '?')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-100 truncate">{person?.full_name || 'Student'}</p>
                        <p className="text-xs text-accent-400">@{person?.username || 'unknown'}</p>
                      </div>
                      <div className="flex gap-2">
                        <Button size="sm" onClick={() => respondToRequest(req.id, true)}>
                          <Check size={14} /> Accept
                        </Button>
                        <Button size="sm" variant="ghost" onClick={() => respondToRequest(req.id, false)}>
                          <X size={14} /> Decline
                        </Button>
                      </div>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {outgoingRequests.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink-200 uppercase tracking-wide">Sent, waiting for reply</h3>
              {outgoingRequests.map((req) => {
                const person = friendProfiles[req.addressee_id];
                return (
                  <Card key={req.id}>
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-ink-800 text-ink-300 flex items-center justify-center text-sm font-semibold shrink-0">
                        {getInitials(person?.full_name || person?.username || '?')}
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="text-sm font-medium text-ink-100 truncate">{person?.full_name || 'Student'}</p>
                        <p className="text-xs text-accent-400">@{person?.username || 'unknown'}</p>
                      </div>
                      <Button size="sm" variant="ghost" onClick={() => removeFriend(req.id)}>
                        <X size={14} /> Cancel
                      </Button>
                    </div>
                  </Card>
                );
              })}
            </div>
          )}

          {acceptedFriends.length > 0 && (
            <div className="space-y-3">
              <h3 className="text-sm font-semibold text-ink-200 uppercase tracking-wide">My Friends</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {acceptedFriends.map((req) => {
                  const friendId = req.requester_id === myId ? req.addressee_id : req.requester_id;
                  const person = friendProfiles[friendId];
                  return (
                    <Card key={req.id} className="card-hover cursor-pointer">
                      <div onClick={() => person && setSelectedUser(person)}>
                        <div className="flex items-center gap-3">
                          <div className="w-12 h-12 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-lg font-semibold shrink-0">
                            {getInitials(person?.full_name || person?.username || '?')}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-ink-100 truncate">{person?.full_name || 'Student'}</p>
                            <p className="text-xs text-accent-400">@{person?.username || 'unknown'}</p>
                          </div>
                          <button
                            onClick={(e) => { e.stopPropagation(); removeFriend(req.id); }}
                            className="btn-ghost p-2 text-ink-500 hover:text-error"
                            title="Remove friend"
                          >
                            <UserMinus size={16} />
                          </button>
                        </div>
                      </div>
                    </Card>
                  );
                })}
              </div>
            </div>
          )}

          {incomingRequests.length === 0 && outgoingRequests.length === 0 && acceptedFriends.length === 0 && (
            <Card>
              <EmptyState
                icon={<UserCheck size={32} />}
                title="No friends yet"
                description="Use Discover People to search a username and send a friend request. Accepted friends will show up here."
                action={<Button onClick={() => setTab('discover')}><Search size={16} /> Discover People</Button>}
              />
            </Card>
          )}
        </div>
      )}

      {tab === 'discover' && (
        <div className="space-y-4">
          <div className="relative">
            <Search size={18} className="absolute left-4 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              className="input w-full pl-12"
              placeholder="Search by username or name..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
            {searching && (
              <div className="absolute right-4 top-1/2 -translate-y-1/2">
                <div className="w-4 h-4 border-2 border-accent-500 border-t-transparent rounded-full animate-spin" />
              </div>
            )}
          </div>

          {searchQuery.trim().length > 0 && (
            <>
              {searchResults.length === 0 && !searching ? (
                <Card>
                  <EmptyState
                    icon={<Search size={32} />}
                    title="No users found"
                    description={`No users match "${searchQuery}". Try a different username or name.`}
                  />
                </Card>
              ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  {searchResults.map((user) => (
                    <Card key={user.user_id} className="card-hover cursor-pointer">
                      <div onClick={() => setSelectedUser(user)}>
                        <div className="flex items-start gap-3">
                          <div className="w-12 h-12 rounded-xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-lg font-semibold shrink-0">
                            {user.avatar_url ? (
                              <img src={user.avatar_url} alt="" className="w-full h-full rounded-xl object-cover" />
                            ) : (
                              getInitials(user.full_name || user.username)
                            )}
                          </div>
                          <div className="flex-1 min-w-0">
                            <p className="text-sm font-medium text-ink-100 truncate">{user.full_name || 'Student'}</p>
                            <p className="text-xs text-accent-400 flex items-center gap-0.5">
                              <AtSign size={11} />{user.username}
                            </p>
                            {user.bio && <p className="text-xs text-ink-400 mt-1 line-clamp-2">{user.bio}</p>}
                            <div className="flex flex-wrap gap-1.5 mt-2">
                              {user.institution && <Badge variant="gray">{user.institution}</Badge>}
                              {user.class_grade && <Badge variant="gray">{user.class_grade}</Badge>}
                              {user.target_exam && <Badge variant="blue">{user.target_exam}</Badge>}
                            </div>
                            <div className="mt-3" onClick={(e) => e.stopPropagation()}>
                              {friendStatusFor(user.user_id) === 'none' && (
                                <Button size="sm" variant="secondary" onClick={() => sendFriendRequest(user.user_id)}>
                                  <UserPlus size={14} /> Add Friend
                                </Button>
                              )}
                              {friendStatusFor(user.user_id) === 'pending_out' && (
                                <Button size="sm" variant="ghost" disabled>
                                  <Clock size={14} /> Request Sent
                                </Button>
                              )}
                              {friendStatusFor(user.user_id) === 'pending_in' && (
                                <Button size="sm" variant="secondary" disabled>
                                  <Clock size={14} /> Wants to connect
                                </Button>
                              )}
                              {friendStatusFor(user.user_id) === 'friends' && (
                                <Badge variant="blue"><UserCheck size={12} className="inline mr-1" />Friends</Badge>
                              )}
                            </div>
                          </div>
                        </div>
                      </div>
                    </Card>
                  ))}
                </div>
              )}
            </>
          )}

          {searchQuery.trim().length === 0 && (
            <Card>
              <EmptyState
                icon={<Search size={32} />}
                title="Search for students"
                description="Find anyone by their username or name. Start typing to discover your peers."
              />
            </Card>
          )}
        </div>
      )}

      <Modal open={!!selectedUser} onClose={() => setSelectedUser(null)} title="Student Profile" size="md">
        {selectedUser && (
          <div className="space-y-4">
            <div className="flex items-start gap-4">
              <div className="w-16 h-16 rounded-2xl bg-accent-500/20 text-accent-400 flex items-center justify-center text-2xl font-bold shrink-0">
                {selectedUser.avatar_url ? (
                  <img src={selectedUser.avatar_url} alt="" className="w-full h-full rounded-2xl object-cover" />
                ) : (
                  getInitials(selectedUser.full_name || selectedUser.username)
                )}
              </div>
              <div>
                <h2 className="text-xl font-bold heading-display">{selectedUser.full_name || 'Student'}</h2>
                <p className="text-sm text-accent-400 flex items-center gap-1">
                  <AtSign size={14} />{selectedUser.username}
                </p>
                <p className="text-xs text-ink-500 mt-1">Joined {formatTimeAgo(selectedUser.created_at)}</p>
              </div>
            </div>
            {selectedUser.bio && (
              <div>
                <p className="text-xs text-ink-400 uppercase tracking-wide mb-1">Bio</p>
                <p className="text-sm text-ink-200">{selectedUser.bio}</p>
              </div>
            )}
            {selectedUser.user_id !== myId && (
              <div className="pt-1">
                {friendStatusFor(selectedUser.user_id) === 'none' && (
                  <Button className="w-full" onClick={() => sendFriendRequest(selectedUser.user_id)}>
                    <UserPlus size={16} /> Add Friend
                  </Button>
                )}
                {friendStatusFor(selectedUser.user_id) === 'pending_out' && (
                  <Button variant="ghost" className="w-full" disabled>
                    <Clock size={16} /> Friend Request Sent
                  </Button>
                )}
                {friendStatusFor(selectedUser.user_id) === 'pending_in' && (
                  <Button variant="secondary" className="w-full" disabled>
                    <Clock size={16} /> Waiting for their response
                  </Button>
                )}
                {friendStatusFor(selectedUser.user_id) === 'friends' && (
                  <div className="flex items-center justify-center gap-2 py-2 text-accent-400 text-sm font-medium">
                    <UserCheck size={16} /> You are friends
                  </div>
                )}
              </div>
            )}
          </div>
        )}
      </Modal>

      <Modal open={showModal} onClose={() => setShowModal(false)} title="New Post">
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Subject (optional)</label>
            <select className="input w-full" value={form.subject} onChange={(e) => setForm({ ...form, subject: e.target.value })}>
              <option value="">None</option>
              {data.subjects.map((s) => <option key={s.id} value={s.name}>{s.name}</option>)}
            </select>
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Title</label>
            <input className="input w-full" required value={form.title} onChange={(e) => setForm({ ...form, title: e.target.value })} placeholder="Your question or topic" />
          </div>
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Content</label>
            <textarea className="input w-full min-h-[100px] resize-none" required value={form.content} onChange={(e) => setForm({ ...form, content: e.target.value })} placeholder="Share your question, solution, or discussion..." />
          </div>
          <div className="flex gap-3 pt-2">
            <Button type="button" variant="secondary" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
            <Button type="submit" className="flex-1" disabled={submitting}>
              {submitting ? 'Posting...' : <><Send size={16} /> Post</>}
            </Button>
          </div>
        </form>
      </Modal>

      <Modal open={!!reportPostId} onClose={() => setReportPostId(null)} title="Report Post" size="sm">
        <div className="space-y-4">
          <p className="text-sm text-ink-300">
            Are you sure you want to report this post? A report helps keep the community safe and respectful.
          </p>
          <div className="flex gap-3">
            <Button variant="secondary" className="flex-1" onClick={() => setReportPostId(null)}>Cancel</Button>
            <Button variant="danger" className="flex-1" onClick={handleReport}>
              <Flag size={16} /> Report
            </Button>
          </div>
        </div>
      </Modal>
    </div>
  );
}
