// src/pages/Chat/Chat.tsx
import { useState, useRef, useEffect } from 'react';
import { useChat } from '../../hooks/useChat';
import { useFriends } from '../../hooks/useFriends';

export default function Chat() {
  const currentUserId = 'user_123';
  const { friends } = useFriends(currentUserId);
  const {
    conversations,
    messages,
    activeConversationId,
    activeCall,
    typingUsers,
    setActiveConversationId,
    startConversation,
    createGroupChat,
    sendMessage,
    sendTypingIndicator,
    markMessageAsRead,
    startCall,
    endCall,
    requestNotificationPermission,
  } = useChat(currentUserId);

  const [messageInput, setMessageInput] = useState('');
  const [showEmojiPicker, setShowEmojiPicker] = useState(false);
  const [showGroupModal, setShowGroupModal] = useState(false);
  const [selectedMembers, setSelectedMembers] = useState<string[]>([]);
  const [groupName, setGroupName] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);
  const typingTimeoutRef = useRef<number | undefined>(undefined);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  useEffect(() => {
    requestNotificationPermission();
  }, []);

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setMessageInput(e.target.value);
    
    if (!isTyping && activeConversationId) {
      setIsTyping(true);
      sendTypingIndicator(activeConversationId, true);
    }

    if (typingTimeoutRef.current) {
      clearTimeout(typingTimeoutRef.current);
    }

    typingTimeoutRef.current = setTimeout(() => {
      setIsTyping(false);
      if (activeConversationId) {
        sendTypingIndicator(activeConversationId, false);
      }
    }, 2000);
  };

  const handleSendMessage = () => {
    if (messageInput.trim() && activeConversationId) {
      sendMessage(activeConversationId, messageInput.trim());
      setMessageInput('');
      setIsTyping(false);
      if (activeConversationId) {
        sendTypingIndicator(activeConversationId, false);
      }
    }
  };

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file && activeConversationId) {
      const reader = new FileReader();
      reader.onload = (event) => {
        const attachment = {
          id: `file_${Date.now()}`,
          name: file.name,
          url: event.target?.result as string,
          type: file.type,
          size: file.size,
        };

        if (file.type.startsWith('image/')) {
          sendMessage(activeConversationId, `Đã gửi ảnh: ${file.name}`, 'image', attachment);
        } else {
          sendMessage(activeConversationId, `Đã gửi file: ${file.name}`, 'file', attachment);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleKeyPress = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSendMessage();
    }
  };

  const handleCreateGroup = () => {
    if (groupName && selectedMembers.length > 0) {
      createGroupChat(selectedMembers, groupName);
      setShowGroupModal(false);
      setGroupName('');
      setSelectedMembers([]);
    }
  };

  const emojis = ['😊', '😂', '❤️', '👍', '🔥', '🎉', '😍', '🤔', '👏', '💪'];

  const activeConversation = conversations.find(c => c.id === activeConversationId);
  const activeTyping = typingUsers.find(t => t.conversationId === activeConversationId);

  return (
    <div className="h-screen flex">
      {/* Sidebar */}
      <div className="w-80 bg-white border-r flex flex-col">
        <div className="p-4 border-b flex items-center justify-between">
          <h2 className="text-xl font-bold">Tin nhắn</h2>
          <button
            onClick={() => setShowGroupModal(true)}
            className="p-2 hover:bg-gray-100 rounded-full transition"
            title="Tạo nhóm chat"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17 20h5v-2a3 3 0 00-5.356-1.857M17 20H7m10 0v-2c0-.656-.126-1.283-.356-1.857M7 20H2v-2a3 3 0 015.356-1.857M7 20v-2c0-.656.126-1.283.356-1.857m0 0a5.002 5.002 0 019.288 0M15 7a3 3 0 11-6 0 3 3 0 016 0zm6 3a2 2 0 11-4 0 2 2 0 014 0zM7 10a2 2 0 11-4 0 2 2 0 014 0z" />
            </svg>
          </button>
        </div>

        <div className="flex-1 overflow-y-auto">
          {conversations.length === 0 ? (
            <div className="p-4 text-center text-gray-500">
              <p className="mb-2">Chưa có cuộc trò chuyện</p>
              <p className="text-sm">Chọn bạn bè để bắt đầu!</p>
            </div>
          ) : (
            conversations.map((conv) => (
              <div
                key={conv.id}
                onClick={() => setActiveConversationId(conv.id)}
                className={`p-4 border-b cursor-pointer hover:bg-gray-50 transition ${
                  activeConversationId === conv.id ? 'bg-blue-50' : ''
                }`}
              >
                <div className="flex items-center gap-3">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                      {conv.isGroup ? '👥' : (conv.participantName?.charAt(0).toUpperCase() || '?')}
                    </div>
                    {!conv.isGroup && conv.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex justify-between items-center">
                      <h3 className="font-semibold truncate">
                        {conv.isGroup ? conv.groupName : conv.participantName}
                      </h3>
                      {conv.lastMessageTime && (
                        <span className="text-xs text-gray-500">
                          {new Date(conv.lastMessageTime).toLocaleTimeString('vi-VN', {
                            hour: '2-digit',
                            minute: '2-digit',
                          })}
                        </span>
                      )}
                    </div>
                    <div className="flex items-center gap-2">
                      <p className="text-sm text-gray-600 truncate">
                        {conv.isTyping ? (
                          <span className="text-blue-600 italic">Đang gõ...</span>
                        ) : (
                          conv.lastMessage || 'Bắt đầu cuộc trò chuyện'
                        )}
                      </p>
                      {conv.unreadCount > 0 && (
                        <span className="bg-blue-600 text-white text-xs rounded-full px-2 py-0.5">
                          {conv.unreadCount}
                        </span>
                      )}
                    </div>
                  </div>
                </div>
              </div>
            ))
          )}
        </div>

        {/* Friends List */}
        <div className="border-t p-4 max-h-48 overflow-y-auto">
          <h3 className="text-sm font-semibold text-gray-600 mb-2">Bạn bè</h3>
          <div className="space-y-2">
            {friends.slice(0, 5).map((friend) => (
              <div
                key={friend.id}
                onClick={() => startConversation(friend.id, friend.userName)}
                className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer transition"
              >
                <div className="relative">
                  <div className="w-8 h-8 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white text-xs font-bold">
                    {friend.userName.charAt(0).toUpperCase()}
                  </div>
                  {friend.isOnline && (
                    <div className="absolute bottom-0 right-0 w-2 h-2 bg-green-500 rounded-full border border-white"></div>
                  )}
                </div>
                <span className="text-sm">{friend.userName}</span>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Main Chat Area */}
      <div className="flex-1 flex flex-col bg-gray-50">
        {activeConversationId ? (
          <>
            {/* Chat Header */}
            <div className="bg-white border-b p-4 flex items-center justify-between">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold">
                  {activeConversation?.isGroup ? '👥' : activeConversation?.participantName?.charAt(0).toUpperCase()}
                </div>
                <div>
                  <h3 className="font-semibold">
                    {activeConversation?.isGroup ? activeConversation.groupName : activeConversation?.participantName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    {activeTyping ? (
                      <span className="text-blue-600 italic">Đang gõ...</span>
                    ) : activeConversation?.isOnline ? (
                      'Đang hoạt động'
                    ) : (
                      'Không hoạt động'
                    )}
                  </p>
                </div>
              </div>

              <div className="flex gap-2">
                <button
                  onClick={() => startCall(activeConversationId, 'voice')}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  title="Gọi thoại"
                >
                  <svg className="w-6 h-6 text-green-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z" />
                  </svg>
                </button>
                <button
                  onClick={() => startCall(activeConversationId, 'video')}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  title="Gọi video"
                >
                  <svg className="w-6 h-6 text-blue-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              </div>
            </div>

            {/* Messages */}
            <div className="flex-1 overflow-y-auto p-4 space-y-4">
              {messages.map((msg, index) => {
                const isSent = msg.senderId === currentUserId;
                const showReadReceipt = isSent && msg.read && index === messages.length - 1;
                
                return (
                  <div key={msg.id}>
                    <div className={`flex ${isSent ? 'justify-end' : 'justify-start'}`}>
                      <div className={`max-w-xs lg:max-w-md ${isSent ? 'items-end' : 'items-start'} flex flex-col`}>
                        {msg.type === 'image' && msg.attachment && (
                          <img
                            src={msg.attachment.url}
                            alt={msg.attachment.name}
                            className="rounded-lg mb-2 max-w-full"
                          />
                        )}
                        
                        {msg.type === 'file' && msg.attachment && (
                          <div className={`flex items-center gap-2 p-3 rounded-lg mb-2 ${
                            isSent ? 'bg-blue-600 text-white' : 'bg-white border'
                          }`}>
                            <svg className="w-8 h-8" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                            </svg>
                            <div className="flex-1">
                              <p className="font-semibold text-sm">{msg.attachment.name}</p>
                              <p className="text-xs opacity-75">
                                {(msg.attachment.size / 1024).toFixed(1)} KB
                              </p>
                            </div>
                          </div>
                        )}

                        <div className={`px-4 py-2 rounded-2xl ${
                          isSent ? 'bg-blue-600 text-white' : 'bg-white text-gray-800 border'
                        }`}>
                          <p className="break-words">{msg.content}</p>
                          <div className="flex items-center gap-1 mt-1">
                            <p className={`text-xs ${isSent ? 'text-blue-100' : 'text-gray-500'}`}>
                              {new Date(msg.timestamp).toLocaleTimeString('vi-VN', {
                                hour: '2-digit',
                                minute: '2-digit',
                              })}
                            </p>
                            {showReadReceipt && (
                              <svg className="w-4 h-4 text-blue-300" fill="currentColor" viewBox="0 0 20 20">
                                <path d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                                <path d="M12.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z" />
                              </svg>
                            )}
                          </div>
                        </div>
                      </div>
                    </div>
                  </div>
                );
              })}
              <div ref={messagesEndRef} />
            </div>

            {/* Message Input */}
            <div className="bg-white border-t p-4">
              {showEmojiPicker && (
                <div className="mb-2 flex gap-2 flex-wrap">
                  {emojis.map((emoji) => (
                    <button
                      key={emoji}
                      onClick={() => {
                        setMessageInput(messageInput + emoji);
                        setShowEmojiPicker(false);
                      }}
                      className="text-2xl hover:scale-125 transition"
                    >
                      {emoji}
                    </button>
                  ))}
                </div>
              )}
              
              <div className="flex gap-2 items-center">
                <input
                  ref={fileInputRef}
                  type="file"
                  onChange={handleFileUpload}
                  className="hidden"
                  accept="image/*,.pdf,.doc,.docx"
                />
                
                <button
                  onClick={() => fileInputRef.current?.click()}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  title="Gửi file"
                >
                  <svg className="w-6 h-6 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                  </svg>
                </button>

                <button
                  onClick={() => setShowEmojiPicker(!showEmojiPicker)}
                  className="p-2 hover:bg-gray-100 rounded-full transition"
                  title="Emoji"
                >
                  <span className="text-2xl">😊</span>
                </button>

                <input
                  type="text"
                  value={messageInput}
                  onChange={handleInputChange}
                  onKeyPress={handleKeyPress}
                  placeholder="Nhập tin nhắn..."
                  className="flex-1 px-4 py-2 border rounded-full focus:outline-none focus:ring-2 focus:ring-blue-500"
                />
                
                <button
                  onClick={handleSendMessage}
                  disabled={!messageInput.trim()}
                  className="px-6 py-2 bg-blue-600 text-white rounded-full hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
                >
                  Gửi
                </button>
              </div>
            </div>
          </>
        ) : (
          <div className="flex-1 flex items-center justify-center text-gray-500">
            <div className="text-center">
              <div className="text-6xl mb-4">💬</div>
              <p className="text-xl font-semibold mb-2">Chọn một cuộc trò chuyện</p>
              <p className="text-sm">Hoặc bắt đầu chat với bạn bè</p>
            </div>
          </div>
        )}
      </div>

      {/* Call Modal */}
      {activeCall && (
        <div className="fixed inset-0 bg-black bg-opacity-75 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-8 max-w-md w-full text-center">
            <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white text-4xl">
              {activeCall.type === 'video' ? '📹' : '📞'}
            </div>
            
            <h3 className="text-2xl font-bold mb-2">
              {activeCall.status === 'ringing' && 'Đang gọi...'}
              {activeCall.status === 'active' && `Cuộc gọi ${activeCall.type === 'video' ? 'video' : 'thoại'}`}
            </h3>
            
            <p className="text-gray-600 mb-6">
              {activeConversation?.isGroup ? activeConversation.groupName : activeConversation?.participantName}
            </p>

            {activeCall.status === 'active' && (
              <div className="text-4xl mb-6 animate-pulse">
                {Math.floor((Date.now() - new Date(activeCall.startTime).getTime()) / 1000)}s
              </div>
            )}

            <div className="flex gap-4 justify-center">
              {activeCall.status === 'ringing' && (
                <button className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition">
                  <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5.586 15H4a1 1 0 01-1-1v-4a1 1 0 011-1h1.586l4.707-4.707C10.923 3.663 12 4.109 12 5v14c0 .891-1.077 1.337-1.707.707L5.586 15z" />
                  </svg>
                </button>
              )}
              
              <button
                onClick={() => endCall(activeCall.id)}
                className="w-16 h-16 bg-red-500 rounded-full flex items-center justify-center hover:bg-red-600 transition"
              >
                <svg className="w-8 h-8 text-white" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                </svg>
              </button>

              {activeCall.type === 'video' && activeCall.status === 'active' && (
                <button className="w-16 h-16 bg-gray-200 rounded-full flex items-center justify-center hover:bg-gray-300 transition">
                  <svg className="w-8 h-8 text-gray-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 10l4.553-2.276A1 1 0 0121 8.618v6.764a1 1 0 01-1.447.894L15 14M5 18h8a2 2 0 002-2V8a2 2 0 00-2-2H5a2 2 0 00-2 2v8a2 2 0 002 2z" />
                  </svg>
                </button>
              )}
            </div>
          </div>
        </div>
      )}

      {/* Group Chat Modal */}
      {showGroupModal && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white rounded-lg p-6 max-w-md w-full">
            <h3 className="text-xl font-bold mb-4">Tạo nhóm chat</h3>
            
            <input
              type="text"
              value={groupName}
              onChange={(e) => setGroupName(e.target.value)}
              placeholder="Tên nhóm..."
              className="w-full px-4 py-2 border rounded-lg mb-4 focus:outline-none focus:ring-2 focus:ring-blue-500"
            />

            <div className="mb-4 max-h-48 overflow-y-auto">
              <p className="text-sm font-semibold mb-2">Chọn thành viên:</p>
              {friends.map((friend) => (
                <label key={friend.id} className="flex items-center gap-2 p-2 hover:bg-gray-50 rounded cursor-pointer">
                  <input
                    type="checkbox"
                    checked={selectedMembers.includes(friend.id)}
                    onChange={(e) => {
                      if (e.target.checked) {
                        setSelectedMembers([...selectedMembers, friend.id]);
                      } else {
                        setSelectedMembers(selectedMembers.filter(id => id !== friend.id));
                      }
                    }}
                    className="w-4 h-4"
                  />
                  <span>{friend.userName}</span>
                </label>
              ))}
            </div>

            <div className="flex gap-2 justify-end">
              <button
                onClick={() => {
                  setShowGroupModal(false);
                  setGroupName('');
                  setSelectedMembers([]);
                }}
                className="px-4 py-2 bg-gray-200 rounded-lg hover:bg-gray-300 transition"
              >
                Hủy
              </button>
              <button
                onClick={handleCreateGroup}
                disabled={!groupName || selectedMembers.length === 0}
                className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition"
              >
                Tạo nhóm
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}