// src/pages/Friends/Friends.tsx
import { useState } from 'react';
import { useFriends } from '../../hooks/useFriends';
import { useNavigate } from '@tanstack/react-router';
import { useAuth } from '../../context/AuthContext';

// Mock users for demo - Trong thực tế dùng API
const MOCK_USERS = [
  { id: 'user_1', name: 'Nguyễn Văn A', email: 'vana@example.com' },
  { id: 'user_2', name: 'Trần Thị B', email: 'thib@example.com' },
  { id: 'user_3', name: 'Lê Văn C', email: 'vanc@example.com' },
  { id: 'user_4', name: 'Phạm Thị D', email: 'thid@example.com' },
  { id: 'user_5', name: 'Hoàng Văn E', email: 'vane@example.com' },
];

export default function Friends() {
  const { user } = useAuth();
  const currentUserId = user?.id || 'user_123';
  const navigate = useNavigate();
  const {
    friends,
    requests,
    loading,
    sendFriendRequest,
    acceptFriendRequest,
    rejectFriendRequest,
    removeFriend,
  } = useFriends(currentUserId);

  const [activeTab, setActiveTab] = useState<'friends' | 'requests' | 'search'>('friends');
  const [searchQuery, setSearchQuery] = useState('');
  const [searchResults, setSearchResults] = useState<typeof MOCK_USERS>([]);

  const handleSearch = () => {
    if (!searchQuery.trim()) {
      setSearchResults([]);
      return;
    }

    const query = searchQuery.toLowerCase();
    const results = MOCK_USERS.filter(
      (u) =>
        u.id !== currentUserId &&
        (u.name.toLowerCase().includes(query) ||
          u.email.toLowerCase().includes(query))
    );
    setSearchResults(results);
  };

  const handleSendRequest = (toUserId: string, toUserName: string) => {
    sendFriendRequest(toUserId, toUserName);
    alert(`Đã gửi lời mời kết bạn tới ${toUserName}!`);
    setSearchQuery('');
    setSearchResults([]);
  };

  const startChat = (friendId: string) => {
    navigate({ to: '/chat', search: { friendId } });
  };

  if (loading) {
    return (
      <div className="flex justify-center items-center h-64">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-blue-600"></div>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto px-4 py-8">
      <h1 className="text-3xl font-bold mb-6">Bạn bè</h1>

      {/* Search Section */}
      <div className="bg-white rounded-lg shadow p-6 mb-6">
        <h2 className="text-xl font-semibold mb-4">Tìm kiếm bạn bè</h2>
        <div className="flex gap-2">
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => {
              setSearchQuery(e.target.value);
              // Auto search on type
              const query = e.target.value.toLowerCase();
              if (query) {
                const results = MOCK_USERS.filter(
                  (u) =>
                    u.id !== currentUserId &&
                    (u.name.toLowerCase().includes(query) ||
                      u.email.toLowerCase().includes(query))
                );
                setSearchResults(results);
              } else {
                setSearchResults([]);
              }
            }}
            onKeyPress={(e) => e.key === 'Enter' && handleSearch()}
            placeholder="Nhập tên hoặc email..."
            className="flex-1 px-4 py-2 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <button
            onClick={handleSearch}
            className="px-6 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
          >
            Tìm kiếm
          </button>
        </div>

        {/* Suggested Users (show when search is empty) */}
        {!searchQuery && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-600 font-semibold">Gợi ý kết bạn:</p>
            {MOCK_USERS.filter(u => u.id !== currentUserId).slice(0, 3).map((user) => (
              <div
                key={user.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold">
                    {user.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSendRequest(user.id, user.name)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  Kết bạn
                </button>
              </div>
            ))}
          </div>
        )}

        {/* Search Results */}
        {searchQuery && searchResults.length > 0 && (
          <div className="mt-4 space-y-2">
            <p className="text-sm text-gray-600 font-semibold">Kết quả tìm kiếm ({searchResults.length}):</p>
            {searchResults.map((result) => (
              <div
                key={result.id}
                className="flex items-center justify-between p-3 bg-gray-50 rounded-lg hover:bg-gray-100 transition"
              >
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-purple-500 to-pink-600 flex items-center justify-center text-white font-bold">
                    {result.name.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <p className="font-semibold">{result.name}</p>
                    <p className="text-sm text-gray-500">{result.email}</p>
                  </div>
                </div>
                <button
                  onClick={() => handleSendRequest(result.id, result.name)}
                  className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition text-sm"
                >
                  Kết bạn
                </button>
              </div>
            ))}
          </div>
        )}

        {searchQuery && searchResults.length === 0 && (
          <p className="mt-4 text-sm text-gray-500">Không tìm thấy người dùng nào</p>
        )}
      </div>

      {/* Tabs */}
      <div className="flex gap-4 mb-6 border-b">
        <button
          onClick={() => setActiveTab('friends')}
          className={`pb-2 px-4 font-semibold transition ${
            activeTab === 'friends'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Danh sách bạn bè ({friends.length})
        </button>
        <button
          onClick={() => setActiveTab('requests')}
          className={`pb-2 px-4 font-semibold transition relative ${
            activeTab === 'requests'
              ? 'border-b-2 border-blue-600 text-blue-600'
              : 'text-gray-600 hover:text-gray-800'
          }`}
        >
          Lời mời kết bạn ({requests.length})
          {requests.length > 0 && (
            <span className="absolute -top-1 -right-1 bg-red-500 text-white text-xs rounded-full h-5 w-5 flex items-center justify-center">
              {requests.length}
            </span>
          )}
        </button>
      </div>

      {/* Friends List */}
      {activeTab === 'friends' && (
        <div className="space-y-4">
          {friends.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Bạn chưa có bạn bè nào</p>
              <p className="text-sm mt-2">Hãy tìm kiếm và thêm bạn bè để bắt đầu chat!</p>
            </div>
          ) : (
            friends.map((friend) => (
              <div
                key={friend.id}
                className="bg-white rounded-lg shadow p-4 flex items-center justify-between hover:shadow-md transition"
              >
                <div className="flex items-center gap-4">
                  <div className="relative">
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-blue-500 to-purple-600 flex items-center justify-center text-white font-bold text-lg">
                      {friend.userName.charAt(0).toUpperCase()}
                    </div>
                    {friend.isOnline && (
                      <div className="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white"></div>
                    )}
                  </div>
                  <div>
                    <h3 className="font-semibold">{friend.userName}</h3>
                    <p className="text-sm text-gray-500">
                      {friend.isOnline ? 'Đang hoạt động' : 'Không hoạt động'}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => startChat(friend.id)}
                    className="px-4 py-2 bg-blue-600 text-white rounded-lg hover:bg-blue-700 transition"
                  >
                    Nhắn tin
                  </button>
                  <button
                    onClick={() => {
                      if (confirm('Bạn có chắc muốn xóa bạn bè này?')) {
                        removeFriend(friend.id);
                      }
                    }}
                    className="px-4 py-2 bg-red-100 text-red-600 rounded-lg hover:bg-red-200 transition"
                  >
                    Xóa
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      {/* Friend Requests */}
      {activeTab === 'requests' && (
        <div className="space-y-4">
          {requests.length === 0 ? (
            <div className="text-center py-12 text-gray-500">
              <p className="text-lg">Không có lời mời kết bạn nào</p>
            </div>
          ) : (
            requests.map((request) => (
              <div
                key={request.id}
                className="bg-white rounded-lg shadow p-4 flex items-center justify-between hover:shadow-md transition"
              >
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-gradient-to-br from-green-500 to-teal-600 flex items-center justify-center text-white font-bold text-lg">
                    {request.fromUserName.charAt(0).toUpperCase()}
                  </div>
                  <div>
                    <h3 className="font-semibold">{request.fromUserName}</h3>
                    <p className="text-sm text-gray-500">
                      {new Date(request.createdAt).toLocaleDateString('vi-VN')}
                    </p>
                  </div>
                </div>
                <div className="flex gap-2">
                  <button
                    onClick={() => acceptFriendRequest(request.id)}
                    className="px-4 py-2 bg-green-600 text-white rounded-lg hover:bg-green-700 transition"
                  >
                    Chấp nhận
                  </button>
                  <button
                    onClick={() => rejectFriendRequest(request.id)}
                    className="px-4 py-2 bg-gray-200 text-gray-700 rounded-lg hover:bg-gray-300 transition"
                  >
                    Từ chối
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      )}

      
    </div>
  );
}