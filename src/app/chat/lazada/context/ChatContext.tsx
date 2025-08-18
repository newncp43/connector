// src/context/ChatContext.tsx

import React, { createContext, useContext, ReactNode } from 'react';
import { useChatMessages } from '@/app/chat/lazada/hooks/useChatMessages';
import { Message, UserData, ChatProps } from '@/app/chat/lazada/types/chat';


interface ChatContextType {
  messages: Message[];
  loading: boolean;
  hasMore: boolean;
  loadMore: () => void;
  error: string | null;
  userData: UserData | null;
  updateOptimisticMessages: (message: Message) => void;
  removeOptimisticMessage: (tempId: string) => void;
  updateOptimisticMessageId: (tempId: string, firestoreId: string, img_url: string) => void;
}


interface ChatProviderProps extends ChatProps {
  children: React.ReactNode;
}

const ChatContext = createContext<ChatContextType | undefined>(undefined);

export const ChatProvider = ({ children, ...chatProps }: ChatProviderProps) => {
  const chatState = useChatMessages(chatProps);


  return (
    <ChatContext.Provider value={chatState}>
      {children}
    </ChatContext.Provider>
  );
};

export const useChatContext = () => {
  const context = useContext(ChatContext);
  if (context === undefined) {
    throw new Error('useChatContext must be used within a ChatProvider');
  }
  return context;
};