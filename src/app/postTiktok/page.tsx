'use client';
import Post from '@/app/postTiktok/components/Post'
import React, { Suspense } from 'react';
export default function Home() {
  
  return (
    <Suspense fallback={<div>Loading...</div>}>
        <Post/>
    </Suspense>
  )
}
