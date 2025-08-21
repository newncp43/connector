'use client'
import { Timestamp } from 'firebase/firestore'; 
import { useEffect, useRef, useState } from 'react'
import { Heart, Bookmark } from 'lucide-react'
import { usePost } from '../hooks/usePost';
import { useSearchParams } from 'next/navigation'
import { TikTokComment } from '../types/tiktok';

const getInitial = (name: string) => name.charAt(0).toUpperCase()

const NEXT_PUBLIC_BASEURL_API = process.env.NEXT_PUBLIC_BASEURL_API

const getColorByName = (name: string) => {
  const colors = [
    'bg-red-500', 'bg-green-500', 'bg-blue-500',
    'bg-yellow-500', 'bg-purple-500', 'bg-pink-500',
    'bg-indigo-500', 'bg-teal-500', 'bg-orange-500'
  ]
  const hash = name.split('').reduce((acc, char) => acc + char.charCodeAt(0), 0)
  return colors[hash % colors.length]
}

export default function Post() {
  const searchParams = useSearchParams()
  const tiktokPostId = searchParams.get('tiktokPostId') || '';
  const targetCommentId = searchParams.get('commentId') || '';
  const orgId = searchParams.get('orgId') || '';
  const pageId = searchParams.get('pageId');
  const notiCommentId = searchParams.get('notiCommentId');
  const { comments: fetchedComments, video } = usePost(tiktokPostId, targetCommentId)

  const [expandedComments, setExpandedComments] = useState<Record<string, boolean>>({})
  const [comments, setComments] = useState<TikTokComment[]>([])
  const [replyTo, setReplyTo] = useState<string | null>(null)
  const [replyText, setReplyText] = useState('')
  const [newComment, setNewComment] = useState('')
  const commentsEndRef = useRef<HTMLDivElement | null>(null)

  useEffect(() => {
    if (fetchedComments) {
      const sorted = [...fetchedComments].sort(
        (a, b) => Number(b.create_time) - Number(a.create_time)
      )
      setComments(sorted)

      //ตรวจสอบ id ซ้ำ
      const ids = sorted.map(c => c.id)
      const duplicates = ids.filter((id, idx) => ids.indexOf(id) !== idx)
      if (duplicates.length > 0) {
        console.warn('Duplicate comment IDs detected:', duplicates)
      }
    }
  }, [fetchedComments])

  useEffect(() => {
    if (!video?.id || !video?.url) return

    const script = document.createElement('script')
    script.src = 'https://www.tiktok.com/embed.js'
    script.async = true
    document.body.appendChild(script)

    return () => {
      document.body.removeChild(script)
    }
  }, [video])

  useEffect(() => {
    commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
  }, [comments])

  const toggleReply = (commentId: string) => {
    setReplyTo(prev => (prev === commentId ? null : commentId))
    setReplyText('')
  }

  const toggleReplies = (commentId: string) => {
    setExpandedComments(prev => ({
      ...prev,
      [commentId]: !prev[commentId],
    }))
  }

  const handleReplySubmit = async (parentId: string) => {
    if (!replyText.trim()) return

    const payload = {
      channelId: pageId,
      postId: video?.id ?? '',
      commentId: parentId,
      message: replyText.trim(),
      agentName: video?.from.name ?? '',
      agentId: video?.from.id ?? ''
    }

    try {
      const res = await fetch(
        `${NEXT_PUBLIC_BASEURL_API}/connectx/api/tiktokaccountconnector/${orgId}/comment`,
        {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            Accept: 'application/json'
          },
          body: JSON.stringify(payload)
        }
      )

      if (!res.ok) throw new Error('Failed to reply comment')

      const newReply: TikTokComment = {
        id: `${parentId}-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`,
        from: {
          id: video?.from.id || '',
          name: video?.from.name || '',
          avatar: '',
        },
        text: replyText.trim(),
        create_time: (Date.now() / 1000).toString(),
        likes: 0,
        replies: [],
        liked: false, // assuming it's not liked by default
        createdDate: Timestamp.fromDate(new Date()), // using a new Date object
        video_id: video?.id || '', // assuming a video ID exists
      }


     const addReply = (list: TikTokComment[], parentId: string, newReply: TikTokComment): TikTokComment[] => {
        return list.map(c => {
          if (c.id === parentId) {
            // Correctly merge the new reply, which is now a valid TikTokComment
            return { ...c, replies: [...(c.replies || []), newReply] };
          } else if (c.replies?.length) {
            // Recursively call addReply on the replies array
            return { ...c, replies: addReply(c.replies as TikTokComment[], parentId, newReply) };
          }
          return c;
        });
      };

      setComments(prev => addReply(prev, parentId, newReply))
      setReplyText('')
      setReplyTo(null)
    } catch (error) {
      console.error('Reply error:', error)
    }
  }

  const formatDate = (timestamp: string) => {
    const date = new Date(Number(timestamp) * 1000)
  
    const now = new Date()
    const diffMs = now.getTime() - date.getTime()
    const diffDays = Math.floor(diffMs / (1000 * 60 * 60 * 24))
  
    // ถ้าน้อยกว่าหรือเท่ากับ 3 วัน → Xd ago
    if (diffDays <= 3) {
      if (diffDays === 0) return 'Today'
      return `${diffDays}d ago`
    }
  
    // ถ้าเกิน 3 วัน → 8/21/2025, 10:53 AM
    return date.toLocaleString('en-US', {
      month: 'numeric',
      day: 'numeric',
      year: 'numeric',
      hour: 'numeric',
      minute: '2-digit',
      hour12: true,
    })
  }

  const handleNewCommentSubmit = async () => {
    if (!newComment.trim()) return

    const tempId = `temp-${Date.now()}-${Math.random().toString(36).substr(2, 5)}`
    const tempComment: TikTokComment = {
        id: tempId,
        from: {
          id: video?.from.id || '',
          name: video?.from.name || '',
          avatar: '',
        },
        text: newComment.trim(),
        create_time: (Date.now() / 1000).toString(),
        likes: 0,
        replies: [],

        // Add the missing properties here:
        liked: false, // assuming it's not liked by default
        createdDate: Timestamp.fromDate(new Date()), // using a new Date object
        video_id: video?.id || '', // assuming a video ID exists
      };

    setComments(prev => [tempComment, ...prev])
    setNewComment('')

    setTimeout(() => {
      commentsEndRef.current?.scrollIntoView({ behavior: 'smooth' })
    }, 50)

    const payload = {
      channelId: pageId,
      postId: video?.id || '',
      message: newComment.trim(),
      agentName: video?.from.name ?? '',
      agentId: video?.from.id ?? ''
    }

    try {
      const res = await fetch(`${NEXT_PUBLIC_BASEURL_API}/connectx/api/tiktokaccountconnector/${orgId}/comment`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Accept: 'application/json'
        },
        body: JSON.stringify(payload)
      })

      const result = await res.json()
      const realId = result.id

      if (!realId) {
        console.warn('Response missing id:', result)
      }

      // ถ้า API ส่งคืน id ให้ใช้งานใน comments
      setComments(prev =>
        prev.map(c => (c.id === tempId ? { ...c, id: realId } : c))
      )
    } catch (error) {
      console.error('Failed to post comment', error)
    }
  }


  const renderComments = (items: TikTokComment[], level = 0) => {
    const seenKeys = new Set<string>()
    return items.map(comment => {
      // console.log('comment', comment)
      if (!comment.id) {
        console.warn('Comment with missing id:', comment)
      } else if (seenKeys.has(comment.id)) {
        console.warn('Duplicate key detected:', comment.id, comment)
      } else {
        seenKeys.add(comment.id)
      }
      const isExpanded = expandedComments[comment.id] ?? false
      const hasReplies = comment.replies && comment.replies.length > 0

      return (
        // <div key={comment.id} className={`${level > 0 ? 'mt-2 ml-6' : 'mb-4'}`}>
        //<div key={comment.id || `${level}-${Math.random().toString(36).substr(2, 9)}`}>
          <div
              key={comment.id || `${level}-${Math.random().toString(36).substr(2, 9)}`}
              className={`${comment.id === notiCommentId ? 'bg-yellow-600 rounded-lg p-2' : ''}`}
            >
          <div className="flex items-start space-x-4">
            <div
              className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getColorByName(comment.from.name)}`}
            >
              {getInitial(comment.from.name)}
            </div>

            <div className="flex-1">
              <p className="font-semibold">{comment.from.name}</p>

              <div className="flex justify-between items-end gap-2">
                <p className="whitespace-pre-wrap">{comment.text}</p>
                {/* <Heart className="text-white w-4 h-4 flex-shrink-0" /> */}
              </div>

              <div className="flex justify-between text-xs mt-1">
                <div className="flex space-x-4">
                  <span>{formatDate(comment.create_time)}</span>
                  <button
                    onClick={() => toggleReply(comment.id)}
                    className="hover:underline"
                  >
                    Reply
                  </button>
                </div>
                {/* <span>{comment.likes}</span> */}
              </div>

              {replyTo === comment.id && (
                <div className="mt-2 flex items-center space-x-2">
                  <input
                    type="text"
                    value={replyText}
                    onChange={e => setReplyText(e.target.value)}
                    className="flex-1 bg-gray-800 border border-gray-600 rounded px-2 py-1 text-white"
                    placeholder="Add a reply..."
                  />
                  <button
                    onClick={() => handleReplySubmit(comment.id)}
                    className="text-sm text-gray-400 hover:text-white"
                  >
                    Send
                  </button>
                </div>
              )}
              {hasReplies && (
                <div className="mt-2">
                  {renderComments(comment.replies, level + 1)}
                </div>
              )}

              {/* {hasReplies && !isExpanded && (
                <button
                  onClick={() => toggleReplies(comment.id)}
                  className="text-sm text-blue-400 mt-2 hover:underline"
                >
                  View {comment.replies.length} {comment.replies.length === 1 ? 'reply' : 'replies'}
                </button>
              )}

              {hasReplies && isExpanded && (
                <>
                  <div className="mt-2">
                    {renderComments(comment.replies, level + 1)}
                  </div>
                  <button
                    onClick={() => toggleReplies(comment.id)}
                    className="text-sm text-gray-400 mt-2 hover:underline"
                  >
                    Hide replies
                  </button>
                </>
              )} */}
            </div>
          </div>
        </div>
      )
    })
  }

  return (
    <div className="min-h-screen bg-black text-white grid grid-cols-1 md:grid-cols-2">
      <div className="flex items-center justify-center ">
        {video ? (
          <blockquote
            className="tiktok-embed"
            cite={video.embed_url}
            data-video-id={video.id}
          >
            <section>Loading TikTok...</section>
          </blockquote>
        ) : (
          <div className="w-64 h-96 bg-gray-700 flex items-center justify-center text-gray-400">
            Loading video...
          </div>
        )}
      </div>

      <div className="p-6 flex flex-col justify-between">
        <div>
          {video?.from && (
            <div className="mb-4 text-sm text-white space-y-2">
              <div className="flex justify-between items-center">
                <div className="flex items-center space-x-2">
                  <div
                    className={`w-10 h-10 rounded-full flex items-center justify-center text-white font-bold ${getColorByName(video.from.name)}`}
                  >
                    {getInitial(video.from.name)}
                  </div>
                  <span className="font-semibold">{video.from.name}</span>
                </div>
                <span className="text-gray-400">{formatDate(video.create_time)}</span>
              </div>
              <div>{video.caption}</div>
              <div className="flex items-center space-x-4 text-gray-400 text-xs">
                <div className="flex items-center space-x-1">
                  <Heart className="text-white w-4 h-4" />
                  <span>{video.likes}</span>
                </div>
                <div className="flex items-center space-x-1">
                  <Bookmark className="text-white w-4 h-4" />
                  <span>{video.reach}</span>
                </div>
              </div>
            </div>
          )}

          <h1 className="text-2xl font-bold mb-4">Comments</h1>
          <div className="space-y-4 max-h-[600px] overflow-y-auto pr-2">
            {renderComments(comments)}
            <div ref={commentsEndRef} />
          </div>
        </div>

        <div className="mt-6 border-t border-gray-700 pt-4">
          <div className="flex items-center space-x-2">
            <input
              type="text"
              value={newComment}
              onChange={e => setNewComment(e.target.value)}
              placeholder="Add a comment..."
              className="flex-1 bg-gray-800 border border-gray-600 rounded px-3 py-2 text-white"
            />
            <button
              onClick={handleNewCommentSubmit}
              className="bg-gray-600 text-white px-4 py-2 rounded hover:bg-gray-700 text-sm"
            >
              Send
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}
