
import { SchoolEvent } from '../types';

// Web App URL ตามที่ระบุ
const WEB_APP_URL = 'https://script.google.com/macros/s/AKfycbx8TxDIqDokJ3OKQfOQepZ4YRjd5sSq5FYQdghzhjtg5GndPZRPpES-8TYs7Z9QCiuW/exec';

const fetchFromScript = async (action: string, data?: any) => {
    try {
        // ส่งข้อมูลเป็น Text (JSON Stringified) เพื่อหลีกเลี่ยง CORS Preflight
        // ตาม requirement: รับ/ส่งเป็น text แล้ว parse เป็น json
        const payload = JSON.stringify({ action, data });

        const response = await fetch(WEB_APP_URL, {
            method: 'POST',
            redirect: "follow", 
            body: payload, // ส่ง body เป็น text
            headers: {
                "Content-Type": "text/plain;charset=utf-8", 
            },
        });

        if (!response.ok) {
            throw new Error(`Server responded with status: ${response.status}`);
        }

        // อ่าน Response กลับมาเป็น Text ก่อน
        const responseText = await response.text();
        
        // ตรวจสอบว่ามีข้อมูลกลับมาไหม หรือเป็น HTML Error จาก Google หรือไม่
        if (!responseText || responseText.trim().startsWith('<')) {
             console.error("Invalid response format:", responseText.substring(0, 100));
             throw new Error("Server ตอบกลับมาในรูปแบบที่ไม่ถูกต้อง (อาจเกิดจากสิทธิ์การเข้าถึง หรือ Script Error)");
        }

        // Parse Text เป็น JSON Object
        try {
            const json = JSON.parse(responseText);
            
            if (json.status === 'error') {
                throw new Error(json.message || "Unknown backend error");
            }
            
            return json.data;
        } catch (e) {
            console.error("JSON Parse Error:", e, "Raw text:", responseText);
            throw new Error("ไม่สามารถแปลงข้อมูลจาก Server เป็น JSON ได้");
        }

    } catch (error: any) {
        console.error("GAS Backend Error:", error);
        
        let friendlyMessage = error.message;
        if (error.message.includes('Failed to fetch')) {
            friendlyMessage = "ไม่สามารถเชื่อมต่อกับ Google Script ได้ กรุณาตรวจสอบอินเทอร์เน็ต หรือ URL";
        }
        
        throw new Error(friendlyMessage);
    }
};

export const gasBackend = {
  getEvents: (): Promise<SchoolEvent[]> => {
    return fetchFromScript('getEvents');
  },

  saveEvent: (event: SchoolEvent): Promise<void> => {
    // แปลง event object เป็น JSON text ผ่าน process ภายใน fetchFromScript
    return fetchFromScript('saveEvent', event);
  },

  deleteEvent: (id: string): Promise<void> => {
    return fetchFromScript('deleteEvent', { id });
  }
};
