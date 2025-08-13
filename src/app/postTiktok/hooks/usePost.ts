import { useEffect, useState } from 'react'
import { useSearchParams } from 'next/navigation'
import { db } from '../lib/firebase';
import {
  collection,
  onSnapshot,
  query,
  orderBy,
  doc,
  updateDoc,
  increment,
  Timestamp,
  getDoc,
} from 'firebase/firestore';

export interface TikTokComment {
  id: string;
  text: string;
  likes: number;
  liked: boolean;
  create_time: string;
  createdDate: Timestamp;
  from: {
    id: string;
    name: string;
    avatar?: string;
  };
  video_id: string;
  replies: [];
  parent_comment_id?: string;
  pinned?: boolean;
  status?: string;
  owner?: boolean;
  unique_identifier?: string;
}

export interface VideoType {
  average_time_watched: number;
  url: string;
  caption: string;
  comments: number;
  create_time: string;
  createdDate: Timestamp;
  from: {
    name: string;
    id: string;
  };
  full_video_watched_rate: number;
  id: string;
  item_id: string;
  likes: number;
  reach: number;
  embed_url: string;
  share_url: string;
  video_views: number;
}

// ฟังก์ชันสร้าง path ของ org
const getOrgPath = (organizeId: string) => [
  'Organizes',
  organizeId,
  'connector',
  'tiktokAccount',
  'channel',
  process.env.NEXT_PUBLIC_CHANNEL || ''
]

