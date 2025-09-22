// src/types/chat.d.ts

export interface Product {
  id: string;
  currency: string;
  image: string;
  name: string;
  link: string;
  price: string;
}

export interface Order {
  id: string;
  currency: string;
  image: string;
  name: string;
  link: string;
  price: string;
  status: string;
  amount: number;
  product: Product;
}

export interface MessageBase {
  id: string; // ID ของข้อความ
  agent: {
    salesforce: {
      id: string;
      name: string;
    }
  }
  sender: 'user' | 'agent' | 'admin'; // ผู้ส่งข้อความ
  timestamp: Date; // เวลาที่ส่ง
  readStatus: boolean;
  isSending?: boolean;
}

export interface TextMessage extends MessageBase {
  type: 'TEXT';
  text: string;
}

export interface ImageMessage extends MessageBase {
  type: 'IMAGE';
  img_url: string;
  title?: string; // Optional property
}

export interface ProductCardMessage extends MessageBase {
  type: 'PRODUCT_CARD';
  product: Product;
  sold: number;
}

export interface OrderCardMessage extends MessageBase {
  type: 'ORDER_CARD';
  order: Order;
}

export interface EmoticonsMessage extends MessageBase {
  type: 'EMOTICONS';
  content: {
    url: string;
  }
}

export interface EndChatMessage extends MessageBase {
  type: 'endChat';
  salesforce: {
    id: string;
    name: string;
  }
}

export interface VideoMessage extends MessageBase {
  type: 'VIDEO';
  content: {
    url: string;
    cover: string;
    expire_time: number;
  }
}

// ----------------------------------------------------------------
// 4. Final Type: Discriminated Union
// ----------------------------------------------------------------
// รวม interface ทั้งหมดเข้าด้วยกัน
// Message หนึ่งๆ จะเป็นได้แค่หนึ่งใน type เหล่านี้เท่านั้น
export type Message = 
  | TextMessage 
  | ImageMessage 
  | ProductCardMessage 
  | OrderCardMessage
  | EndChatMessag
  | EmoticonsMessage
  | VideoMessage;

// Interface สำหรับโครงสร้างของข้อความแชทแต่ละข้อความ
// export interface Message {
//   id: string; // ID ของข้อความ (เช่น doc.id จาก Firestore)
//   sender: string; // ผู้ส่งข้อความ, กำหนดให้เป็น 'user' หรือ 'admin' เท่านั้น
//   text: string; // เนื้อหาของข้อความ
//   type: string;
//   img_url: string;
//   title: string;
//   sold: number;
//   price: number;
//   real_price: number;
//   items: number;
//   order_id: string;
//   status: string;
//   readStatus: boolean;
//   product: Product;
//   order: Order;
//   timestamp: date; // เวลาที่ส่งข้อความ (เป็นวัตถุ Date)
// }

// Interface สำหรับ Payload ที่ใช้ในการส่งข้อความ (จาก Frontend ไปยัง API หรือตรงไปยัง Firestore)
export interface SendMessagePayload {
  type: 'TEXT' | 'IMAGE'; // ID ของผู้ส่ง (จะเป็น 'user' หรือ 'admin')
  messages: {
    text: string
  }
  agent: {
      salesforce: {
          id: string,
          name: string
      }
  },
  channelId: string
  file? : File,
  chatId: string
}

// Interface สำหรับ Response ที่คาดว่าจะได้รับกลับมาจาก API หลังจากส่งข้อความ
export interface SendMessageResponse {
  success: boolean; // สถานะความสำเร็จของการดำเนินการ
  message?: string; // ข้อความอธิบายสถานะ (เช่น ข้อผิดพลาด หรือความสำเร็จ)
  messageId?: string; // (เป็นทางเลือก) ID ของข้อความที่ถูกสร้างขึ้นใน Firestore
  dialogId: string;
  messages?: {
    url: string
  }
}
export interface EndChatPayload {
    tiktokId: string,
    agent: {
        salesforce: {
            id: string,
            name: string
        }
    },
    channelId: string,
};

export interface UserData {
  Name: string;
  profileImage: string;
  tiktokId: string;
  // อื่นๆ
}

export interface ChatProps {
    chatId: string;
    orgId: string;
    pageId: string;
    ui: string;
    userId: string;
    userName: string;
    disableChat: boolean;
    name: string;
};
