// src/hooks/usePaginatedChatMessages.ts

import { useState, useEffect, useCallback, useMemo } from 'react';
import { onSnapshot, QueryDocumentSnapshot, DocumentData } from 'firebase/firestore';
import { getPaginatedDialoguesQuery, FirestoreDialogueData, getUser } from '@/app/chat/lazada/services/firestore';
import { Message, TextMessage, ImageMessage, ProductCardMessage, OrderCardMessage, UserData, EmoticonsMessage, EndChatMessage, VideoMessage } from '@/app/chat/lazada/types/chat';
import { redirect } from 'next/navigation';
import { ChatProps } from '@/app/chat/lazada/types/chat'; // Import ChatProps type

const MESSAGES_PER_PAGE = 50;

const mapFirestoreDialogueToMessage = (doc: QueryDocumentSnapshot): Message => {
  
  const data = doc.data() as FirestoreDialogueData;
  console.log('mapFirestoreDialogueToMessage doc', data);
  
  const timestamp = new Date(data.timestamp);
  
  switch (data.type) {
    case 'text':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'text',
        text: data.text || '',
      } as TextMessage;
    case 'image':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'image',
        img_url: data.url || '',
      } as ImageMessage;
    case 'item':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'item',
        product: data.content || {},
      } as ProductCardMessage;
    case 'order':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'order',
        order: data.content || {},
      } as OrderCardMessage;
    case 'endChat':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        salesforce: data.salesforce || {},
        type: 'endChat'
      } as EndChatMessage;
    case 'video':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'video',
        content: data.content || {},
        url: data.url || '',
      } as VideoMessage;
    case 'emoji':
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'emoji',
        content: data.content || {},
      } as EmoticonsMessage;
    default:
      return {
        id: doc.id,
        agent: data.agent || {},
        sender: data.sender || '',
        timestamp: timestamp,
        readStatus: data.readStatus || false,
        type: 'text',
        text: '',
      } as TextMessage;
  }
};


