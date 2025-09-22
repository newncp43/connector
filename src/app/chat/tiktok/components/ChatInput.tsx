"use client";

// Import Hooks และ Library ที่จำเป็น
import React, { useState, useRef, ChangeEvent, MouseEvent, useEffect } from 'react';
import { Paperclip, Send } from 'lucide-react';
import Image from 'next/image';

import LayoutGridTemplateButton from './LayoutGridTemplateButton';
import LayoutGridTemplate from './LayoutGridTemplate';

import { EllipsisHorizontalIcon, TrashIcon } from '@heroicons/react/24/solid'; // Icon 3 จุดแนวนอน
import ImagePreviewUploaderModal from '@/app/chat/tiktok/components/ImagePreviewUploaderModal'; // Component สำหรับ Modal Preview รูปภาพ
import { useSendMessage } from '@/app/chat/tiktok/hooks/useSendMessage';

import { useSearchParams } from 'next/navigation';
import { SendMessagePayload, TextMessage, ImageMessage } from '@/app/chat/tiktok/types/chat';
// import { useChatMessages } from '@/hooks/useChatMessages';
import { useChatContext } from '@/app/chat/tiktok/context/ChatContext';
import { ChatProps } from '@/app/chat/tiktok/types/chat'; // Import ChatProps type

// กำหนดค่าคงที่สำหรับความสูงของช่องพิมพ์
const MIN_HEIGHT = 100;  // ความสูงขั้นต่ำของช่องพิมพ์ (หน่วยเป็น pixels)
const MAX_HEIGHT = 500; // ความสูงสูงสุดของช่องพิมพ์ (หน่วยเป็น pixels)

const DEFAULT_CHAT_ID = 'customer_chat_1';

