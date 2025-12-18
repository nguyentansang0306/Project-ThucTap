export type FriendStatus = 'pending' | 'accepted' | 'blocked';
export type MessageType = 'text' | 'image' | 'file' | 'voice' | 'video_call';
export type CallStatus = 'ringing' | 'active' | 'ended' | 'missed';

export interface FriendRequest {
  id: string;
  fromUserId: string;
  fromUserName: string;
  fromUserAvatar?: string;
  toUserId: string;
  status: FriendStatus;
  createdAt: string;
}

export interface Friend {
  id: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  isOnline: boolean;
  isTyping?: boolean;
  lastSeen?: string;
  friendedAt: string;
}

export interface FileAttachment {
  id: string;
  name: string;
  url: string;
  type: string;
  size: number;
}

export interface ChatMessage {
  id: string;
  conversationId: string;
  senderId: string;
  senderName: string;
  content: string;
  type: MessageType;
  timestamp: string;
  read: boolean;
  readAt?: string;
  attachment?: FileAttachment;
  replyTo?: string;
}

export interface Conversation {
  id: string;
  isGroup: boolean;
  groupName?: string;
  groupAvatar?: string;
  participantId?: string;
  participantName?: string;
  participantAvatar?: string;
  participants?: string[];
  lastMessage?: string;
  lastMessageTime?: string;
  unreadCount: number;
  isOnline: boolean;
  isTyping?: boolean;
  pinnedMessages?: string[];
}

export interface GroupChat {
  id: string;
  name: string;
  avatar?: string;
  members: string[];
  admins: string[];
  createdBy: string;
  createdAt: string;
}

export interface VoiceVideoCall {
  id: string;
  conversationId: string;
  callerId: string;
  callerName: string;
  receiverId: string;
  type: 'voice' | 'video';
  status: CallStatus;
  startTime: string;
  endTime?: string;
  duration?: number;
}

export interface TypingIndicator {
  conversationId: string;
  userId: string;
  userName: string;
  timestamp: string;
}

export interface Notification {
  id: string;
  userId: string;
  type: 'message' | 'friend_request' | 'call' | 'mention';
  title: string;
  body: string;
  data?: unknown;
  read: boolean;
  createdAt: string;
}