export const useChatMessages = (chatProps: ChatProps) => {
  // const [messages, setMessages] = useState<Message[]>([]);
  const [firebaseMessages, setFirebaseMessages] = useState<Message[]>([]);
  const [loading, setLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [lastVisibleDoc, setLastVisibleDoc] = useState<QueryDocumentSnapshot<DocumentData> | null>(null);
  const [optimisticMessages, setOptimisticMessages] = useState<Message[]>([]);
  const [hasMore, setHasMore] = useState<boolean>(true);
  const [userData, setUserData] = useState<UserData | null>(null);

  
  useEffect(() => {
    const getUserData = async () => {
      if (chatProps.chatId) {
        const user = await getUser(chatProps.chatId, chatProps.orgId, chatProps.pageId);

        console.log('user', user)
        if (!user) redirect('/chat/404'); 
        setUserData(user);
      }
    };
    
    getUserData();
  }, [chatProps.chatId, chatProps.orgId, chatProps.pageId]);

  const sortMessagesByTimestampAscending = (messages: Message[]) => {
    // ใช้ .sort() method เพื่อเรียงลำดับ array
    // a และ b คือ Element สองตัวที่นำมาเปรียบเทียบกัน
    return messages.sort((a: Message, b: Message) => {
      // แปลง timestamp เป็นค่าตัวเลขเพื่อนำมาเปรียบเทียบกัน
      const timestampA = a.timestamp ? new Date(a.timestamp).getTime() : 0;
      const timestampB = b.timestamp ? new Date(b.timestamp).getTime() : 0;
      
      // a - b จะเป็นการเรียงจากน้อยไปมาก
      return timestampA - timestampB;
    });
  };

  const loadMore = useCallback(() => {
    console.log('loadMore')
    if (!hasMore || loading) return;
    setLoading(true);

    const q = getPaginatedDialoguesQuery(chatProps.chatId, chatProps.orgId, chatProps.pageId, MESSAGES_PER_PAGE, lastVisibleDoc);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        if (!snapshot.empty) {
          setLastVisibleDoc(snapshot.docs[snapshot.docs.length - 1]);
        }
        
        if (snapshot.size < MESSAGES_PER_PAGE) {
          setHasMore(false);
        }
        console.log('loadMore snapshot')
        const newMessages = snapshot.docs.map(mapFirestoreDialogueToMessage);

  

        setFirebaseMessages((prevMessages) => sortMessagesByTimestampAscending([...newMessages, ...prevMessages]));
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching chat messages:', err);
        setError('Failed to load messages. Please try again.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [chatProps.chatId, hasMore, lastVisibleDoc, loading]);


  useEffect(() => {
    if (!chatProps.chatId) {
      setLoading(false);
      setError('Chat ID is required.');
      return;
    }
    
    setFirebaseMessages([]);
    setLastVisibleDoc(null);
    setHasMore(true);
    setLoading(true);

    const q = getPaginatedDialoguesQuery(chatProps.chatId, chatProps.orgId, chatProps.pageId, MESSAGES_PER_PAGE, null);

    const unsubscribe = onSnapshot(
      q,
      (snapshot) => {
        // หากเป็นการโหลดครั้งแรก ให้ใช้ snapshot.docs ทั้งหมด
        if (snapshot.docChanges().length === snapshot.size) {
            if (!snapshot.empty) {
                setLastVisibleDoc(snapshot.docs[snapshot.docs.length - 1]);
            }
            if (snapshot.size < MESSAGES_PER_PAGE) {
                setHasMore(false);
            }
            
            const initialMessages = snapshot.docs.map(mapFirestoreDialogueToMessage);
            setFirebaseMessages(initialMessages);
            sortMessagesByTimestampAscending(initialMessages);
            setFirebaseMessages(initialMessages);

        } else {
            // หากมีการเปลี่ยนแปลงหลังจากโหลดครั้งแรก ให้ใช้ docChanges
            snapshot.docChanges().forEach(change => {
                if (change.type === 'added') {
                    // นี่คือข้อความใหม่ที่เพิ่งถูกเพิ่มเข้ามา
                    // console.log('snapshot.docChanges() allMessages', allMessages)
                    // console.log('snapshot.docChanges() change.doc', change.doc.data())
                    // console.log('snapshot.docChanges() change.docid ', change.doc.id)
                    const changeData = change.doc.data();
                    // console.log('snapshot.docChanges() changeData', new Date(changeData.timestamp));
                    const newMessage = mapFirestoreDialogueToMessage(change.doc);
                    newMessage.timestamp = new Date(changeData.timestamp);
                    console.log('snapshot.docChanges() newMessage', newMessage)
                    if (newMessage.type !== 'image') {
                      setFirebaseMessages(prevMessages => {
                          // ป้องกันการเพิ่มข้อความเดิมซ้ำ
                          console.log('snapshot.docChanges() prevMessages', prevMessages);
                          if (!prevMessages.some(msg => msg.id === newMessage.id)) {
                              return sortMessagesByTimestampAscending([...prevMessages, newMessage]);
                          }
                          return prevMessages;
                      });
                    }
                   
                    
                }
            });
        }


        
        setLoading(false);
        setError(null);
      },
      (err) => {
        console.error('Error fetching initial chat messages:', err);
        setError('Failed to load messages. Please try again.');
        setLoading(false);
      }
    );

    return () => unsubscribe();
  }, [chatProps.chatId]);

  

  // ฟังก์ชันสำหรับอัปเดต ID ของ Optimistic Message
  const updateOptimisticMessageId = useCallback((tempId: string, firestoreId: string, url: string) => {
    console.log('updateOptimisticMessageId optimisticMessages', optimisticMessages)
    setOptimisticMessages(prev => {
      // เพิ่ม console.log(prev) เพื่อดูค่า state ก่อนการอัปเดต
      console.log('prev optimisticMessages:prev ', prev); 
      console.log('prev optimisticMessages:tempId ', tempId); 
      console.log('prev optimisticMessages: url ', url); 
      console.log('prev optimisticMessages:', prev.map(msg => 
        msg.id === tempId ? { ...msg, id: firestoreId, isSending: false, img_url: url } : msg,
      )); 

      return prev.map(msg => 
        msg.id === tempId ? { ...msg, id: firestoreId, isSending: false, img_url: url } : msg,
      )
    });
  }, []);


const allMessages = useMemo(() => {
  // สร้าง Set ของ Key ที่มาจากข้อความจริง (sender + content)
  const firebaseMessageKeys = new Set(
    firebaseMessages.map((msg) => {
      // ใช้ข้อความ (text) หรือ URL ของรูปภาพ (img_url) เป็น Key ร่วมกับ sender
      const content = 'text' in msg ? msg.text : ('img_url' in msg ? msg.img_url : '');
      return `${msg.sender}-${content}`;
    })
  );

  // กรอง Optimistic Messages ที่มีคู่ของมันอยู่ใน Firebase แล้วออกไป
  const filteredOptimisticMessages = optimisticMessages.filter((optMsg) => {
    const content = 'text' in optMsg ? optMsg.text : ('img_url' in optMsg ? optMsg.img_url : '');
    const key = `${optMsg.sender}-${content}`;
    
    // ตรวจสอบว่า Key นี้ยังไม่ถูกพบใน Set ของข้อความจริง
    return !firebaseMessageKeys.has(key);
  });
  

  // รวมข้อความจริงทั้งหมดจาก Firebase กับข้อความชั่วคราวที่ยังไม่มีคู่ และเรียงลำดับ
  const combined = [...firebaseMessages, ...filteredOptimisticMessages];
  return sortMessagesByTimestampAscending(combined);
}, [firebaseMessages, optimisticMessages]);


  // ฟังก์ชันสำหรับจัดการ Optimistic Updates
  const updateOptimisticMessages = useCallback((newMessage: Message) => {
    console.log('updateOptimisticMessages ', newMessage)
    setOptimisticMessages(prev => [...prev, newMessage]);
  }, []);

  const removeOptimisticMessage = useCallback((tempId: string) => {
    setOptimisticMessages(prev => prev.filter(msg => msg.id !== tempId));
  }, []);


  return { 
    messages: allMessages, 
    loading, 
    hasMore, 
    loadMore, 
    error, 
    userData, 
    updateOptimisticMessages, 
    removeOptimisticMessage,
    updateOptimisticMessageId
  };
};