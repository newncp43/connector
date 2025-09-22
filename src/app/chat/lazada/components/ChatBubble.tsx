"use client";
import React, { useState, useRef, useEffect } from 'react';
// import { useChatMessages } from '@/app/chat/tiktok/hooks/useChatMessages'
import Image from "next/image";
import { useSearchParams } from 'next/navigation';
// import { ArrowDownCircleIcon, XIcon } from 'lucide-react';
import ImagePreviewModal from '@/app/chat/lazada/components/ImagePreviewModal';
import { useChatContext } from '@/app/chat/lazada/context/ChatContext'; 
import { RotateCcwIcon } from 'lucide-react';
import TextMessage from '@/app/chat/lazada/components/TextMessage';
import { ChatProps } from '@/app/chat/lazada/types/chat'; // Import ChatProps type
import { useEndChatMessage } from '@/app/chat/lazada/hooks/useEndChatMessage';
// import { getChatList } from '@/app/chat/tiktok/services/firestore'

const DEFAULT_CHAT_ID = 'customer_chat_1';

const ChatBubble = () => {
  const searchParams = useSearchParams(); // ดึง Query Parameters จาก URL
  const chatIdFromUrl = searchParams.get('lazadaId'); // ดึงค่าของ parameter 'id' จาก URL (เช่น /chat?id=customer123)
  const orgIdFromUrl = searchParams.get('orgId');
  const pageIdFromUrl = searchParams.get('pageId');
  const uiFromUrl = searchParams.get('ui');
  const userIdFromUrl = searchParams.get('userId');
  const userNameFromUrl = searchParams.get('userName');
  const disableChatFromUrl = searchParams.get('disableChat');
  const chatContainerRef = useRef<HTMLDivElement>(null);
  // const messagesEndRef = useRef<HTMLDivElement>(null);
  const previousScrollHeight = useRef(0);
  const isUserScrollingUp = useRef<boolean>(false);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  const [showScrollButton, setShowScrollButton] = useState<boolean>(false);

    const { endChat, isLoading, error: errorEndchat } = useEndChatMessage();

  const chatProps = {
    chatId: chatIdFromUrl,
    orgId: orgIdFromUrl,
    pageId: pageIdFromUrl,
    ui: uiFromUrl,
    userId: userIdFromUrl,
    userName: userNameFromUrl,
    disableChat: disableChatFromUrl === "true"
  } as ChatProps;

  const { messages, loading, hasMore, loadMore, error, userData } = useChatContext();

  // const chatList = getChatList();
  // messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  let lastDateString = "";

  // console.log('chatList', chatList)
  console.log('ChatBubble', messages)
  // console.log('ChatBubble userData ', userData)
  const handleScroll = () => {
    if (chatContainerRef.current) {
      const atBottom = chatContainerRef.current.scrollHeight - chatContainerRef.current.scrollTop <= chatContainerRef.current.clientHeight + 1;
      setShowScrollButton(!atBottom);
      // console.log('handleScroll showScrollButton', showScrollButton)
      // console.log('handleScroll chatContainerRef.current.scrollHeight', chatContainerRef.current.scrollHeight)
      // console.log('handleScroll chatContainerRef.current.scrollTop', chatContainerRef.current.scrollTop)
      // console.log('handleScroll chatContainerRef.current.clientHeight + 1', chatContainerRef.current.clientHeight + 1)
      const { scrollTop, scrollHeight, clientHeight } = chatContainerRef.current;
      // console.log('handleScroll', scrollTop, scrollHeight, clientHeight)
      // ตรวจสอบว่าผู้ใช้กำลัง scroll ขึ้นไปด้านบนหรือไม่
      isUserScrollingUp.current = (scrollTop < scrollHeight - clientHeight - 20); // ให้มี margin เล็กน้อย

      // ถ้าเลื่อนขึ้นไปจนสุด
      if (scrollTop === 0 && hasMore && !loading) {
        // console.log('chatContainerRef.current.scrollHeight', chatContainerRef.current.scrollHeight)
        previousScrollHeight.current = chatContainerRef.current.scrollHeight;
        loadMore();
      }
    }
  };

  // ฟังก์ชันสำหรับเปิด Modal และกำหนด URL รูปภาพ
  const openImagePreview = (url: string) => {
    setCurrentImageUrl(url);
    setShowPreview(true);
  };
  
  // ฟังก์ชันสำหรับปิด Modal
  const closeImagePreview = () => {
    setCurrentImageUrl('');
    setShowPreview(false);
  };


  // useEffect สำหรับจัดการ Scroll (รวมทุกเงื่อนไข)
  useEffect(() => {
    if (chatContainerRef.current) {
      
      
      const container = chatContainerRef.current;
      
      console.log('chatContainerRef', chatContainerRef.current ? chatContainerRef.current.scrollHeight : null)
      // ตรวจสอบว่าเป็นการโหลดข้อมูลครั้งแรกหรือไม่
      // โดยการเช็คว่า previousScrollHeight.current ยังเป็น 0 อยู่
      const isInitialLoad = previousScrollHeight.current === 0;

      // ถ้าเป็นการโหลดครั้งแรกและมีข้อความแล้ว
      if (isInitialLoad && messages.length > 0) {
        // เลื่อนไปข้อความล่าสุดทันที
        
        // chatContainerRef.current.scrollTop = chatContainerRef.current.scrollHeight;
        container.scrollTo({ top: container.scrollHeight, behavior: 'auto' });
      }
      
      // ถ้าเป็นการโหลดข้อมูลเพิ่ม
      if (!isInitialLoad && messages.length > 0) {
        // คำนวณและคืนค่าตำแหน่งการ Scroll
        const newScrollHeight = chatContainerRef.current.scrollHeight;
        console.log('newScrollHeight', newScrollHeight)
        console.log('previousScrollHeight.current', previousScrollHeight.current)
        chatContainerRef.current.scrollTop = newScrollHeight - previousScrollHeight.current;
      }
      
      // รีเซ็ตค่าเพื่อเตรียมพร้อมสำหรับการโหลดครั้งต่อไป
      previousScrollHeight.current = 0;
      if (!isUserScrollingUp.current) {
        setTimeout(() => {
          if (container) {
            container.scrollTo({
              top: container.scrollHeight,
              behavior: 'smooth',
            });
          }
        }, 50);
      }
    }
  }, [messages]);

  const formatTimeToAmPm = (date: Date) => {
    if (!(date instanceof Date)) {
        console.error("Input is not a valid Date object.");
        return '';
    }

    // จัดรูปแบบเวลาในรูปแบบ 12 ชั่วโมง โดยใช้ locale 'th-TH'
    const formattedTime = date.toLocaleTimeString('th-TH', {
        hour: '2-digit',
        minute: '2-digit',
        hour12: true
    });

    // แทนที่คำที่ใช้ใน locale 'th-TH' ด้วย 'AM' หรือ 'PM'
    const finalTime = formattedTime
        .replace('หลังเที่ยง', 'PM')
        .replace('ก่อนเที่ยง', 'AM')
        .replace('เช้า', 'AM');

    return finalTime;
  }

  const handleEndChat = async () => {
    
      await endChat(chatProps);
      // Implement your end chat logic here
      console.log('Ending chat...');
    };
  // useEffect(() => {
  //   scrollToBottom();
  // }, [messages]);

  return (
    <>
      <div className="flex items-center justify-between p-2 bg-[#000083]">
        <h1 className=" text-[white] text-base font-semibold">{userData?.Name || userData?.lazadaId}</h1>
        <button className="p-1 bg-[#FF2B56] text-white text-sm rounded-md cursor-pointer" onClick={handleEndChat} disabled={isLoading}>
            End chat
        </button>
      </div>
      <div className="relative p-4 w-full flex-1 flex-col overflow-y-auto bg-[#F9F9F9]" 
          ref={chatContainerRef}
          onScroll={handleScroll}
        >
          <div className="messages p-3 flex flex-col gap-5">
            {loading && (
              <div className="flex justify-center my-3">
                <div className="flex items-center gap-2 text-gray-500">
                  <svg aria-hidden="true" className="w-8 h-8 text-gray-200 animate-spin fill-[#000083]" viewBox="0 0 100 101" fill="none" xmlns="http://www.w3.org/2000/svg">
                        <path d="M100 50.5908C100 78.2051 77.6142 100.591 50 100.591C22.3858 100.591 0 78.2051 0 50.5908C0 22.9766 22.3858 0.59082 50 0.59082C77.6142 0.59082 100 22.9766 100 50.5908ZM9.08144 50.5908C9.08144 73.1895 27.4013 91.5094 50 91.5094C72.5987 91.5094 90.9186 73.1895 90.9186 50.5908C90.9186 27.9921 72.5987 9.67226 50 9.67226C27.4013 9.67226 9.08144 27.9921 9.08144 50.5908Z" fill="currentColor"/>
                        <path d="M93.9676 39.0409C96.393 38.4038 97.8624 35.9116 97.0079 33.5539C95.2932 28.8227 92.871 24.3692 89.8167 20.348C85.8452 15.1192 80.8826 10.7238 75.2124 7.41289C69.5422 4.10194 63.2754 1.94025 56.7698 1.05124C51.7666 0.367541 46.6976 0.446843 41.7345 1.27873C39.2613 1.69328 37.813 4.19778 38.4501 6.62326C39.0873 9.04874 41.5694 10.4717 44.0505 10.1071C47.8511 9.54855 51.7191 9.52689 55.5402 10.0491C60.8642 10.7766 65.9928 12.5457 70.6331 15.2552C75.2735 17.9648 79.3347 21.5619 82.5849 25.841C84.9175 28.9121 86.7997 32.2913 88.1811 35.8758C89.083 38.2158 91.5421 39.6781 93.9676 39.0409Z" fill="currentFill"/>
                  </svg>
                </div>
              </div>
            )}
            {
              messages && messages.map((message, index) => {
                  const messageDate = new Date(message.timestamp);
                  const today = new Date();
                  const isToday =
                    messageDate.getDate() === today.getDate() &&
                    messageDate.getMonth() === today.getMonth() &&
                    messageDate.getFullYear() === today.getFullYear();
                  const currentDateString = isToday ? "Today" :
                    messageDate.toLocaleDateString("en-US", {
                      weekday: "short",
                      month: "short",
                      day: "numeric"
                    });

                  const showDateSeparator = currentDateString !== lastDateString;
                  if (showDateSeparator) {
                    lastDateString = currentDateString;
                  }
                return (
                  <React.Fragment key={index}>
                    {showDateSeparator && (message.type === "text" || message.type === "item" || message.type === "image" || message.type === "order") &&(
                      <div className="flex justify-center my-3">
                        <span className="text-xs text-gray-500 bg-gray-100 px-4 py-1 rounded-full">
                          {currentDateString}
                        </span>
                      </div>
                    )}
                    {message.sender === "user" ? (
                      message.type === "text" && message.text !== "" ? (
                        <div key={index} className="flex gap-4">
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              alt="User avatar"
                              layout="fill" // ทำให้รูปภาพขยายเต็ม parent container
                              objectFit="cover" // ครอบคลุมพื้นที่และตัดส่วนที่เกินออก
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[80%] bg-[#EAECEC] p-3 text-gray-800 rounded-b-3xl rounded-tl-sm rounded-tr-3xl break-words">
                              {/* <p className="text-black text-base leading-snug">{message.text}</p> */}
                              <TextMessage text={message.text} sender={message.sender}/>
                            </div>
                            {/* เวลา */}
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                          </div>
                        </div>
                      ) :  message.type === "item" && Object.keys(message.product).length > 0 ? (
                        <div key={index} className="flex gap-4">
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              alt="User avatar"
                              layout="fill" // ทำให้รูปภาพขยายเต็ม parent container
                              objectFit="cover" // ครอบคลุมพื้นที่และตัดส่วนที่เกินออก
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[100%] bg-[#FFFFFF] p-4 text-gray-800 rounded-xl">
                            {/* <p className="text-black text-[20px] leading-snug mb-2">สินค้า</p> */}
                            <div className="flex rounded-xl">
                                <div className="relative image w-[150px] h-[150px] rounded-xl overflow-hidden">
                                    <Image
                                      className=""
                                      src={message?.product.iconUrl ?? "/product.png"}
                                      fill
                                      style={{ objectFit: 'cover' }}
                                      alt="User avatar"
                                    />
                                </div>
                                
                                <div className="detail w-[70%] p-4 flex flex-col justify-start gap-1">
                                    <h1 className="text-base">{message.product.title}</h1>
                                    {/* <p className="text-xs">จำหน่ายไปแล้ว 0 ชิ้น</p> */}
                                    {/* <h1 className="text-lg">฿ {message.product.price ? message.product.price : 0} <span className="text-xs line-through">฿{message.product.price  ? message.product.price  : 0}</span></h1> */}
                                    <h1 className="text-lg text-[#F46F6E]">{message.product.price ? message.product.price : 0}</h1>
                                </div>
                                
                            </div>
                            <hr className="my-2"/>
                            <div className="flex gap-2 items-center">
                              <div className="bg-[#000083] rounded-full w-5 h-5 flex items-center justify-center cursor-pointer">
                                <RotateCcwIcon className="w-3 h-3 text-white"/>
                              </div>
                              คืนสินค้าได้ภายใน 7 วัน
                            </div>
                            {
                              message.product.actionUrl !== "" && (
                                <a className="bg-[#000083] text-white rounded-lg w-full flex items-center justify-center p-2 mt-3 cursor-pointer" target="_blank" href={message.product.actionUrl}>
                                  ดูรายละเอียด
                                </a>
                              )
                            }
                            
                          </div>
                            {/* เวลา */}
                          <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                        </div>
                        </div>

                      ) : message.type === "order" && Object.keys(message.order).length > 0 ? (
                        <div key={index} className="flex gap-4">
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              alt="User avatar"
                              layout="fill" // ทำให้รูปภาพขยายเต็ม parent container
                              objectFit="cover" // ครอบคลุมพื้นที่และตัดส่วนที่เกินออก
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[100%] bg-[#FFFFFF] p-4 text-gray-800 rounded-xl">
                            <p className="text-black text-[20px] leading-snug mb-2">ข้อมูลการสั่งซื้อ</p>
                            <hr className="my-2"/>
              
                            <div className="flex rounded-xl">
                                <div className="relative image w-[150px] h-[150px] rounded-xl overflow-hidden">
                                    <Image
                                      className=""
                                      src={message?.order.iconUrl ?? "/product.png"}
                                      fill
                                      style={{ objectFit: 'cover' }}
                                      alt="User avatar"
                                    />
                                </div>
                                
                                <div className="detail w-[70%] px-4 flex flex-col justify-start gap-1">
                                    <h1 className="text-base">{message.order.content}</h1>
                                    {
                                      message.order.itemsCount && Number(message.order.itemsCount) > 1 && (
                                        <h1 className="text-sm text-[#7C8183]">{message.order.itemsCount} รายการทั้งหมด</h1>
                                      )
                                    }
                                    
                                    {/* <p className="text-xs">{message.order.amount} รายการ ∙ ฿{message.order.price}</p> */}
                                </div>
                                
                            </div>
                            <hr className="my-2"/>
                            <div className="flex justify-between mt-3">
                                <h1 className="text-base text-[#525E62]">หมายเลขคำสั่งซื้อ :</h1>
                                <h1 className="text-base text-[#525E62]">{message.order.orderId}</h1>
                            </div>
                            {/* <div className="flex justify-between mt-2">
                                <h1 className="text-base text-[#525E62]">สถานะ</h1>
                                <h1 className="text-base">{message.order.status}</h1>
                            </div> */}
                            
                            {
                              message.order.actionUrl !== "" || message.order.actionUrl && (
                                <a className="bg-[#000083] text-white rounded-lg w-full flex items-center justify-center p-2 mt-3 cursor-pointer" href={message.order.actionUrl} target="_blank">
                                  ดูรายละเอียด
                              </a>
                              )
                            }
                            
                          </div>
                            {/* เวลา */}
                          <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                        </div>
                        </div>
                      ) : message.type === "image" && message.img_url !== "" ? (
                        <div key={index} className="flex gap-4">
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              alt="User avatar"
                              layout="fill" // ทำให้รูปภาพขยายเต็ม parent container
                              objectFit="cover" // ครอบคลุมพื้นที่และตัดส่วนที่เกินออก
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[100%] bg-[#FFFFFF] text-gray-800 rounded-xl" onClick={() => openImagePreview(message.img_url)}>
                            <Image
                                className="object-cover rounded-xl"
                                src={message?.img_url ?? "/product.png"}
                                width={150}
                                height={150}
                                alt="User avatar"
                              />
                            </div>
                            {/* เวลา */}
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                          </div>
                        </div>
                      ) : message.type === "endChat" ? (
                        <div className="flex justify-center my-3">
                          <span className="text-xs text-gray-500 bg-gray-100 px-4 py-1 rounded-full">
                            {message.salesforce.name} ปิดการสนทนา {formatTimeToAmPm(message.timestamp)}
                          </span>
                        </div>
                      ) : message.type === "emoji" && message.content?.imgUrl ? (
                        <div key={index} className="flex gap-4">
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              alt="User avatar"
                              layout="fill" // ทำให้รูปภาพขยายเต็ม parent container
                              objectFit="cover" // ครอบคลุมพื้นที่และตัดส่วนที่เกินออก
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[100%] text-gray-800 rounded-xl" onClick={() => openImagePreview(message.content.imgUrl)}>
                              <Image
                                className="object-cover rounded-xl"
                                src={message?.content?.imgUrl ?? "/product.png"}
                                width={150}
                                height={150}
                                alt="User avatar"
                              />
                            </div>
                            {/* เวลา */}
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                          </div>
                        </div>
                      ) : message.type === "video" && message.url ? (
                        <div key={index} className="flex gap-4">
                          {/* <UserProfileImage
                            name={userData?.Name || "Unknown"}
                            imageUrl={userData?.profileImage || "/no-profile.png"}
                            size={50}
                          /> */}
                          <div className="w-[50px] h-[50px] shrink-0 relative">
                            <Image
                              className="rounded-full"
                              src={userData?.profileImage || "/no-profile.png"}
                              width={50}
                              height={50}
                              alt="User avatar"
                            />
                          </div>
                          <div className="flex items-end justify-start gap-3 max-w-[90%]">
                            {/* กล่องข้อความ */}
                            <div className="max-w-[100%] text-gray-800 rounded-xl">
                              <video width="230" height="100" controls preload="none" poster={message.content.imgUrl} className="rounded-xl">
                                <source src={message.url} type="video/mp4" />
                              </video>
                            </div>
                            {/* เวลา */}
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                          </div>
                        </div>
                      ) : null
                    ) : (
                      message.type === "text" && message.text !== "" ? (
                        <div key={index} className="flex items-end justify-end gap-3 ml-auto max-w-full">
                          {/* เวลา */}
                          <div className="flex flex-col items-end">
                            <p className="text-xs text-[#2D3335] whitespace-nowrap">{message.agent?.salesforce?.name}</p>
                            {
                              message.isSending ? (
                                <p className="text-xs text-gray-500 whitespace-nowrap">กำลังส่ง.....</p>
                              ) : (
                                <><p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                                <p className="text-xs text-gray-500 whitespace-nowrap">Read</p></>
                              )
                            }

                          </div>
                          {/* กล่องข้อความ */}
                          <div className="max-w-[80%] bg-[#000083] p-3 text-gray-800 rounded-b-3xl rounded-tr-sm rounded-tl-3xl break-words">
                            {/* <p className="text-white text-base leading-snug">{message.text}</p> */}
                            <TextMessage text={message.text} sender={message.sender}/>
                          </div>
                        </div>
                      ) : message.type === "item" && Object.keys(message.product).length > 0 ? (
                        <div key={index} className="flex items-end justify-end gap-3 ml-auto max-w-full">
                          {/* เวลา */}
                          <div className="flex flex-col items-end">
                            <p className="text-xs text-[#2D3335] whitespace-nowrap">{message.agent?.salesforce?.name}</p>
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                            <p className="text-xs text-gray-500 whitespace-nowrap">Read</p>
                          </div>
                          {/* กล่องข้อความ */}
                          <div className="max-w-[100%] bg-[#FFFFFF] p-4 text-gray-800 rounded-xl">
                            {/* <p className="text-black text-[20px] leading-snug mb-2">สินค้า</p> */}
                            <div className="flex rounded-xl">
                                <div className=" relative image w-[150px] h-[150px] rounded-xl overflow-hidden">
                                    <Image
                                      className=""
                                      src={message?.product.image ?? "/product.png"}
                                      fill
                                      style={{ objectFit: 'cover' }}
                                      alt="User avatar"
                                    />
                                </div>
                                
                                <div className="detail w-[70%] p-4 flex flex-col justify-center gap-1">
                                    <h1 className="text-base">{message.product.name}</h1>
                                    <p className="text-xs">จำหน่ายไปแล้ว 0 ชิ้น</p>
                                    <h1 className="text-lg">฿ {message.product.price ? message.product.price : 0 }</h1>
                                    {/* <h1 className="text-lg">฿ {message.product.price ? message.product.price : 0 } <span className="text-xs line-through">฿{message.product.price ? message.product.price : 0}</span></h1> */}
                                </div>
                            </div>
                            <hr className="my-2"/>
                            <div className="flex gap-2 items-center">
                              <div className="bg-[#000083] rounded-full w-5 h-5 flex items-center justify-center cursor-pointer">
                                <RotateCcwIcon className="w-3 h-3 text-white"/>
                              </div>
                              คืนสินค้าได้ภายใน 7 วัน
                            </div>
                            {
                              message.product.actionUrl !== "" && (
                                <a className="bg-[#000083] text-white rounded-lg w-full flex items-center justify-center p-2 mt-3 cursor-pointer" target="_blank" href={message.product.actionUrl}>
                                  ดูรายละเอียด
                                </a>
                              )
                            }
                          </div>
                        </div>
                      ) : message.type === "order" && Object.keys(message.order).length > 0 ? (
                        <div key={index} className="flex items-end justify-end gap-3 ml-auto max-w-full">
                          {/* เวลา */}
                          <div className="flex flex-col items-end">
                            <p className="text-xs text-[#2D3335] whitespace-nowrap">{message.agent?.salesforce?.name}</p>
                            <p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                            <p className="text-xs text-gray-500 whitespace-nowrap">Read</p>
                          </div>
                          {/* กล่องข้อความ */}
                          <div className="max-w-[100%] bg-[#FFFFFF] p-4 text-gray-800 rounded-xl">
                            <p className="text-black text-[20px] leading-snug mb-2">ข้อมูลการสั่งซื้อ</p>
                            <hr className="my-2"/>
                            <div className="flex gap-2 mb-2">
                              <h1 className="text-base text-[#525E62]">Status:</h1>
                              <span className="text-base text-[#000000]"> {message.order?.status}</span>
                            </div>
                            
                            <div className="flex rounded-xl">
                                <div className=" relative image w-[150px] h-[150px] rounded-xl overflow-hidden">
                                     <Image
                                      className=""
                                      src={message?.order.iconUrl ?? "/product.png"}
                                      fill
                                      style={{ objectFit: 'cover' }}
                                      alt="User avatar"
                                    />
                                </div>
                                
                                <div className="detail w-[70%] px-4 flex flex-col justify-start gap-1">
                                    <h1 className="text-base">{message.order?.productName}</h1>
                                    {
                                      message.order.itemsCount && Number(message.order.itemsCount) > 1 && (
                                        <h1 className="text-sm text-[#7C8183]">{message.order.itemsCount} รายการทั้งหมด</h1>
                                      )
                                    }
                                    {/* <p className="text-xs">{message.order.amount} รายการ ∙ ฿{message.order.price}</p> */}
                                </div>
                            </div>
                            <div className="flex justify-between mt-3">
                                <h1 className="text-base text-[#525E62]">ราคารวม</h1>
                                <h1 className="text-base text-[#FF9838]">{message.order.totalPrice}</h1>
                            </div>
                            <hr className="my-2"/>
                            <div className="flex justify-between mt-3 gap-4">
                                <h1 className="text-base text-[#7C8183]">หมายเลขคำสั่งซื้อ:</h1>
                                <h1 className="text-base text-[#7C8183]">{message.order.orderId}</h1>
                            </div>
                            <div className="flex justify-between mt-2">
                                <h1 className="text-base text-[#7C8183]">วันที่สั่งซื้อ:</h1>
                                <h1 className="text-base text-[#7C8183]">{message.order.content}</h1>
                            </div>
                            {
                              message.order.actionUrl !== "" || message.order.actionUrl && (
                                <a className="bg-[#000083] text-white rounded-lg w-full flex items-center justify-center p-2 mt-3 cursor-pointer" href={message.order.actionUrl} target="_blank">
                                  ดูรายละเอียด
                              </a>
                              )
                            }
                          </div>
                        </div>
                      ) : message.type === "image" && message.img_url !== "" ?  (
                        <div key={index} className="flex items-end justify-end gap-3 ml-auto max-w-full">
                          {/* เวลา */}
                          <div className="flex flex-col items-end">
                            <p className="text-xs text-[#2D3335] whitespace-nowrap">{message.agent?.salesforce?.name}</p>
                            {
                              message.isSending ? (
                                <p className="text-xs text-gray-500 whitespace-nowrap">กำลังส่ง.....</p>
                              ) : (
                                <><p className="text-xs text-gray-500 whitespace-nowrap">{formatTimeToAmPm(message.timestamp)}</p>
                                <p className="text-xs text-gray-500 whitespace-nowrap">Read</p></>
                              )
                            }
                            
                          </div>
                          {/* กล่องข้อความ */}
                          <div className="max-w-[100%] bg-[#FFFFFF] text-gray-800 rounded-xl" onClick={() => openImagePreview(message.img_url)}>
                            <Image
                              className="rounded-xl object-cover"
                              src={message?.img_url ?? "/product.png"}
                              width={150}
                              height={150}
                              alt="User avatar"
                            />
                          </div>
                        </div>
                      ) : null
                      
                    )}
                  </React.Fragment>
                );
              })
            }
            
            
            {/* <div ref={messagesEndRef} /> */}
            
          </div>
          {/* {showScrollButton && !showPreview &&(
            <div className="fixed bottom-50 right-4 z-80">
              <button
                onClick={scrollToBottom}
                className="p-2 rounded-full bg-white shadow-md hover:bg-gray-100 transition-colors cursor-pointer"
              >
                <ArrowDownCircleIcon className="w-8 h-8 text-blue-500" />
              </button>
            </div>
          )} */}
      </div>
      <ImagePreviewModal 
        isOpen={showPreview} 
        imageUrl={currentImageUrl} 
        onClose={closeImagePreview} 
      />
    </>
    
    
  )
}

export default ChatBubble