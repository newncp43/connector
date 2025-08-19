// utils/checkUrlExpiry.ts

/**
 * Checks if a given URL has expired based on the 'x-expires' query parameter.
 * @param url The URL to check.
 * @returns True if the URL has expired, otherwise false.
 */
export const isUrlExpired = (url: string): boolean => {
  try {
    const urlObj = new URL(url);
    const expires = urlObj.searchParams.get('x-expires');
    
    // If there is no 'x-expires' parameter, assume the URL is permanent.
    if (!expires) {
      return false;
    }

    const expiryTimestamp = parseInt(expires, 10) * 1000; // Convert to milliseconds
    const currentTime = Date.now();

    // Check if the expiry timestamp is in the past
    return expiryTimestamp < currentTime;
  } catch (error) {
    // If the URL is invalid, assume it's expired or not a valid URL.
    return true;
  }
};