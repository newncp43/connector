// ImageUploader.tsx
import { useState, useEffect, ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import { XIcon } from 'lucide-react';
import { Paperclip } from 'lucide-react';

interface ImageUploaderProps {
  file: File | null;
  onClose: () => void; // ฟังก์ชันสำหรับยกเลิกการเลือกไฟล์
  onSend: (file: File) => void; // ฟังก์ชันสำหรับส่งไฟล์
}


const ImageUploader: React.FC<ImageUploaderProps> = ({ file, onClose, onSend  }) => {
    const [isLoading, setIsLoading] = useState<boolean>(true);
    const [previewUrl, setPreviewUrl] = useState<string | null>(null);
    
    useEffect(() => {
        if (file) {
        const url = URL.createObjectURL(file);
        setPreviewUrl(url);
        // ต้องคืนหน่วยความจำเมื่อ component ถูก unmount หรือ file ถูกเปลี่ยน
        return () => {
            URL.revokeObjectURL(url);
        };
        } else {
        setPreviewUrl(null);
        }
    }, [file]);

    const handleFileChange = (e: ChangeEvent<HTMLInputElement>) => {
        const selectedFile = e.target.files?.[0];
        if (selectedFile) {
            onSend(selectedFile); // เรียกฟังก์ชัน onSend จาก props
        }
    };

    const fileInputRef = useRef<HTMLInputElement>(null);
    const handleButtonClick = () => {
        // เมื่อกดปุ่ม icon ให้คลิก input type="file" ที่ถูกซ่อนไว้
        fileInputRef.current?.click();
    };

    return (
        <>
        
        {file ? (
            // ถ้ามีไฟล์แล้ว ให้แสดง preview และปุ่มจัดการ
            <div className="text-center">
            <div className="relative w-[200px] h-[200px] overflow-hidden rounded-md mb-2">
                {previewUrl && (
                <Image 
                    src={previewUrl} 
                    alt="Preview" 
                    layout="fill" 
                    objectFit="cover"
                />
                )}
            </div>
            <p className="text-sm text-gray-600">ชื่อไฟล์: {file.name}</p>
            <button 
                onClick={onClose} 
                className="mt-2 px-3 py-1 bg-red-500 text-white rounded-md text-sm"
            >
                ลบไฟล์
            </button>
            </div>
        ) : (
            // ถ้ายังไม่มีไฟล์ ให้แสดง input ให้เลือก
            <>
                <input 
                    type="file" 
                    accept="image/*" 
                    onChange={handleFileChange}
                    className="hidden"
                    ref={fileInputRef} 
                />
                <Paperclip className="text-gray-500 cursor-pointer hover:text-gray-700" size={20} onClick={handleButtonClick}/>
            </>
        )}
        </>
    );
}

export default ImageUploader