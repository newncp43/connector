import React, { useState, useRef, useEffect } from 'react';
import { LayoutGrid } from 'lucide-react';


interface LayoutGridTemplateButtonProps {
  onToggle: () => void; // Prop นี้เป็นฟังก์ชันที่ไม่มีการรับค่าและไม่มีการคืนค่า
  onClose: () => void;
  buttonRef: React.RefObject<HTMLButtonElement | null>;
  layoutGridRef: React.RefObject<HTMLDivElement | null>;
}
const LayoutGridTemplateButton = ({ onToggle, onClose, buttonRef, layoutGridRef }: LayoutGridTemplateButtonProps) => {


    const [openLayoutGrid, setOpenLayoutGrid] = useState<boolean>(false);
    


    const handleLayoutGridClick = () => { 
        setOpenLayoutGrid(!openLayoutGrid);
    }
    const handleClickOutside = (event: globalThis.MouseEvent) => {
        // ตรวจสอบว่า event.target ไม่ใช่ปุ่มที่กดและไม่ใช่กล่องข้อความ
        if (
        buttonRef.current && !buttonRef.current.contains(event.target as Node) &&
        layoutGridRef.current && !layoutGridRef.current.contains(event.target as Node)
        ) {
            setOpenLayoutGrid(false);
            onClose();
             // เรียกใช้ฟังก์ชัน onToggle เมื่อคลิกนอกกล่อง
        }
    };

    useEffect(() => {
        // เพิ่ม Event Listener เมื่อ component ถูก Render
        document.addEventListener('mousedown', handleClickOutside);

        // ทำความสะอาด Event Listener เมื่อ component ถูกถอดออก เพื่อป้องกัน Memory Leak
        return () => {
        document.removeEventListener('mousedown', handleClickOutside);
        };
    }, []); // [] ทำให้ useEffect ทำงานแค่ครั้งเดียวเมื่อ component ถูก Mount
  return (
    <>
        <button ref={buttonRef} className="p-3 rounded-full  transition-colors" onClick={handleLayoutGridClick}>
            <LayoutGrid className="text-gray-500  hover:text-[#000000]" size={20}/>
        </button>
        {
            openLayoutGrid && (
                <div ref={layoutGridRef} className='absolute z-90 bottom-10 right-0 inline-block w-auto text-sm text-gray-500 transition-opacity duration-300 bg-white border border-gray-200 rounded-md shadow-xs'>
                    <div className='flex p-2 cursor-pointer' onClick={onToggle}>
                        {/* <MessageSquareMore className='w-5 h-5'/> */}
                        <svg xmlns="http://www.w3.org/2000/svg" width="22" height="22" viewBox="0 0 24 24"><path fill="#6a7282" d="M9.562 3a7.5 7.5 0 0 0-6.798 10.673l-.724 2.842a1.25 1.25 0 0 0 1.504 1.524c.75-.18 1.903-.457 2.93-.702A7.5 7.5 0 1 0 9.561 3Zm-6 7.5a6 6 0 1 1 3.33 5.375l-.244-.121l-.264.063c-.923.22-1.99.475-2.788.667l.69-2.708l.07-.276l-.13-.253a5.971 5.971 0 0 1-.664-2.747Zm11 10.5a7.475 7.475 0 0 1-5.1-2h.1c.718 0 1.415-.089 2.08-.257c.865.482 1.86.757 2.92.757c.96 0 1.866-.225 2.67-.625l.243-.121l.264.063c.922.22 1.966.445 2.74.61c-.175-.751-.414-1.756-.642-2.651l-.07-.276l.13-.253a5.971 5.971 0 0 0 .665-2.747a5.995 5.995 0 0 0-2.747-5.042a8.44 8.44 0 0 0-.8-2.047a7.503 7.503 0 0 1 4.344 10.263c.253 1.008.509 2.1.671 2.803a1.244 1.244 0 0 1-1.467 1.5a132.62 132.62 0 0 1-2.913-.64a7.476 7.476 0 0 1-3.088.663Z"/></svg>
                    </div>
                </div>
            )
        }
    </>
  )
}

export default LayoutGridTemplateButton