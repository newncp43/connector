// src/types/chat.d.ts

export interface Product {
  id: string;
  currency: string;
  image: string;
  name: string;
  link: string;
  price: string;
  actionUrl: string;
  iconUrl: string;
  title: string;
}

export interface Order {
  id: string;
  currency: string;
  image: string;
  iconUrl: string;
  content: string;
  name: string;
  actionUrl: string;
  price: string;
  status: string;
  orderId: string;
  amount: number;
  productName: string;
  totalPrice: string;
  itemsCount: string;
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
  type: 'text';
  text: string;
}

export interface ImageMessage extends MessageBase {
  type: 'image';
  img_url: string;
  title?: string; // Optional property
}

export interface ProductCardMessage extends MessageBase {
  type: 'item';
  product: Product;
  sold: number;
}

export interface OrderCardMessage extends MessageBase {
  type: 'order';
  order: Order;
}

export interface EmoticonsMessage extends MessageBase {
  type: 'emoji';
  content: {
    imgUrl: string;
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
  type: 'video';
  url: string;
  content: {
    imgUrl: string;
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
  | EmoticonsMessage
  | VideoMessage
  | EndChatMessage;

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
  to: string; // ID ของผู้ส่ง (จะเป็น 'user' หรือ 'admin')
  from: {
    channelId: string
    agent: {
      salesforce: {
        id: string
        name: string
      }
    }
  }
  messages: {
    text: string
  },
  file?: File
}

export interface EndChatPayload {
    lazadaId: string,
    agent: {
        salesforce: {
            id: string,
            name: string
        }
    },
    channelId: string,
};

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

export interface UserData {
  Name: string;
  profileImage: string;
  lazadaId: string;
  // อื่นๆ
}

export interface ChatProps {
    chatId: string,
    orgId: string,
    pageId: string,
    ui: string,
    userId: string,
    userName: string,
    disableChat: boolean
    name: string;
};
