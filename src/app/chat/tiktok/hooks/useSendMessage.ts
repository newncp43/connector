// src/hooks/useSendMessage.ts

import { useState } from 'react';
import { sendMessageToApi, sendMessageImageToApi, endChatToApi } from '@/app/chat/tiktok/services/chatService';
import { SendMessagePayload, ChatProps } from '@/app/chat/tiktok/types/chat';

// interface Error {
//     message: string
// }

export const useSendMessage = () => {
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const sendMessage = async (message: SendMessagePayload, chatProps: ChatProps) => {
    setIsLoading(true); // เริ่ม loading
    setError(null); // ล้าง error เก่า

    try {
      // เรียกใช้ service ที่เราสร้างไว้ในขั้นตอนที่ 1
      const result = await sendMessageToApi(message, chatProps);
      // ถ้าสำเร็จ...
      console.log('Message sent successfully:', result);
      return result; // คืนค่าข้อมูลที่ได้จากการส่ง
      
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

  const sendImageMessage = async (message: SendMessagePayload, chatProps: ChatProps) => {
    setIsLoading(true); // เริ่ม loading
    setError(null); // ล้าง error เก่า

    try {
      // เรียกใช้ service ที่เราสร้างไว้ในขั้นตอนที่ 1
      const result = await sendMessageImageToApi(message, chatProps);
      // ถ้าสำเร็จ...
      console.log('Message sent successfully:', result);
      return result; // คืนค่าข้อมูลที่ได้จากการส่ง
      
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
  return { sendMessage, isLoading, error, sendImageMessage, endChat };
};