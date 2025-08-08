// src/app/chat/page.tsx

'use client';

import React from 'react';
import ChatBubble from '@/components/ChatBubble';
import ChatInput from '@/components/ChatInput';
import { useSearchParams } from 'next/navigation';
import { ChatProvider } from '@/context/ChatContext';

const DEFAULT_CHAT_ID = 'customer_chat_1';

const ChatPage = () => {
  const searchParams = useSearchParams();
  const chatIdFromUrl = searchParams.get('id');
  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;

  return (
    <div className="flex flex-col h-screen">
      <ChatProvider chatId={currentChatId}>
        <ChatBubble />
        <ChatInput />
      </ChatProvider>
    </div>
  );
};

export default ChatPage;