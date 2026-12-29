'use client';

import React, { useEffect, useState } from 'react';
import { MessageSquare, ThumbsUp, Send, Plus, CheckCircle2 } from 'lucide-react';
import { useAuth } from '@/context/AuthContext';
import {
  createCommunityPost,
  upvoteCommunityPost,
  addCommunityComment,
} from '@/lib/client-store';

interface PostDTO {
  id: string;
  title: string;
  content: string;
  tag: string;
  upvotes: number;
  createdAt: string;
  user: { id: string; name: string; role: string };
  comments: Array<{
    id: string;
    content: string;
    isInstructorPinned: boolean;
    createdAt: string;
    user: { id: string; name: string; role: string };
  }>;
}

const TAGS = ['ALL', 'Freight Forwarding', 'Incoterms', 'Customs', 'WMS', 'FIATA Prep'];

export function CommunityClient({ initialPosts, loggedIn }: { initialPosts: PostDTO[]; loggedIn: boolean }) {
  const { user } = useAuth();
  const [posts, setPosts] = useState(initialPosts);
  const [activeTag, setActiveTag] = useState('ALL');
  const [showNew, setShowNew] = useState(false);
  const [title, setTitle] = useState('');
  const [content, setContent] = useState('');
  const [tag, setTag] = useState('Freight Forwarding');
  const [replyDrafts, setReplyDrafts] = useState<Record<string, string>>({});
  const [msg, setMsg] = useState('');

  useEffect(() => {
    setPosts(initialPosts);
  }, [initialPosts]);

  const visible = activeTag === 'ALL' ? posts : posts.filter((p) => p.tag === activeTag);

  async function createPost(e: React.FormEvent) {
    e.preventDefault();
    if (!loggedIn || !user) return setMsg('Vui lòng đăng nhập để đăng thảo luận.');
    try {
      const created = await createCommunityPost(user, { title, content, tag });
      const dto: PostDTO = {
        id: created.id,
        title: created.title,
        content: created.content,
        tag: created.tag,
        upvotes: created.upvotes,
        createdAt: created.createdAt,
        user: { id: user.id, name: user.name, role: user.role },
        comments: [],
      };
      setPosts((p) => [dto, ...p]);
      setTitle('');
      setContent('');
      setShowNew(false);
      setMsg('Đã đăng câu hỏi thành công!');
    } catch (err: unknown) {
      setMsg((err as Error)?.message || 'Lỗi đăng bài.');
    }
  }

  async function upvote(postId: string) {
    if (!loggedIn) return setMsg('Vui lòng đăng nhập để vote.');
    const target = posts.find((x) => x.id === postId);
    if (!target) return;
    const nextUpvotes = await upvoteCommunityPost({
      id: target.id,
      userId: target.user.id,
      userName: target.user.name,
      userRole: target.user.role,
      title: target.title,
      content: target.content,
      tag: target.tag,
      upvotes: target.upvotes,
      createdAt: target.createdAt,
      updatedAt: target.createdAt,
    });
    setPosts((p) => p.map((x) => (x.id === postId ? { ...x, upvotes: nextUpvotes } : x)));
  }

  async function submitComment(postId: string) {
    if (!loggedIn || !user) return setMsg('Vui lòng đăng nhập để bình luận.');
    const text = (replyDrafts[postId] || '').trim();
    if (!text) return;
    const cm = await addCommunityComment(user, postId, text);
    setPosts((p) =>
      p.map((x) =>
        x.id === postId
          ? {
              ...x,
              comments: [
                ...x.comments,
                {
                  id: cm.id,
                  content: cm.content,
                  isInstructorPinned: cm.isInstructorPinned,
                  createdAt: cm.createdAt,
                  user: { id: cm.userId, name: cm.userName, role: cm.userRole },
                },
              ],
            }
          : x
      )
    );
    setReplyDrafts((prev) => ({ ...prev, [postId]: '' }));
  }

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold text-navy-900 dark:text-white">Cộng đồng Hỏi đáp Logistics</h1>
          <p className="text-sm text-slate-600 dark:text-slate-300 mt-1">
            Trao đổi tình huống chứng từ, thủ tục Hải quan, kinh nghiệm kho bãi và ôn thi FIATA cùng giảng viên &amp; học viên.
          </p>
        </div>
        <button onClick={() => setShowNew(!showNew)} className="btn-primary">
          <Plus className="h-4 w-4" /> Đặt câu hỏi mới
        </button>
      </div>

      {msg && <div className="rounded-lg bg-teal-50 border border-teal-200 px-3 py-2 text-xs text-teal-800">{msg}</div>}

      {showNew && (
        <form onSubmit={createPost} className="card-surface p-5 space-y-3 border-teal-500/60">
          <input value={title} onChange={(e) => setTitle(e.target.value)} required placeholder="Tiêu đề câu hỏi / tình huống..." className="input-field font-semibold" />
          <div className="flex flex-wrap gap-2 items-center">
            <label className="text-xs font-semibold">Chủ đề:</label>
            <select value={tag} onChange={(e) => setTag(e.target.value)} className="input-field w-auto py-1.5 text-xs">
              {TAGS.filter((t) => t !== 'ALL').map((t) => (
                <option key={t} value={t}>{t}</option>
              ))}
            </select>
          </div>
          <textarea rows={3} value={content} onChange={(e) => setContent(e.target.value)} required placeholder="Mô tả chi tiết lô hàng, vướng mắc chứng từ hoặc điều khoản..." className="input-field" />
          <div className="flex gap-2">
            <button type="submit" className="btn-primary py-2 text-xs">Đăng bài thảo luận</button>
            <button type="button" onClick={() => setShowNew(false)} className="btn-secondary py-2 text-xs">Hủy</button>
          </div>
        </form>
      )}

      <div className="flex flex-wrap gap-2">
        {TAGS.map((t) => (
          <button
            key={t}
            onClick={() => setActiveTag(t)}
            className={`rounded-full px-3.5 py-1 text-xs font-semibold border ${
              activeTag === t ? 'bg-navy-900 text-white border-navy-900 dark:bg-teal-600' : 'bg-white border-slate-200 text-slate-600 dark:bg-[#0b192e] dark:border-[#233951] dark:text-slate-300'
            }`}
          >
            {t === 'ALL' ? 'Tất cả chủ đề' : t}
          </button>
        ))}
      </div>

      <div className="space-y-4">
        {visible.map((p) => (
          <article key={p.id} className="card-surface p-5 space-y-3">
            <div className="flex items-start justify-between gap-3">
              <div>
                <div className="flex flex-wrap items-center gap-2 mb-1">
                  <span className="badge bg-teal-50 text-teal-700 dark:bg-teal-900/30 dark:text-teal-300">{p.tag}</span>
                  <span className="text-[11px] text-slate-500">Đăng bởi <strong>{p.user.name}</strong></span>
                </div>
                <h2 className="text-base font-bold text-navy-900 dark:text-white">{p.title}</h2>
              </div>
              <button onClick={() => upvote(p.id)} className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-3 py-1.5 text-xs font-bold hover:border-teal-500 shrink-0 dark:border-[#233951]">
                <ThumbsUp className="h-3.5 w-3.5 text-teal-600" /> {p.upvotes}
              </button>
            </div>
            <p className="text-sm text-slate-700 dark:text-slate-200 leading-relaxed">{p.content}</p>

            {/* Comments */}
            <div className="pt-3 border-t border-slate-100 dark:border-[#1e314b] space-y-2.5">
              <div className="text-xs font-semibold text-slate-500 flex items-center gap-1">
                <MessageSquare className="h-3.5 w-3.5" /> {p.comments.length} bình luận
              </div>
              {p.comments.map((cm) => (
                <div key={cm.id} className={`rounded-lg p-3 text-xs ${cm.isInstructorPinned ? 'bg-teal-50/70 border border-teal-200 dark:bg-teal-900/20 dark:border-teal-700/40' : 'bg-slate-50 dark:bg-[#11233c]'}`}>
                  <div className="flex items-center gap-2 mb-1">
                    <span className="font-bold text-navy-900 dark:text-white">{cm.user.name}</span>
                    {cm.isInstructorPinned && (
                      <span className="badge bg-teal-600 text-white text-[10px]">
                        <CheckCircle2 className="h-3 w-3" /> Instructor Verified
                      </span>
                    )}
                  </div>
                  <p className="text-slate-700 dark:text-slate-200">{cm.content}</p>
                </div>
              ))}

              <div className="flex gap-2">
                <input
                  value={replyDrafts[p.id] || ''}
                  onChange={(e) => setReplyDrafts((prev) => ({ ...prev, [p.id]: e.target.value }))}
                  placeholder="Viết bình luận / góp ý nghiệp vụ..."
                  className="input-field py-1.5 text-xs flex-1"
                />
                <button onClick={() => submitComment(p.id)} className="btn-navy py-1.5 px-3 text-xs">
                  <Send className="h-3.5 w-3.5" /> Gửi
                </button>
              </div>
            </div>
          </article>
        ))}
      </div>
    </div>
  );
}
