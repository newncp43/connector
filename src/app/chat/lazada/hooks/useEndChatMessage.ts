

import { useState } from 'react';
import { endChatToApi } from '@/app/chat/lazada/services/chatService';
import { ChatProps } from '@/app/chat/lazada/types/chat';

// interface Error {
//     message: string
// }

export const useEndChatMessage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  
  const endChat = async (chatProps: ChatProps) => {
    setIsLoading(true); // เริ่ม loading
    setError(null); // ล้าง error เก่า

    try {
      // เรียกใช้ service ที่เราสร้างไว้ในขั้นตอนที่ 1
      await endChatToApi(chatProps);
      
    } catch (err: unknown) {
      // ถ้าเกิด error
      if (err instanceof Error) {
        setError(err.message);
      } else {
        setError('An unknown error occurred');
      }
      return null;
      
    } finally {
      setIsLoading(false); // ไม่ว่าจะสำเร็จหรือล้มเหลว ก็หยุด loading
    }
  };

  // คืนค่าฟังก์ชันและ state ที่จำเป็นให้ component ไปใช้
  return { endChat, isLoading, error };
};