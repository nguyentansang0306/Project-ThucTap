import { useEffect } from "react";
import axios from "axios";

const BASE_URL = import.meta.env.PROD 
  ? "https://693a3c10c8d59937aa0a30c1.mockapi.io"
  : "/api";

type UseReadingTrackerProps = {
  postId: string;
  userId?: string;
};

export const useReadingTracker = ({ postId, userId }: UseReadingTrackerProps) => {
  useEffect(() => {
    if (!postId) return;

    const trackReading = async () => {
      try {
        // 1. Tăng view count
        await incrementViewCount(postId);

        // 2. Lưu vào lịch sử đọc (nếu đã đăng nhập)
        if (userId) {
          saveToReadingHistory(postId, userId);
        }
      } catch (error) {
        console.error("Error tracking reading:", error);
      }
    };

    // Delay 2 giây để đảm bảo user thực sự đọc
    const timer = setTimeout(trackReading, 2000);

    return () => clearTimeout(timer);
  }, [postId, userId]);
};

// Tăng view count của bài viết
const incrementViewCount = async (postId: string) => {
  try {
    // Lấy thông tin bài viết hiện tại
    const response = await axios.get(`${BASE_URL}/posts/${postId}`);
    const post = response.data;

    // Tăng view count
    const currentViews = post.views || 0;
    await axios.put(`${BASE_URL}/posts/${postId}`, {
      ...post,
      views: currentViews + 1,
    });
  } catch (error) {
    console.error("Error incrementing view count:", error);
  }
};

// Lưu vào lịch sử đọc
const saveToReadingHistory = (postId: string, userId: string) => {
  try {
    const storageKey = `reading_history_${userId}`;
    const historyJson = localStorage.getItem(storageKey);
    const history = historyJson ? JSON.parse(historyJson) : [];

    // Kiểm tra xem đã đọc bài này chưa
    const existingIndex = history.findIndex((item: any) => item.postId === postId);

    if (existingIndex !== -1) {
      // Nếu đã đọc rồi, cập nhật thời gian đọc mới nhất
      history[existingIndex].readAt = new Date().toISOString();
      // Di chuyển lên đầu
      const item = history.splice(existingIndex, 1)[0];
      history.unshift(item);
    } else {
      // Thêm mới vào đầu danh sách
      history.unshift({
        postId,
        readAt: new Date().toISOString(),
      });
    }

    // Giới hạn chỉ lưu 50 bài gần nhất
    const limitedHistory = history.slice(0, 50);

    localStorage.setItem(storageKey, JSON.stringify(limitedHistory));
  } catch (error) {
    console.error("Error saving to reading history:", error);
  }
};

// Helper function để lấy lịch sử đọc
export const getReadingHistory = (userId: string) => {
  try {
    const storageKey = `reading_history_${userId}`;
    const historyJson = localStorage.getItem(storageKey);
    return historyJson ? JSON.parse(historyJson) : [];
  } catch (error) {
    console.error("Error getting reading history:", error);
    return [];
  }
};

// Helper function để xóa lịch sử đọc
export const clearReadingHistory = (userId: string) => {
  try {
    const storageKey = `reading_history_${userId}`;
    localStorage.removeItem(storageKey);
  } catch (error) {
    console.error("Error clearing reading history:", error);
  }
};