export function usePost(postId: string | undefined, targetCommentId?: string) {
  const searchParams = useSearchParams()
  const organizeId = searchParams.get('organizeId') || '';
  const [comments, setComments] = useState<TikTokComment[]>([]);
  const [video, setVideo] = useState<VideoType | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    if (!postId || !organizeId) {
      setLoading(false);
      setError('Post ID and organizeId is required.');
      return;
    }

    // Document reference for the post
    const basePath = getOrgPath(organizeId)
    const postDocRef = doc(db, ...basePath, 'post', postId)
    // const postDocRef = doc(
    //   db,
    //   'Organizes',
    //   '0DEV0rgRAndDConnectX',
    //   'connector',
    //   'tiktokAccount',
    //   'channel',
    //   '-0004Nb0IFzD3CuEpDoD173FyKk7LdPfH98a',
    //   'post',
    //   postId
    // );

    // โหลด video data
    getDoc(postDocRef).then((docSnap) => {
      if (docSnap.exists()) {
        const data = docSnap.data() as VideoType;
        console.log('video', data)
        setVideo({ ...data, url: data.embed_url });
      }
    }).catch(err => {
      setError('Failed to load video data');
      setLoading(false);
    });

    // ใช้ collection(db, ...) แทน ไม่ใช้ collection(postDocRef, ...)
    const commentCollectionRef = collection(db, ...basePath, 'post', postId, 'comment')
    // const commentCollectionRef = collection(
    //   db,
    //   'Organizes',
    //   '0DEV0rgRAndDConnectX',
    //   'connector',
    //   'tiktokAccount',
    //   'channel',
    //   '-0004Nb0IFzD3CuEpDoD173FyKk7LdPfH98a',
    //   'post',
    //   postId,
    //   'comment'
    // );

    const q = query(commentCollectionRef, orderBy('createdDate', 'desc'));

    const unsubscribe = onSnapshot(q, (snapshot) => {
      const newTopLevelComments: TikTokComment[] = [];
      const replyListeners: (() => void)[] = [];

      for (const docSnap of snapshot.docs) {
        const data = docSnap.data();
        const isTarget = !targetCommentId || data.comment_id === targetCommentId;
        if (!isTarget) continue;

        const commentId = data.comment_id || docSnap.id || `temp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;
        console.log('comment', data)
        const comment = {
          ...data,
          id: commentId,
          replies: [], // รอเติมจาก reply listener
        } as TikTokComment

        newTopLevelComments.push(comment);

        // subscribe replies realtime
        const replyRef = collection(
          db,
          ...basePath,
          'post',
          postId,
          'comment',
          commentId,
          'replyComment'
        )
        // const replyRef = collection(
        //   db,
        //   'Organizes',
        //   '0DEV0rgRAndDConnectX',
        //   'connector',
        //   'tiktokAccount',
        //   'channel',
        //   '-0004Nb0IFzD3CuEpDoD173FyKk7LdPfH98a',
        //   'post',
        //   postId,
        //   'comment',
        //   commentId,
        //   'replyComment'
        // );

        const replyQ = query(replyRef, orderBy('createdDate', 'asc'));

        const replyUnsub = onSnapshot(replyQ, (replySnapshot) => {
          const replies = replySnapshot.docs.map((replyDoc) => {
            const replyData = replyDoc.data();
            const replyId =
              replyData.comment_id ||
              replyDoc.id ||
              `temp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`;

            return {
              ...replyData,
              id: replyId,
              replies: [],
            };
          });

          // update เฉพาะ replies ของ comment นี้
          setComments((prev) =>
            prev.map((c) =>
              c.id === comment.id
                ? {
                    ...c,
                    replies: replies,
                  } as TikTokComment
                : c
            )
          );
        });

        replyListeners.push(replyUnsub);
      }

      // merge กับของเดิมเพื่อรักษา replies ไว้
      setComments((prevComments) => {
        const merged: TikTokComment[] = [];

        for (const newC of newTopLevelComments) {
          const existing = prevComments.find((c) => c.id === newC.id);
          merged.push({
            ...newC,
            replies: existing?.replies ?? [],
          });
        }

        return merged;
      });

      setLoading(false);

      // Clean up reply listeners เมื่อ component unmount
      return () => {
        replyListeners.forEach((unsub) => unsub());
      };
    });

    // Cleanup function
    return () => {
      unsubscribe();
    };
  }, [postId, targetCommentId, organizeId]);

  return { comments, video, loading, error, setComments };
}

// Like Toggle function
export async function likeComment(
  postId: string,
  commentId: string,
  isReply: boolean,
  replyId?: string,
  liked?: boolean
) {
  const searchParams = useSearchParams()
  const organizeId = searchParams.get('organizeId') || '';
  let basePath = getOrgPath(organizeId).join('/') + `/post/${postId}/comment`

  // let basePath :string = `Organizes/0DEV0rgRAndDConnectX/connector/tiktokAccount/channel/-0004Nb0IFzD3CuEpDoD173FyKk7LdPfH98a/post/${postId}/comment`;

  if (isReply && replyId) {
    basePath += `/${commentId}/replyComment/${replyId}`;
  } else {
    basePath += `/${commentId}`;
  }

  const ref = doc(db, basePath);

  await updateDoc(ref, {
    liked: !liked,
    likes: increment(liked ? -1 : 1),
  });
}

// export const getUser = async (chatId: string): Promise<UserData | null> => {
//   try {
//     // const CHAT_BASE_PATH = /Organizes/0DEV0rgRAndDConnectX/connector/tiktokAccount/channel/-0004Nb0IFzD3CuEpDoD173FyKk7LdPfH98a/chat/:id
//     const CHAT_BASE_PATH = Organizes/${NEXT_PUBLIC_ORGANIZES}/connector/tiktok/channel/${NEXT_PUBLIC_CHANNEL}/chat;
//     // ใช้ doc() เพื่อสร้าง Reference ไปยัง Document ของ Chat
//     const chatDocRef = doc(db, CHAT_BASE_PATH, chatId);
    
//     // ใช้ getDoc() เพื่อดึง DocumentSnapshot มา
//     const chatDocSnap: DocumentSnapshot<DocumentData> = await getDoc(chatDocRef);
    
//     // ตรวจสอบว่า Document มีอยู่จริงหรือไม่
//     if (chatDocSnap.exists()) {
//       // ถ้ามีอยู่จริง ให้คืนค่าข้อมูลพร้อมกับ Type Casting
//       return chatDocSnap.data() as UserData;
//     } else {
//       console.log(No user data found for chatId: ${chatId});
//       return null;
//     }
//   } catch (error) {
//     console.error('Error fetching chat user data:', error);
//     return null;
//   }
// };