// Component หลักสำหรับ Chat Input
const ChatInput = () => {
  //
  const searchParams = useSearchParams(); // ดึง Query Parameters จาก URL
  const chatIdFromUrl = searchParams.get('tiktokId'); // ดึงค่าของ parameter 'id' จาก URL (เช่น /chat?id=customer123)
  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;
  const orgIdFromUrl = searchParams.get('orgId');
  const pageIdFromUrl = searchParams.get('pageId');
  const uiFromUrl = searchParams.get('ui');
  const userIdFromUrl = searchParams.get('userId');
  const userNameFromUrl = searchParams.get('userName');
  const disableChatFromUrl = searchParams.get('disableChat');

  const chatProps = {
    chatId: currentChatId,
    orgId: orgIdFromUrl,
    pageId: pageIdFromUrl,
    ui: uiFromUrl,
    userId: userIdFromUrl,
    userName: userNameFromUrl,
    disableChat: disableChatFromUrl === "true"
  } as ChatProps;

  console.log('chatProps', chatProps)
  // --- State และ Ref สำหรับจัดการ Component ---
  //
  const { updateOptimisticMessages, removeOptimisticMessage, updateOptimisticMessageId } = useChatContext();

  // 
  const { sendMessage, isLoading, error, sendImageMessage } = useSendMessage();
  

  // useState สำหรับจัดการไฟล์ที่อัปโหลด
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState<boolean>(false);
  const [showBtnSend, setShowBtnSend] = useState<boolean>(false);

  const [currentImageUrl, setCurrentImageUrl] = useState<string>('');
  
  // useState สำหรับเก็บค่าข้อความที่พิมพ์ในช่อง
  const [inputValue, setInputValue] = useState<string>('');

  // useRef สำหรับอ้างอิง DOM element ของ textarea
  // เราใช้ useRef เพื่อเข้าถึง element จริงๆ และเปลี่ยน style ได้โดยตรง
  const textAreaRef = useRef<HTMLTextAreaElement>(null);
  
  // useRef สำหรับอ้างอิง DOM element ของ input type="file"
  const fileInputRef = useRef<HTMLInputElement>(null);



  // --- Logic สำหรับการปรับขนาด (Resizing Logic) ---

  // useState สำหรับสถานะการปรับขนาด
  const [isResizing, setIsResizing] = useState<boolean>(false);

  // ฟังก์ชันนี้จะทำงานเมื่อผู้ใช้กดเมาส์ที่ปุ่มปรับขนาด
  const startResizing = (e: MouseEvent) => {
    e.preventDefault(); // ป้องกันการทำงานเริ่มต้นของ browser เช่น การเลือกข้อความ
    setIsResizing(true); // ตั้งค่าสถานะเป็น "กำลังปรับขนาด"
  };

  // ฟังก์ชันนี้จะทำงานเมื่อผู้ใช้ปล่อยเมาส์
  const stopResizing = () => {
    setIsResizing(false); // ตั้งค่าสถานะเป็น "ไม่ได้ปรับขนาด"
  };

  // ฟังก์ชันนี้จะทำงานเมื่อผู้ใช้ลากเมาส์ขณะที่กำลังปรับขนาด
  const resize = (e: globalThis.MouseEvent) => {
  if (isResizing && textAreaRef.current) {
    const newHeight = window.innerHeight - e.clientY;
    textAreaRef.current.style.height = `${Math.min(MAX_HEIGHT, Math.max(MIN_HEIGHT, newHeight))}px`;
  }
};

  // useEffect Hook สำหรับจัดการ Event Listeners
  // เราใช้ useEffect เพื่อเพิ่มและลบ Event Listeners อย่างถูกวิธี
  useEffect(() => {
    // ถ้า isResizing เป็น true
    if (isResizing) {
      // เพิ่ม Event Listener สำหรับการลากเมาส์ (mousemove) และปล่อยเมาส์ (mouseup)
      window.addEventListener('mousemove', resize);
      window.addEventListener('mouseup', stopResizing);
    }
    
    // Cleanup function: จะทำงานเมื่อ component ถูก unmount หรือ isResizing เปลี่ยนเป็น false
    return () => {
      // ลบ Event Listener ออกเพื่อป้องกัน Memory Leak
      window.removeEventListener('mousemove', resize);
      window.removeEventListener('mouseup', stopResizing);
    };
  }, [isResizing]); // Dependency Array: Hook จะทำงานซ้ำเมื่อ isResizing เปลี่ยนแปลง

  // --- Logic สำหรับการอัปโหลดไฟล์ ---

  // ฟังก์ชันสำหรับปิด Modal Preview และล้างไฟล์ที่อัปโหลด
  const handleFileClose = () => {
    // setUploadedFile(null); // ลบไฟล์ที่อยู่ใน state
    setShowPreview(false); // ซ่อน Modal Preview
    setCurrentImageUrl(''); // ลบ URL ของรูปภาพ
    // ต้อง clear ค่าใน input type="file" ด้วย เพื่อให้เลือกไฟล์เดิมได้อีกครั้ง
    if (fileInputRef.current) {
        fileInputRef.current.value = '';
    }
  };

  // ฟังก์ชันสำหรับจัดการการเลือกไฟล์จาก input
  const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
    const selectedFiles = e.target.files;
    if (selectedFiles) {
      const newFiles = Array.from(selectedFiles);
      setUploadedFiles(prevFiles => [...prevFiles, ...newFiles]); // เพิ่มไฟล์ใหม่เข้าไปใน array เดิม
    }
  };

  // ฟังก์ชันสำหรับคลิก input type="file" ที่ถูกซ่อนไว้
  const handleButtonClick = () => {
    console.log('handleButtonClick')
    fileInputRef.current?.click();
  };

  
  const handleSend = async () => {
    try {
      if (inputValue.trim() === '' && uploadedFiles.length === 0) return;
      const tempId = `temp-${Date.now()}`;
      if (uploadedFiles.length > 0) {
        // --- Logic สำหรับการส่งรูปภาพ ---
        
        // สร้าง Optimistic Message สำหรับรูปภาพทันที
          console.log('file', URL.createObjectURL(uploadedFiles[0]))
          const file = uploadedFiles[0];
          const url = URL.createObjectURL(uploadedFiles[0]);
          const optimisticImageMessage: ImageMessage = {
            id: tempId,
            agent: {
              salesforce: {
                  id: chatProps.userId,
                  name: chatProps.userName
              }
            },
            sender: 'agent',
            type: 'IMAGE',
            img_url: url, // ใช้ Object URL สำหรับ Preview
            timestamp: new Date(),
            title: file.name,
            readStatus: false,
            isSending: true, // สถานะ Optimistic UI
          };
          updateOptimisticMessages(optimisticImageMessage);
          setUploadedFiles([]); 
          const newMessage: SendMessagePayload = {
            type: "IMAGE",
            file: file,
            messages: {
              text: ""
            },
            chatId: currentChatId,
            channelId: chatProps.pageId,
            agent: {
              salesforce: {
                  id: chatProps.userId,
                  name: chatProps.userName
              }
            },
          };
          
          try {
            const sendResponese = await sendImageMessage(newMessage, chatProps);
            if (sendResponese && sendResponese.messages) {
              updateOptimisticMessageId(tempId, sendResponese.dialogId, sendResponese.messages.url)
            }
            
            console.log('sendResponese', sendResponese);
          } catch (e) {
            console.error("Failed to send image:", e);
            removeOptimisticMessage(optimisticImageMessage.id);
          }

        // ล้างไฟล์ที่อัปโหลด
      }
      
      if (inputValue.trim() !== '') {
        // --- Logic สำหรับการส่งข้อความ ---
        const optimisticTextMessage: TextMessage = {
          id: tempId,
          sender: 'agent',
          agent: {
            salesforce: {
                id: chatProps.userId,
                name: chatProps.userName
            }
          },
          text: inputValue.trim(),
          type: 'TEXT',
          timestamp: new Date(),
          readStatus: false,
          isSending: true, // สถานะ Optimistic UI
        };
        console.log('optimisticTextMessage', optimisticTextMessage)
        updateOptimisticMessages(optimisticTextMessage);
        setInputValue('');
        
        const newMessage: SendMessagePayload = {
          type: "TEXT",
          agent: {
              salesforce: {
                  id: chatProps.userId,
                  name: chatProps.userName
              }
          },
          messages: { text: inputValue.trim() },
          chatId: currentChatId,
          channelId: chatProps.pageId
        };

        try {
          await sendMessage(newMessage, chatProps);
        } catch (e) {
          console.error("Failed to send text message:", e);
          removeOptimisticMessage(optimisticTextMessage.id);
        }
      }
    } catch (e) {
      console.log('handleSend error', e);
    }
  };

  // ฟังก์ชันสำหรับอัปเดตค่าข้อความในช่องพิมพ์
  const handleTextareaChange = (e: ChangeEvent<HTMLTextAreaElement>) => {
    setInputValue(e.target.value); // อัปเดต state ด้วยค่าใหม่
  };

  // ฟังก์ชันสำหรับจัดการการกดปุ่มบน keyboard
  const handleKeyDown = (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
    // ถ้ากด Enter และไม่ได้กด Shift พร้อมกัน
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault(); // ป้องกันการขึ้นบรรทัดใหม่
        handleSend(); // เรียกฟังก์ชันส่งข้อความ
    }
  };
 // ฟังก์ชันสำหรับลบไฟล์ออกจาก Preview
  const handleRemoveFile = (fileToRemove: File) => {
    setUploadedFiles(prevFiles => prevFiles.filter(file => file !== fileToRemove));
  };

  useEffect(() => {
  // สร้างฟังก์ชันสำหรับตรวจสอบการ focus
  const checkIfFocused = () => {
    // ตรวจสอบว่า textAreaRef.current มีค่าและกำลังถูก focus อยู่หรือไม่
    if (document.activeElement === textAreaRef.current) {
      console.log('Textarea is currently focused!');
      setShowBtnSend(true);
      setOpenLayoutGridTemplate(false);
      // คุณสามารถเพิ่มโค้ดที่ต้องการทำเมื่อ textarea ถูก focus ที่นี่
    } else {
      console.log('Textarea is not focused.');
      setShowBtnSend(false);
      // หรือโค้ดที่ต้องการทำเมื่อ textarea ไม่ได้ถูก focus
    }
  };

    // เรียกใช้ฟังก์ชันนี้ในเหตุการณ์ที่ต้องการ
    // เช่น เมื่อมีการคลิกที่ใดๆ บนหน้าจอ
    document.addEventListener('click', checkIfFocused);

    // อย่าลืม cleanup event listener เมื่อ component ถูก unmount
    return () => {
      document.removeEventListener('click', checkIfFocused);
    };
  }, []);


  const [openLayoutGridTemplate, setOpenLayoutGridTemplate] = useState<boolean>(false);
  const buttonRef = useRef<HTMLButtonElement>(null);
  const layoutGridRef = useRef<HTMLDivElement>(null);
  const handleToggle = () => {
    setOpenLayoutGridTemplate(!openLayoutGridTemplate);
  };

  const closeLayoutGridTemplate = () => {
    setOpenLayoutGridTemplate(false);
  };

  
  

  // --- ส่วน Render JSX (UI) ---
  return (
    <div className={`${chatProps.disableChat && "hidden"}`}>
      <div 
            className="flex justify-center cursor-ns-resize border-t-2 border-solid border-[rgb(135,181,231)]" 
            onMouseDown={startResizing} // เมื่อกดเมาส์ จะเริ่มการปรับขนาด
          >
            <div className="flex items-center">
              {/* เส้นแนวนอนสีเทา */}
              <div className="w-[35px] h-[14px] rounded-full bg-[rgb(135,181,231)] absolute  -translate-x-1/2">
                {/* ปุ่ม 3 จุด (ellipsis icon) ที่อยู่ตรงกลางเส้น */}
                <div className="z-[1] flex items-center absolute w-[27px]  h-[10px] rounded-lg bg-[rgb(135,181,231) -translate-x-1/2 -translate-y-1/2 left-1/2 top-1/2">
                  <EllipsisHorizontalIcon className="w-8 h-8 text-gray-500" />
                </div>
              </div>
            </div>
      </div>
      {
        openLayoutGridTemplate && (
          <div className='border-b border-gray-200'>
            <LayoutGridTemplate />
          </div>
        )
      }
      
      {/* Container หลักสำหรับ Input Area */}
      <div className="flex flex-col bg-white">
        
        {/* ส่วนปรับขนาด (Resizer Handle) */}
        

        {/* ส่วนช่องพิมพ์และปุ่มต่างๆ */}
        <div className="flex items-end p-4">
          
          {/* ช่องพิมพ์ข้อความ (Textarea) */}
          
          {uploadedFiles.length > 0 ? (
            <div className="flex-1 w-full flex overflow-x-auto">
                {
                  uploadedFiles.map((file, index) => (
                    <div key={index} className="relative w-[100px] h-[100px] shrink-0 group p-2 border-1 rounded-xs">
                      {/* รูปภาพ Preview */}
                      <Image
                        src={URL.createObjectURL(file)}
                        alt={`Preview ${index + 1}`}
                        fill
                        style={{ objectFit: 'contain' }}
                        className="p-1"
                      />

                      {/* ส่วนนี้คือ overlay และปุ่มสำหรับลบไฟล์ */}
                      {/* ซ่อนโดย default และแสดงขึ้นเมื่อ hover */}
                      <div 
                        className="
                          absolute inset-0 
                          bg-black/50
                          opacity-0 
                          group-hover:opacity-100 
                          transition-opacity 
                          flex 
                          items-center 
                          justify-center
                        "
                      >
                      
                        <button
                          onClick={() => handleRemoveFile(file)}
                        >
                          <TrashIcon className="w-5 h-5 text-red-600" />
                        </button>
                      </div>
                    </div>

                  ))
                  
                }
                {/* <div  className="flex items-center justify-center w-[100px] h-[100px] shrink-0 group p-3 border-1 bg-[#EAECEC] rounded-xs cursor-pointer" onClick={handleButtonClick} >
                  <input 
                    type="file" 
                    accept="image/*" 
                    multiple
                    className="hidden"
                    ref={fileInputRef} 
                    onChange={handleFileChange}
                  />
                  <button
                    
                  >
                    <PlusCircleIcon className="w-8 h-8 text-[rgb(82,94,99)] cursor-pointer"/>
                  </button>
                </div> */}
            </div>
            
          ) : (
            <textarea
              ref={textAreaRef} // อ้างอิง DOM element ด้วย ref
              value={inputValue} // ผูกค่ากับ state
              onChange={handleTextareaChange} // จัดการเมื่อค่าเปลี่ยน
              onKeyDown={handleKeyDown} // จัดการเมื่อกดปุ่ม
              placeholder="Enter a message" // Placeholder text
              rows={1} // กำหนดจำนวนแถวเริ่มต้น
              className="
                flex-1               // ทำให้กินพื้นที่ว่างทั้งหมด
                w-full               // ความกว้างเต็มพื้นที่
                bg-transparent       // พื้นหลังโปร่งใส
                text-gray-700        // สีตัวอักษร
                text-lg              // ขนาดตัวอักษร
                outline-none         // ไม่มีเส้นขอบตอน focus
                resize-none          // ป้องกันการปรับขนาดด้วยเบราว์เซอร์
                overflow-y-auto      // ให้มี scrollbar เมื่อข้อความยาวเกิน
                placeholder-gray-400 // สีของ placeholder
              "
              style={{ minHeight: `${MIN_HEIGHT}px`, maxHeight: `${MAX_HEIGHT}px` }} // กำหนดความสูงขั้นต่ำ/สูงสุด
            />
          )}
        

          {/* ส่วนไอคอนด้านข้าง (ปุ่มอัปโหลด/ส่ง) */}
          <div className="flex items-center ml-4 relative">
            
            {/* ปุ่มอัปโหลดไฟล์ (แสดงเมื่อยังไม่มีไฟล์) */}
            {uploadedFiles.length === 0 && (
              <>
                {/* input type="file" ที่ถูกซ่อนไว้ */}
                <input 
                  type="file" 
                  accept="image/*" 
                  multiple
                  className="hidden"
                  ref={fileInputRef} 
                  onChange={handleFileChange}
                />
                {/* ปุ่ม icon สำหรับคลิกเพื่อเลือกไฟล์ */}
                <button 
                  onClick={handleButtonClick} 
                  className="p-2 rounded-full  transition-colors"
                >
                  <Paperclip className="text-gray-500  hover:text-[#000000]" size={20} />
                </button>
              </>
            )}

            {/* <button 
              onClick={handleSend} // เมื่อคลิก จะส่งข้อความ
              disabled={isLoading}
              className={`
                p-3 bg-[#000000] rounded-full flex items-center justify-center 
                ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black/5 cursor-pointer'}
                transition-colors
              `}
              aria-label="Send message"
            >
              <Send className="text-white" size={20} />
            </button> */}



            
            
            


            <button 
              onClick={handleSend} // เมื่อคลิก จะส่งข้อความ
              disabled={isLoading}
              className={`
                p-3 bg-[#000000] rounded-full flex items-center justify-center 
                ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-black/5 cursor-pointer'}
                transition-colors
              `}
              aria-label="Send message"
            >
              <Send className="text-white" size={20} />
            </button>

            
            
            
          </div>

        </div>
      </div>
        
        {/* Modal Preview สำหรับไฟล์ที่อัปโหลด (ถ้ามี) */}
        <ImagePreviewUploaderModal 
          isOpen={showPreview} // ผูกกับ state showPreview
          imageUrl={currentImageUrl} // ผูกกับ state currentImageUrl
          onClose={handleFileClose} // กำหนดฟังก์ชันสำหรับปิด Modal
        />
    </div>
  );
};

export default ChatInput;