// import Image from "next/image";
import ChatPage from "../chat/tiktok/components/Chat";
import React, { Suspense } from 'react';

export default function Home() {
  return (
    <>
      <Suspense fallback={<div>Loading...</div>}>
        <ChatPage />
      </Suspense>
    </>
  );
}
