// src/hooks/useChat.ts
import { useState, useEffect, useCallback } from 'react';
import type { ChatMessage, Conversation, VoiceVideoCall, TypingIndicator, MessageType, CallStatus } from '../types/friend';

const MESSAGES_KEY = 'horizon_chat_messages';
const CONVERSATIONS_KEY = 'horizon_conversations';
const CALLS_KEY = 'horizon_calls';
const TYPING_KEY = 'horizon_typing';

export const useChat = (currentUserId: string) => {
  const [conversations, setConversations] = useState<Conversation[]>([]);
  const [messages, setMessages] = useState<ChatMessage[]>([]);
  const [activeConversationId, setActiveConversationId] = useState<string | null>(null);
  const [activeCall, setActiveCall] = useState<VoiceVideoCall | null>(null);
  const [typingUsers, setTypingUsers] = useState<TypingIndicator[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadConversations();
    startRealtimeSimulation();
  }, [currentUserId]);

  useEffect(() => {
    if (activeConversationId) {
      loadMessages(activeConversationId);
      markAsRead(activeConversationId);
    }
  }, [activeConversationId]);

  const startRealtimeSimulation = () => {
    // Simulate realtime updates every 3 seconds
    const interval = setInterval(() => {
      checkForNewMessages();
      updateTypingIndicators();
      updateOnlineStatus();
    }, 3000);

    return () => clearInterval(interval);
  };

  const checkForNewMessages = () => {
    // Simulate receiving messages
    if (Math.random() > 0.7 && activeConversationId) {
      const randomResponses = [
        'Có gì mới không? 😊',
        'Mình đang bận, chat sau nhé!',
        'Nghe hay đó!',
        'Ok, cảm ơn bạn 👍',
        'Haha 😂',
      ];
      
      setTimeout(() => {
        simulateReceiveMessage(
          activeConversationId,
          randomResponses[Math.floor(Math.random() * randomResponses.length)]
        );
      }, 1000);
    }
  };

  const updateTypingIndicators = () => {
    const stored = localStorage.getItem(TYPING_KEY);
    if (stored) {
      const indicators: TypingIndicator[] = JSON.parse(stored);
      // Remove old indicators (older than 5 seconds)
      const now = Date.now();
      const filtered = indicators.filter(
        i => now - new Date(i.timestamp).getTime() < 5000
      );
      setTypingUsers(filtered);
      localStorage.setItem(TYPING_KEY, JSON.stringify(filtered));
    }
  };

  const updateOnlineStatus = () => {
    // Randomly update online status
    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    if (stored) {
      const all: Conversation[] = JSON.parse(stored);
      const updated = all.map(c => ({
        ...c,
        isOnline: Math.random() > 0.3,
      }));
      localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updated));
      loadConversations();
    }
  };

  const loadConversations = () => {
    try {
      const stored = localStorage.getItem(CONVERSATIONS_KEY);
      if (stored) {
        const allConversations: Conversation[] = JSON.parse(stored);
        const userConversations = allConversations.filter(c =>
          c.id.includes(currentUserId) || (c.isGroup && c.participants?.includes(currentUserId))
        );
        setConversations(userConversations);
      }
    } catch (error) {
      console.error('Error loading conversations:', error);
    } finally {
      setLoading(false);
    }
  };

  const loadMessages = (conversationId: string) => {
    try {
      const stored = localStorage.getItem(MESSAGES_KEY);
      if (stored) {
        const allMessages: ChatMessage[] = JSON.parse(stored);
        const conversationMessages = allMessages.filter(
          m => m.conversationId === conversationId
        );
        setMessages(conversationMessages);
      }
    } catch (error) {
      console.error('Error loading messages:', error);
    }
  };

  const startConversation = (friendId: string, friendName: string) => {
    const conversationId = [currentUserId, friendId].sort().join('_');
    
    const existing = conversations.find(c => c.id === conversationId);
    if (existing) {
      setActiveConversationId(conversationId);
      return conversationId;
    }

    const newConversation: Conversation = {
      id: conversationId,
      isGroup: false,
      participantId: friendId,
      participantName: friendName,
      unreadCount: 0,
      isOnline: Math.random() > 0.5,
    };

    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    const allConversations = stored ? JSON.parse(stored) : [];
    allConversations.push(newConversation);
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(allConversations));

    setConversations([...conversations, newConversation]);
    setActiveConversationId(conversationId);
    return conversationId;
  };

  const createGroupChat = (memberIds: string[], groupName: string) => {
    const conversationId = `group_${Date.now()}`;
    
    const newConversation: Conversation = {
      id: conversationId,
      isGroup: true,
      groupName,
      participants: [currentUserId, ...memberIds],
      unreadCount: 0,
      isOnline: true,
    };

    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    const allConversations = stored ? JSON.parse(stored) : [];
    allConversations.push(newConversation);
    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(allConversations));

    setConversations([...conversations, newConversation]);
    setActiveConversationId(conversationId);
    return conversationId;
  };

  const sendMessage = (
    conversationId: string,
    content: string,
    type: MessageType = 'text',
    attachment?: any
  ) => {
    const newMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      conversationId,
      senderId: currentUserId,
      senderName: 'You',
      content,
      type,
      timestamp: new Date().toISOString(),
      read: false,
      attachment,
    };

    const stored = localStorage.getItem(MESSAGES_KEY);
    const allMessages = stored ? JSON.parse(stored) : [];
    allMessages.push(newMessage);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));

    setMessages([...messages, newMessage]);
    updateConversationLastMessage(conversationId, content);

    // Send notification
    sendNotification(conversationId, content);

    // Simulate response for 1-1 chat
    const conv = conversations.find(c => c.id === conversationId);
    if (conv && !conv.isGroup) {
      setTimeout(() => {
        simulateReceiveMessage(conversationId);
      }, 2000);
    }
  };

  const simulateReceiveMessage = (conversationId: string, customContent?: string) => {
    const responses = customContent ? [customContent] : [
      'Chào bạn! 👋',
      'Mình đang làm việc nè',
      'Ok bạn, thanks nhé!',
      'Hay quá, chia sẻ thêm đi',
      'Haha được đó 😄',
      'Đúng rồi đó!',
      'Ủa sao thế? 🤔',
    ];

    const responseMessage: ChatMessage = {
      id: `msg_${Date.now()}`,
      conversationId,
      senderId: 'other_user',
      senderName: 'Friend',
      content: responses[Math.floor(Math.random() * responses.length)],
      type: 'text',
      timestamp: new Date().toISOString(),
      read: false,
    };

    const stored = localStorage.getItem(MESSAGES_KEY);
    const allMessages = stored ? JSON.parse(stored) : [];
    allMessages.push(responseMessage);
    localStorage.setItem(MESSAGES_KEY, JSON.stringify(allMessages));

    if (conversationId === activeConversationId) {
      setMessages(prev => [...prev, responseMessage]);
      markMessageAsRead(responseMessage.id);
    }
    
    updateConversationLastMessage(conversationId, responseMessage.content);
  };

  const sendTypingIndicator = (conversationId: string, isTyping: boolean) => {
    const stored = localStorage.getItem(TYPING_KEY);
    const indicators = stored ? JSON.parse(stored) : [];
    
    if (isTyping) {
      const newIndicator: TypingIndicator = {
        conversationId,
        userId: currentUserId,
        userName: 'You',
        timestamp: new Date().toISOString(),
      };
      indicators.push(newIndicator);
    } else {
      const filtered = indicators.filter(
        (i: TypingIndicator) => !(i.conversationId === conversationId && i.userId === currentUserId)
      );
      localStorage.setItem(TYPING_KEY, JSON.stringify(filtered));
      return;
    }
    
    localStorage.setItem(TYPING_KEY, JSON.stringify(indicators));
  };

  const markMessageAsRead = (messageId: string) => {
    const stored = localStorage.getItem(MESSAGES_KEY);
    if (!stored) return;

    const allMessages: ChatMessage[] = JSON.parse(stored);
    const updated = allMessages.map(m =>
      m.id === messageId
        ? { ...m, read: true, readAt: new Date().toISOString() }
        : m
    );

    localStorage.setItem(MESSAGES_KEY, JSON.stringify(updated));
    setMessages(messages.map(m =>
      m.id === messageId
        ? { ...m, read: true, readAt: new Date().toISOString() }
        : m
    ));
  };

  const updateConversationLastMessage = (conversationId: string, content: string) => {
    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    if (!stored) return;

    const allConversations: Conversation[] = JSON.parse(stored);
    const updated = allConversations.map(c =>
      c.id === conversationId
        ? {
            ...c,
            lastMessage: content.substring(0, 50),
            lastMessageTime: new Date().toISOString(),
          }
        : c
    );

    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updated));
    loadConversations();
  };

  const markAsRead = (conversationId: string) => {
    const stored = localStorage.getItem(CONVERSATIONS_KEY);
    if (!stored) return;

    const allConversations: Conversation[] = JSON.parse(stored);
    const updated = allConversations.map(c =>
      c.id === conversationId ? { ...c, unreadCount: 0 } : c
    );

    localStorage.setItem(CONVERSATIONS_KEY, JSON.stringify(updated));
    loadConversations();
  };

  const startCall = (conversationId: string, type: 'voice' | 'video') => {
    const call: VoiceVideoCall = {
      id: `call_${Date.now()}`,
      conversationId,
      callerId: currentUserId,
      callerName: 'You',
      receiverId: 'other_user',
      type,
      status: 'ringing',
      startTime: new Date().toISOString(),
    };

    const stored = localStorage.getItem(CALLS_KEY);
    const allCalls = stored ? JSON.parse(stored) : [];
    allCalls.push(call);
    localStorage.setItem(CALLS_KEY, JSON.stringify(allCalls));

    setActiveCall(call);

    // Simulate answer after 3 seconds
    setTimeout(() => {
      answerCall(call.id);
    }, 3000);
  };

  const answerCall = (callId: string) => {
    const stored = localStorage.getItem(CALLS_KEY);
    if (!stored) return;

    const allCalls: VoiceVideoCall[] = JSON.parse(stored);
    const updated = allCalls.map(c =>
      c.id === callId ? { ...c, status: 'active' as CallStatus } : c
    );

    localStorage.setItem(CALLS_KEY, JSON.stringify(updated));
    const activeCall = updated.find(c => c.id === callId);
    if (activeCall) setActiveCall(activeCall);
  };

  const endCall = (callId: string) => {
    const stored = localStorage.getItem(CALLS_KEY);
    if (!stored) return;

    const allCalls: VoiceVideoCall[] = JSON.parse(stored);
    const call = allCalls.find(c => c.id === callId);
    if (!call) return;

    const duration = Math.floor(
      (new Date().getTime() - new Date(call.startTime).getTime()) / 1000
    );

    const updated = allCalls.map(c =>
      c.id === callId
        ? {
            ...c,
            status: 'ended' as CallStatus,
            endTime: new Date().toISOString(),
            duration,
          }
        : c
    );

    localStorage.setItem(CALLS_KEY, JSON.stringify(updated));
    setActiveCall(null);
  };

  const sendNotification = (conversationId: string, content: string) => {
    if ('Notification' in window && Notification.permission === 'granted') {
      new Notification('Tin nhắn mới', {
        body: content.substring(0, 100),
        icon: '/vite.svg',
      });
    }
  };

  const requestNotificationPermission = async () => {
    if ('Notification' in window) {
      const permission = await Notification.requestPermission();
      return permission === 'granted';
    }
    return false;
  };

  return {
    conversations,
    messages,
    activeConversationId,
    activeCall,
    typingUsers,
    loading,
    setActiveConversationId,
    startConversation,
    createGroupChat,
    sendMessage,
    sendTypingIndicator,
    markAsRead,
    markMessageAsRead,
    startCall,
    answerCall,
    endCall,
    requestNotificationPermission,
  };
};