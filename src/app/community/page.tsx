'use client';

import React, { useEffect, useState } from 'react';
import { AppShell } from '@/components/layout/AppShell';
import { CommunityClient } from '@/components/community/CommunityClient';
import { useAuth } from '@/context/AuthContext';
import { loadCommunityPosts } from '@/lib/client-store';
import { DEFAULT_COMMUNITY_POSTS } from '@/lib/curriculum';
import type { CommunityPostItem } from '@/lib/types';

function toPostDto(p: CommunityPostItem) {
  return {
    id: p.id,
    title: p.title,
    content: p.content,
    tag: p.tag,
    upvotes: p.upvotes,
    createdAt: p.createdAt,
    user: { id: p.userId, name: p.userName, role: p.userRole },
    comments: (p.comments || []).map((c) => ({
      id: c.id,
      content: c.content,
      isInstructorPinned: c.isInstructorPinned,
      createdAt: c.createdAt,
      user: { id: c.userId, name: c.userName, role: c.userRole },
    })),
  };
}

export default function CommunityPage() {
  const { user, navUser } = useAuth();
  const [posts, setPosts] = useState(() => DEFAULT_COMMUNITY_POSTS.map(toPostDto));

  useEffect(() => {
    loadCommunityPosts()
      .then((list) => setPosts(list.map(toPostDto)))
      .catch(() => {});
  }, []);

  return (
    <AppShell user={navUser} pageTitle="Cộng đồng Học thuật Logistics">
      <CommunityClient initialPosts={posts} loggedIn={Boolean(user)} />
    </AppShell>
  );
}
