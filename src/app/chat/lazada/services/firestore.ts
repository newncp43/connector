// src/services/firestore.ts

import {
  collection,
  query,
  orderBy,
  limit,
  startAfter,
  CollectionReference,
  DocumentData,
  Query,
  doc,
  getDoc,
  where,
  DocumentSnapshot,
  QueryDocumentSnapshot,
  onSnapshot
} from 'firebase/firestore';
import { db } from '@/app/chat/lazada/lib/firebase'; // สมมติว่ามีการตั้งค่า db ไว้ที่นี่
import { UserData, ChatProps } from '@/app/chat/lazada/types/chat'

export interface FirestoreDialogueData {
  sender: string;
  text: string;
  type: string;
  readStatus: boolean;
  url: string;
  timestamp: number;
  product: object;
  order: object;
  salesforce: object;
  content: object;
  agent: object;
  // เพิ่ม field อื่นๆ ที่มีใน dialogue
}


const NEXT_PUBLIC_ORGANIZES = process.env.NEXT_PUBLIC_ORGANIZES
const NEXT_PUBLIC_CHANNEL = process.env.NEXT_PUBLIC_CHANNEL






export const getUser = async (chatId: string, orgId: string, pageId: string): Promise<UserData | null> => {
  try {
    console.log(`chatDocSnap `, chatId,' + ', orgId,' + ', pageId);
    const CHAT_BASE_PATH = `Organizes/${orgId}/connector/lazada/channel/${pageId}/chat`;
    // ใช้ doc() เพื่อสร้าง Reference ไปยัง Document ของ Chat
    const chatDocRef = doc(db, CHAT_BASE_PATH, chatId);

    // ใช้ getDoc() เพื่อดึง DocumentSnapshot มา
    const chatDocSnap: DocumentSnapshot<DocumentData> = await getDoc(chatDocRef);
    console.log(`chatDocSnap `, chatDocSnap);
    console.log(`chatDocSnap.exists() `, chatDocSnap.exists());
    // ตรวจสอบว่า Document มีอยู่จริงหรือไม่
    if (chatDocSnap.exists()) {
      console.log(`chatDocSnap.data() `, chatDocSnap.data());
      // ถ้ามีอยู่จริง ให้คืนค่าข้อมูลพร้อมกับ Type Casting
      return chatDocSnap.data() as UserData;
    } else {
      console.log(`No user data found for chatId: ${chatId}`);
      return null;
    }
  } catch (error) {
    console.error('Error fetching chat user data:', error);
    return null;
  }
};


export const getDialoguesCollectionRef = (chatId: string, orgId: string, pageId: string): CollectionReference<DocumentData> => {
  const messagesCollectionPath = `Organizes/${orgId}/connector/lazada/channel/${pageId}/chat/${chatId}/dialogue`;

  return collection(db, messagesCollectionPath);
};



export const getPaginatedDialoguesQuery = (
  chatId: string,
  orgId: string,
  pageId: string,
  count: number,
  lastVisibleDoc: QueryDocumentSnapshot<DocumentData> | null,
): Query<DocumentData> => {
  const dialoguesCollectionRef = getDialoguesCollectionRef(chatId, orgId, pageId);
  const allowedTypes = ['text', 'order', 'item', 'image', 'emoji', 'endChat', 'video'];

  let dialoguesQuery = query(
    dialoguesCollectionRef, 
    where('type', 'in', allowedTypes),
    orderBy('timestamp', 'desc'), 
    limit(count)
  );
  if (lastVisibleDoc) {
    dialoguesQuery = query(dialoguesQuery, startAfter(lastVisibleDoc));
  }

  return dialoguesQuery;
};

// export const getChatList = (): CollectionReference<DocumentData> => {
//   const messagesCollectionPath = `Organizes/${NEXT_PUBLIC_ORGANIZES}/connector/tiktok/channel/${NEXT_PUBLIC_CHANNEL}/chat`;
//   const q = collection(db, messagesCollectionPath);

//   // You can still use onSnapshot for logging, but the function's return value should be the collection reference itself.
//   onSnapshot(
//     q,
//     (snapshot) => {
//       console.log("Snapshot received:", snapshot);
//       snapshot.forEach((doc) => {
//         console.log("Document data:", doc.data());
//       });
//     }
//   );

//   // Correctly return the CollectionReference object.
//   return q as CollectionReference<DocumentData>;
// };

// Assuming you have a separate function for the listener if needed.
// This function would correctly return the unsubscribe function.
// export const setupChatListListener = (): () => void => {
//   const messagesCollectionPath = `Organizes/${NEXT_PUBLIC_ORGANIZES}/connector/tiktok/channel/${NEXT_PUBLIC_CHANNEL}/chat`;
//   const q = collection(db, messagesCollectionPath);

//   const unsubscribe = onSnapshot(
//     q,
//     (snapshot) => {
//       console.log("Snapshot received:", snapshot);
//       snapshot.forEach((doc) => {
//         console.log("Document data:", doc.data());
//       });
//     }
//   );

//   // Correctly return the unsubscribe function for the listener.
//   return unsubscribe;
// };