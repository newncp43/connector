// src/app/chat/page.tsx

"use client";

import React from 'react';
import ChatBubble from '@/app/chat/tiktok/components/ChatBubble';
import ChatInput from '@/app/chat/tiktok/components/ChatInput';
import { useSearchParams } from 'next/navigation';
import { ChatProvider } from '@/app/chat/tiktok/context/ChatContext';
import { useRouter } from 'next/navigation';

const DEFAULT_CHAT_ID = '';

const Chat = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatIdFromUrl = searchParams.get('id');

  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;
  if (currentChatId === '') {
    console.log('No Chat ID found, redirecting to 404');
    router.push("/chat/404");
  }

  return (
    <div className="flex flex-col h-screen">
      <ChatProvider chatId={currentChatId}>
        <ChatBubble />
        <ChatInput />
      </ChatProvider>
    </div>
  );
};

export default Chat;