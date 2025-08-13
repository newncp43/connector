// src/lib/firebase.ts
// นี่คือไฟล์สำหรับ Firebase CLIENT SDK ที่รันในเว็บเบราว์เซอร์
// ใช้สำหรับ "อ่าน" และ "เขียน" ข้อมูลจาก/ไปยัง Firestore โดยตรงจาก Client-side
// และใช้ตัวแปร NEXT_PUBLIC_... จาก .env.local

import { initializeApp, getApps, getApp } from 'firebase/app'; // นำเข้าฟังก์ชัน initializeApp, getApps, getApp จาก Firebase Core SDK
import { getFirestore } from 'firebase/firestore'; // นำเข้าฟังก์ชัน getFirestore จาก Firebase Firestore SDK

// สร้างอ็อบเจกต์การตั้งค่า Firebase Client SDK โดยดึงค่าจาก Environment Variables
const firebaseClientConfig = {
  apiKey: process.env.NEXT_PUBLIC_FIREBASE_API_KEY,           // API Key สำหรับ Web App
  authDomain: process.env.NEXT_PUBLIC_FIREBASE_AUTH_DOMAIN,   // Domain สำหรับ Firebase Authentication
  projectId: process.env.NEXT_PUBLIC_FIREBASE_PROJECT_ID,     // Project ID
  storageBucket: process.env.NEXT_PUBLIC_FIREBASE_STORAGE_BUCKET, // Storage Bucket
  messagingSenderId: process.env.NEXT_PUBLIC_FIREBASE_MESSAGING_SENDER_ID, // Messaging Sender ID
  appId: process.env.NEXT_PUBLIC_FIREBASE_APP_ID,             // App ID
  measurementId: process.env.NEXT_PUBLIC_FIREBASE_MEASUREMENT_ID,
};

// ตรวจสอบว่ามีค่าที่จำเป็นสำหรับ Client SDK ครบหรือไม่ เพื่อป้องกันข้อผิดพลาด
// ในสภาพแวดล้อมจริง ควรมีระบบจัดการข้อผิดพลาดที่แจ้งเตือนผู้ดูแลระบบ
if (!firebaseClientConfig.apiKey || !firebaseClientConfig.projectId) {
  console.error('Firebase Client SDK: Missing NEXT_PUBLIC_FIREBASE_API_KEY or NEXT_PUBLIC_FIREBASE_PROJECT_ID in .env.local');
  // throw new Error('Firebase Client SDK configuration is incomplete.'); // อาจจะ throw error เพื่อหยุดแอป
}

// เริ่มต้น (Initialize) Firebase App
// ตรวจสอบว่ายังไม่มี Firebase App ที่ Initialize อยู่ เพื่อป้องกันการ Initialize ซ้ำซ้อน
// โดยเฉพาะใน Next.js development mode ที่อาจมีการ Hot Module Replacement
const app = !getApps().length ? initializeApp(firebaseClientConfig) : getApp();

// รับ Instance ของ Firestore Database จาก Firebase App ที่ Initialize แล้ว
const db = getFirestore(app);

// Export Instance ของ Firestore (db) เพื่อให้ไฟล์อื่น ๆ สามารถนำไปใช้ได้
export { db };