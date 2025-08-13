import { NextRequest, NextResponse } from 'next/server';
import { db } from '@/app/postTiktok/lib/firebase'; // Adjust the import path as necessary
import { collection, doc, setDoc, Timestamp, CollectionReference, DocumentData } from 'firebase/firestore';

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();

    const {
      organizeId,
      channelId,
      postId,
      commentId,
      text,
      from,
      video_id,
      parent_comment_id = null,
      status = 'PUBLIC',
      likes = 0,
      pinned = false,
      owner = false,
      liked = false,
      unique_identifier,
    } = body;

    const create_time = Math.floor(Date.now() / 1000);
    const createdDate = Timestamp.fromDate(new Date(create_time * 1000));

    // const basePath = [
    //   'Organizes',
    //   organizeId,
    //   'connector',
    //   'tiktokAccount',
    //   'channel',
    //   channelId,
    //   'post',
    //   postId
    // ];
    const path = `Organizes/${organizeId}/connector/tiktokAccount/channel/${channelId}/post/${postId}/`;

    const commentData = {
      id: commentId,
      comment_id: commentId,
      text,
      from,
      video_id,
      create_time: String(create_time),
      createdDate,
      status,
      likes,
      pinned,
      owner,
      liked,
      unique_identifier,
      replies: 0,
      ...(parent_comment_id && { parent_comment_id })
    };

    let commentRef;

    if (parent_comment_id) {
      // สร้าง collection ref ของ replyComment ที่อยู่ภายใต้ comment หลัก
      const replyCommentCollectionRef = collection(
        db,
        path,
        'comment',
        parent_comment_id,
        'replyComment'
      );
      // doc ref สำหรับ reply comment
      commentRef = doc(replyCommentCollectionRef, commentId);
    } else {
      // comment หลัก
      const commentCollectionRef: CollectionReference<DocumentData> = collection(db, path, 'comment');
      commentRef = doc(commentCollectionRef, commentId);
    }

    await setDoc(commentRef, commentData);

    return NextResponse.json({ status: 'success', data: commentData });
  } catch (error) {
    console.error('Error saving comment:', error);
    return NextResponse.json({ status: 'error', message: 'Failed to save comment.' }, { status: 500 });
  }
}
