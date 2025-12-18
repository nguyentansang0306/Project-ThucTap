// src/hooks/useFriends.ts
import { useState, useEffect } from 'react';
import type { Friend, FriendRequest,FriendStatus } from '../types/friend';

const STORAGE_KEY = 'horizon_friends';
const REQUESTS_KEY = 'horizon_friend_requests';

export const useFriends = (currentUserId: string) => {
  const [friends, setFriends] = useState<Friend[]>([]);
  const [requests, setRequests] = useState<FriendRequest[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadData();
  }, [currentUserId]);

  const loadData = () => {
    try {
      const storedFriends = localStorage.getItem(STORAGE_KEY);
      const storedRequests = localStorage.getItem(REQUESTS_KEY);

      if (storedFriends) {
        const allFriends: Friend[] = JSON.parse(storedFriends);
        setFriends(allFriends.filter(f => f.userId === currentUserId));
      }

      if (storedRequests) {
        const allRequests: FriendRequest[] = JSON.parse(storedRequests);
        setRequests(
          allRequests.filter(
            r => r.toUserId === currentUserId && r.status === 'pending'
          )
        );
      }
    } catch (error) {
      console.error('Error loading friends data:', error);
    } finally {
      setLoading(false);
    }
  };

  const sendFriendRequest = (toUserId: string, toUserName: string) => {
    const newRequest: FriendRequest = {
      id: `req_${Date.now()}`,
      fromUserId: currentUserId,
      fromUserName: 'Current User', // Replace with actual user name
      toUserId,
      status: 'pending',
      createdAt: new Date().toISOString(),
    };

    const stored = localStorage.getItem(REQUESTS_KEY);
    const allRequests = stored ? JSON.parse(stored) : [];
    allRequests.push(newRequest);
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(allRequests));
  };

  const acceptFriendRequest = (requestId: string) => {
    const stored = localStorage.getItem(REQUESTS_KEY);
    if (!stored) return;

    const allRequests: FriendRequest[] = JSON.parse(stored);
    const request = allRequests.find(r => r.id === requestId);
    if (!request) return;

    // Update request status
    const updatedRequests = allRequests.map(r =>
      r.id === requestId ? { ...r, status: 'accepted' as FriendStatus } : r
    );
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(updatedRequests));

    // Add to friends list (both users)
    const newFriend1: Friend = {
      id: `friend_${Date.now()}_1`,
      userId: request.toUserId,
      userName: request.fromUserName,
      isOnline: false,
      friendedAt: new Date().toISOString(),
    };

    const newFriend2: Friend = {
      id: `friend_${Date.now()}_2`,
      userId: request.fromUserId,
      userName: 'Other User', // Replace with actual name
      isOnline: false,
      friendedAt: new Date().toISOString(),
    };

    const storedFriends = localStorage.getItem(STORAGE_KEY);
    const allFriends = storedFriends ? JSON.parse(storedFriends) : [];
    allFriends.push(newFriend1, newFriend2);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(allFriends));

    loadData();
  };

  const rejectFriendRequest = (requestId: string) => {
    const stored = localStorage.getItem(REQUESTS_KEY);
    if (!stored) return;

    const allRequests: FriendRequest[] = JSON.parse(stored);
    const filtered = allRequests.filter(r => r.id !== requestId);
    localStorage.setItem(REQUESTS_KEY, JSON.stringify(filtered));
    loadData();
  };

  const removeFriend = (friendId: string) => {
    const stored = localStorage.getItem(STORAGE_KEY);
    if (!stored) return;

    const allFriends: Friend[] = JSON.parse(stored);
    const filtered = allFriends.filter(f => f.id !== friendId);
    localStorage.setItem(STORAGE_KEY, JSON.stringify(filtered));
    loadData();
  };

  return {
    friends,
    requests,
    loading,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
  };
};