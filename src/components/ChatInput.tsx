// 'use client' - ประกาศว่า component นี้เป็น Client Component ใน Next.js
// หมายถึง component นี้จะทำงานบนฝั่งเบราว์เซอร์ของผู้ใช้งาน ซึ่งสามารถใช้ Hooks และจัดการ event ต่างๆ ได้
'use client';

// Import Hooks และ Library ที่จำเป็น
import React, { useState, useRef, ChangeEvent, MouseEvent, useEffect } from 'react';
import { Paperclip, Send } from 'lucide-react'; // Icon สำหรับ Paperclip และ Send
import Image from 'next/image';
import { EllipsisHorizontalIcon, TrashIcon, PlusCircleIcon } from '@heroicons/react/24/solid'; // Icon 3 จุดแนวนอน
import ImagePreviewUploaderModal from '@/components/ImagePreviewUploaderModal'; // Component สำหรับ Modal Preview รูปภาพ
import { useSendMessage } from '@/hooks/useSendMessage';

import { useSearchParams } from 'next/navigation';
import { SendMessagePayload, TextMessage, ImageMessage } from '@/types/chat';
import { useChatMessages } from '@/hooks/useChatMessages';
import { useChatContext } from '@/context/ChatContext';

// กำหนดค่าคงที่สำหรับความสูงของช่องพิมพ์
const MIN_HEIGHT = 100;  // ความสูงขั้นต่ำของช่องพิมพ์ (หน่วยเป็น pixels)
const MAX_HEIGHT = 500; // ความสูงสูงสุดของช่องพิมพ์ (หน่วยเป็น pixels)

const DEFAULT_CHAT_ID = 'customer_chat_1';

