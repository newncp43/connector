import React from 'react';

// ตัวอย่างฟังก์ชันสำหรับแยกข้อความและลิงก์
const parseMessage = (text: string) => {
  const urlRegex = /(https?:\/\/[^\s]+)/g;
  const parts = [];
  let lastIndex = 0;
  let match;

  while ((match = urlRegex.exec(text)) !== null) {
    if (match.index > lastIndex) {
      parts.push({ type: 'text', content: text.substring(lastIndex, match.index) });
    }
    parts.push({ type: 'link', content: match[0] });
    lastIndex = urlRegex.lastIndex;
  }

  if (lastIndex < text.length) {
    parts.push({ type: 'text', content: text.substring(lastIndex) });
  }

  return parts;
};

interface TextMessageProps {
  text: string;
  sender: string; // Optional, can be used for styling or identification
}

const TextMessage: React.FC<TextMessageProps> = ({ text, sender }) => {
  const parts = parseMessage(text);
  const linkColorClass = sender === 'agent' ? "text-white underline" : "text-black underline";
  const textColorClass = sender === 'agent' ? "text-white" : "text-black";
  return (
    <>
      {parts.map((part, index) => {
        if (part.type === 'link') {
          return (
            <a
              key={index}
              href={part.content}
              target="_blank"
              rel="noopener noreferrer"
              className={linkColorClass}
            >
              {part.content}
            </a>
          );
        } else {
          return <span className={textColorClass} key={index}>{part.content}</span>;
        }
      })}
    </>
  );
};

export default TextMessage;