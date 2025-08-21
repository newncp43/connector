import React, { useEffect, useState } from 'react';
import Image from 'next/image';
import { isUrlExpired } from '@/app/chat/tiktok/utils/checkUrlExpiry';

interface UserProfileImageProps {
  name: string;
  imageUrl: string;
  size?: number;
}

const UserProfileImage: React.FC<UserProfileImageProps> = ({ name, imageUrl, size = 50 }) => {
  const [isExpired, setIsExpired] = useState(false);

  useEffect(() => {
    // Check the URL expiry on the client side
    // If imageUrl is empty, it's considered "expired" for our logic
    if (imageUrl) {
      setIsExpired(isUrlExpired(imageUrl));
    } else {
      setIsExpired(true);
    }
  }, [imageUrl]);

  // If the image has expired or imageUrl is empty, render the fallback.
  if (isExpired || !imageUrl) {
    const initial = name ? name.charAt(0).toUpperCase() : '?';

    return (
      <div
        className="flex items-center justify-center rounded-full bg-black text-white font-bold"
        style={{ width: size, height: size, minWidth: size, minHeight: size }}
      >
        {initial}
      </div>
    );
  }

  // Otherwise, render the Next.js Image component.
  return (
    <div className="w-[50px] h-[50px] shrink-0 relative">
      <Image
        className="rounded-full"
        src={imageUrl}
        width={size}
        height={size}
        alt={`${name}'s avatar`}
      />
    </div>
  );
};

export default UserProfileImage;