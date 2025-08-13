// src/app/chat/page.tsx

"use client";

import React from 'react';
import ChatBubble from '@/components/ChatBubble';
import ChatInput from '@/components/ChatInput';
import { useSearchParams } from 'next/navigation';
import { ChatProvider } from '@/context/ChatContext';
import { useRouter } from 'next/navigation';

const DEFAULT_CHAT_ID = '';

const Chat = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatIdFromUrl = searchParams.get('id');

  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;
  if (currentChatId === '') {
    console.log('No Chat ID found, redirecting to 404');
    router.push("/404");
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