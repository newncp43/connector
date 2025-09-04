// src/services/chatService.ts
import { customAlphabet } from 'nanoid';

import { SendMessagePayload, SendMessageResponse, ChatProps, EndChatPayload } from '@/app/chat/lazada/types/chat'; // สมมติว่าคุณมี type ของ message แล้ว
// import { channel } from 'node:diagnostics_channel';

const NEXT_PUBLIC_BASEURL_API = process.env.NEXT_PUBLIC_BASEURL_API
// const NEXT_PUBLIC_ORGANIZES = process.env.NEXT_PUBLIC_ORGANIZES
// const NEXT_PUBLIC_CHANNEL = process.env.NEXT_PUBLIC_CHANNEL
export const sendMessageToApi = async (message: SendMessagePayload, chatProps: ChatProps): Promise<SendMessageResponse> => {
  try {
    // if (typeof NEXT_PUBLIC_CHANNEL === 'string') {
        
    // }
    // message.channelId = chatProps.pageId;
    const response = await fetch(`${NEXT_PUBLIC_BASEURL_API}/connectx/api/lazadaconnector/${chatProps.orgId}/sendMessage`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${token}` // ถ้ามี token
      },
      body: JSON.stringify(message),
    });

    if (!response.ok) {
      // ถ้า API คืนค่า error (เช่น 400, 500)
    //   const errorData = await response.json();
    //   throw new Error(errorData.message || 'Failed to send message');
    }

    // ถ้า API สำเร็จ จะ return ข้อมูลที่ได้กลับมา
    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Error sending message:', error);
    // throw error;
    throw new Error('An unexpected error occurred.');
  }
};

export const sendMessageImageToApi = async (message: SendMessagePayload, chatProps: ChatProps): Promise<SendMessageResponse> => {
  try {
    const formData = new FormData();
    if (message.file) {
         formData.append('file', message.file, message.file.name);
    }
    formData.append('to', message.to);
    const obj = {
        channelId: chatProps.pageId,
        agent: {
          salesforce: {
            id: chatProps.userId || '',
            name: chatProps.userName || ''
          }
        }
    }
    formData.append('from', JSON.stringify(obj));
    formData.append('dialogId', genNanoId());
    // formData.append('channelId', chatProps.pageId);
    // if (typeof NEXT_PUBLIC_CHANNEL === 'string') {
        
    // }
    console.log('formData', formData)
    const response = await fetch(`${NEXT_PUBLIC_BASEURL_API}/connectx/api/lazadaconnector/${chatProps.orgId}/${chatProps.pageId}/attachAndSendFile`, {
      method: 'POST',
      body: formData,
    });

    if (!response.ok) {
      // ถ้า API คืนค่า error (เช่น 400, 500)
    //   const errorData = await response.json();
    //   throw new Error(errorData.message || 'Failed to send message');
    }

    // ถ้า API สำเร็จ จะ return ข้อมูลที่ได้กลับมา
    const data = await response.json();
    return data;

  } catch (error) {
    console.error('Error sending message:', error);
    // throw error;
    throw new Error('An unexpected error occurred.');
  }
};

export const endChatToApi = async (chatProps: ChatProps): Promise<void> => {
  const payload = {
    lazadaId: chatProps.chatId,
    channelId: chatProps.pageId,
    agent: {
        salesforce: {
          id: chatProps.userId,
          name: chatProps.userName
        }
    },
  } as EndChatPayload
  const response = await fetch(`${NEXT_PUBLIC_BASEURL_API}/connectx/api/lazadaconnector/${chatProps.orgId}/endChat`, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        // 'Authorization': `Bearer ${token}` // ถ้ามี token
      },
      body: JSON.stringify(payload),
  });
  console.log('End chat response:', response);
}

export const genNanoId = (size?: number): string => {
  const defaultSize = (size) || 20;
  const alphabet = '0123456789ABCDEFGHIJKLMNOPQRSTUVWXYZabcdefghijklmnopqrstuvwxyz';
  const nanoidCustom = customAlphabet(alphabet, defaultSize);
  return nanoidCustom();
};