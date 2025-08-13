'use client'
import React, { Suspense } from 'react';

import Chat from '@/components/Chat'

const ChatPage = () => {


  return (
    <Suspense fallback={<div>Loading...</div>}>
        <Chat/>
    </Suspense>

  );
};

export default ChatPage;