// Component หลักสำหรับ Chat Input
const ChatInput = () => {
  //
  const searchParams = useSearchParams(); // ดึง Query Parameters จาก URL
  const chatIdFromUrl = searchParams.get('id'); // ดึงค่าของ parameter 'id' จาก URL (เช่น /chat?id=customer123)
  const currentChatId = chatIdFromUrl || DEFAULT_CHAT_ID;
  // --- State และ Ref สำหรับจัดการ Component ---
  //
  const { updateOptimisticMessages, removeOptimisticMessage, updateOptimisticMessageId } = useChatContext();

  // 
  const { sendMessage, isLoading, error, sendImageMessage } = useSendMessage();
  

  // useState สำหรับจัดการไฟล์ที่อัปโหลด
  const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);
  const [showPreview, setShowPreview] = useState<boolean>(false);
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

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();

      reader.onload = (event) => {
        if (event.target && typeof event.target.result === 'string') {
          resolve(event.target.result); // ส่ง Base64 string กลับไป
        } else {
          reject(new Error("Failed to read file as Base64."));
        }
      };

      reader.onerror = (error) => {
        reject(error);
      };

      // สั่งให้อ่านไฟล์เป็น Base64 (Data URL)
      reader.readAsDataURL(file);
    });
  };

  // --- Logic สำหรับการส่งข้อความ/ไฟล์ ---

  // ฟังก์ชันสำหรับจัดการการส่งข้อความ/ไฟล์
  // const handleSend = async () => {
  //   try {
  //     if (inputValue.trim() === '' && uploadedFiles.length === 0) return
  //     else if (uploadedFiles.length > 0) {
  //       setInputValue('');
  //       // const imageBinary :string = await fileToBase64(uploadedFiles[0]);
  //       const newMessage: SendMessagePayload = {
  //         type: "IMAGE",
  //         messages: {
  //           text: ''
  //         },
  //         file: uploadedFiles[0],
  //         channelId: "",
  //         chatId: currentChatId
  //       };

  //       // --- เรียกใช้ฟังก์ชันจาก Custom Hook ---
  //       await sendImageMessage(newMessage);
  //       setUploadedFiles([])
  //       // console.log('handleSend sendImageMessage', imageBinary)
  //     } 
  //     else if (inputValue.trim() !== '' && !isLoading && uploadedFiles.length === 0) { // ตรวจสอบว่าไม่ว่างและไม่ได้กำลังโหลดอยู่
  //       // const optimisticMessage: Message = {
  //       //   id: `temp-${Date.now()}`, // ID ของข้อความ (เช่น doc.id จาก Firestore)
  //       //   sender: 'agent', // ผู้ส่งข้อความ, กำหนดให้เป็น 'user' หรือ 'admin' เท่านั้น
  //       //   text: inputValue.trim(), // เนื้อหาของข้อความ
  //       //   type: 'TEXT',
  //       //   img_url: '',
  //       //   title: '',
  //       //   sold: 0,
  //       //   price: 0,
  //       //   real_price: 0,
  //       //   order_id: '',
  //       //   status: '',
  //       //   items: 0,
  //       //   readStatus: false,
  //       //   product: {
  //       //       id: '',
  //       //       currency: '',
  //       //       image: '',
  //       //       name: '',
  //       //       link: '',
  //       //       price: ''
  //       //   },
  //       //   order: {
  //       //     id: '',
  //       //     currency: '',
  //       //     image: '',
  //       //     name: '',
  //       //     link: '',
  //       //     price: '',
  //       //     status: '',
  //       //     amount: 0,
  //       //     product: {
  //       //       id: '',
  //       //       currency: '',
  //       //       image: '',
  //       //       name: '',
  //       //       link: '',
  //       //       price: ''
  //       //     }
  //       //   },
  //       //   timestamp: new Date() // เวลาที่ส่งข้อความ (เป็นวัตถุ Date)
  //       // }
  //       // updateOptimisticMessages(optimisticMessage);

  //       const newMessage: SendMessagePayload = {
  //         type: "TEXT",
  //         messages: {
  //           text: inputValue
  //         },
  //         channelId: "",
  //         chatId: currentChatId
  //       };

  //       // --- เรียกใช้ฟังก์ชันจาก Custom Hook ---
  //       await sendMessage(newMessage);
  //       setInputValue('');
  //     }
  //   } catch (e) {
  //     console.log('handleSend', e)
  //   }
    
  //   // Logic การส่งไฟล์ (ถ้ามีไฟล์)
  //   // if (uploadedFile) {
  //   //     console.log("Sending file:", uploadedFile.name);
  //   //     // ... โค้ดสำหรับส่งไฟล์ไปที่ Firebase หรือ server
  //   // }
  // };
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
            channelId: ""
          };
          
          try {
            const sendResponese = await sendImageMessage(newMessage);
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
          text: inputValue.trim(),
          type: 'TEXT',
          timestamp: new Date(),
          readStatus: false,
          isSending: true, // สถานะ Optimistic UI
        };
        updateOptimisticMessages(optimisticTextMessage);
        setInputValue('');
        
        const newMessage: SendMessagePayload = {
          type: "TEXT",
          messages: { text: inputValue.trim() },
          chatId: currentChatId,
          channelId: ""
        };

        try {
          await sendMessage(newMessage);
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

  // --- ส่วน Render JSX (UI) ---
  return (
    <>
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
                <div  className="flex items-center justify-center w-[100px] h-[100px] shrink-0 group p-3 border-1 bg-[#EAECEC] rounded-xs cursor-pointer" onClick={handleButtonClick} >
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
                </div>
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
          <div className="flex items-center ml-4 space-x-2">
            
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
                  <Paperclip className="text-gray-500  hover:text-[#006CFD]" size={20} />
                </button>
              </>
            )}
            
            {/* ปุ่มส่งข้อความ */}
            <button 
              onClick={handleSend} // เมื่อคลิก จะส่งข้อความ
              disabled={isLoading}
              className={`
                p-3 bg-[#006CFD] rounded-full flex items-center justify-center 
                ${isLoading ? 'opacity-50 cursor-not-allowed' : 'hover:bg-blue-600 cursor-pointer'}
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
    </>
  );
};

export default ChatInput;