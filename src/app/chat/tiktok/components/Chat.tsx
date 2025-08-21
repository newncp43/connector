// src/app/chat/page.tsx

"use client";

import React from 'react';
import ChatBubble from '@/app/chat/tiktok/components/ChatBubble';
import ChatInput from '@/app/chat/tiktok/components/ChatInput';
import { useSearchParams } from 'next/navigation';
import { ChatProvider } from '@/app/chat/tiktok/context/ChatContext';
import { useRouter } from 'next/navigation';
import { ChatProps } from '@/app/chat/tiktok/types/chat';

const DEFAULT_CHAT_ID = '';

const Chat = () => {
  const router = useRouter();
  const searchParams = useSearchParams();
  const chatIdFromUrl = searchParams.get('tiktokId');
  const orgIdFromUrl = searchParams.get('orgId');
  const pageIdFromUrl = searchParams.get('pageId');
  const uiFromUrl = searchParams.get('ui');
  const userIdFromUrl = searchParams.get('userId');
  const userNameFromUrl = searchParams.get('userName');
  const disableChatFromUrl = searchParams.get('disableChat');
  const nameFromUrl = searchParams.get('name');

  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;
  if (currentChatId === '') {
    console.log('No Chat ID found, redirecting to 404');
    router.push("/chat/404");
  }
  const chatProps = {
    chatId: currentChatId,
    orgId: orgIdFromUrl,
    pageId: pageIdFromUrl,
    ui: uiFromUrl,
    userId: userIdFromUrl,
    userName: userNameFromUrl,
    disableChat: disableChatFromUrl === "true",
    name: nameFromUrl
  } as ChatProps;

  return (
    <div className="flex flex-col h-screen">
      <ChatProvider {...chatProps}>
        <ChatBubble />
        <ChatInput />
      </ChatProvider>
    </div>
  );
};

export default Chat;