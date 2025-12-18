import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Link } from "@tanstack/react-router";
import Card from "../../components/Card";
import { useAuth } from "../../context/AuthContext";
import { Clock, Eye, Heart, Trash2, Calendar } from "lucide-react";
import { Button } from "../../components/ui/button";

const BASE_URL = import.meta.env.PROD 
  ? "https://693a3c10c8d59937aa0a30c1.mockapi.io"
  : "/api";

type Post = {
  id: string;
  title: string;
  body: string;
  authorId?: string;
  images?: string[];
  likes?: string[];
  views?: number;
  createdAt?: string;
};

type ReadingHistoryItem = {
  postId: string;
  readAt: string;
  post?: Post;
};

export default function ReadingHistory() {
  const { user } = useAuth();

  // Lấy lịch sử đọc từ localStorage
  const getReadingHistory = (): ReadingHistoryItem[] => {
    if (!user) return [];
    const history = localStorage.getItem(`reading_history_${user.id}`);
    return history ? JSON.parse(history) : [];
  };

  const history = getReadingHistory();
  const postIds = history.map(h => h.postId);

  // Fetch thông tin các bài viết đã đọc
  const { data: posts = [], isLoading } = useQuery({
    queryKey: ["reading-history-posts", postIds],
    queryFn: async () => {
      if (postIds.length === 0) return [];
      const promises = postIds.map(id => 
        axios.get(`${BASE_URL}/posts/${id}`).catch(() => null)
      );
      const results = await Promise.all(promises);
      return results.filter(r => r !== null).map(r => r!.data);
    },
    enabled: postIds.length > 0,
  });

  const clearHistory = () => {
    if (!user) return;
    localStorage.removeItem(`reading_history_${user.id}`);
    window.location.reload();
  };

  const removeFromHistory = (postId: string) => {
    if (!user) return;
    const newHistory = history.filter(h => h.postId !== postId);
    localStorage.setItem(`reading_history_${user.id}`, JSON.stringify(newHistory));
    window.location.reload();
  };

  // Merge history với post data
  const historyWithPosts = history.map(h => ({
    ...h,
    post: posts.find(p => p.id === h.postId)
  })).filter(h => h.post);

  if (!user) {
    return (
      <div className="container py-16 text-center">
        <p className="text-gray-600">Bạn cần đăng nhập để xem lịch sử đọc</p>
      </div>
    );
  }

  if (isLoading) {
    return (
      <div className="container py-16 text-center">
        <p className="text-gray-600">Đang tải lịch sử...</p>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="container py-10 max-w-6xl">
        {/* Header */}
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent flex items-center gap-3">
              <Clock className="h-10 w-10 text-blue-600" />
              Lịch sử đã đọc
            </h1>
            <p className="text-gray-600 mt-2">
              {historyWithPosts.length} bài viết đã đọc
            </p>
          </div>

          {historyWithPosts.length > 0 && (
            <Button
              variant="outline"
              onClick={clearHistory}
              className="text-red-600 border-red-300 hover:bg-red-50"
            >
              <Trash2 className="h-4 w-4 mr-2" />
              Xóa tất cả
            </Button>
          )}
        </div>

        {/* Empty State */}
        {historyWithPosts.length === 0 && (
          <div className="text-center py-16 bg-white rounded-2xl shadow-md">
            <Clock className="h-16 w-16 text-gray-300 mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-gray-700 mb-2">
              Chưa có lịch sử đọc
            </h3>
            <p className="text-gray-500 mb-6">
              Bắt đầu khám phá và đọc các bài viết thú vị!
            </p>
            <Button asChild>
              <Link to="/">Khám phá bài viết</Link>
            </Button>
          </div>
        )}

        {/* History List */}
        <div className="space-y-4">
          {historyWithPosts.map(({ postId, readAt, post }) => {
            if (!post) return null;

            const thumbnail = post.images?.[0] || `https://unsplash.it/400/250?random=${post.id}`;
            
            let decodedBody = post.body;
            try {
              decodedBody = decodeURIComponent(post.body);
            } catch {}

            const readDate = new Date(readAt);
            const now = new Date();
            const diffHours = Math.floor((now.getTime() - readDate.getTime()) / (1000 * 60 * 60));
            
            let timeAgo = "";
            if (diffHours < 1) timeAgo = "Vừa xem";
            else if (diffHours < 24) timeAgo = `${diffHours} giờ trước`;
            else if (diffHours < 48) timeAgo = "Hôm qua";
            else timeAgo = readDate.toLocaleDateString("vi-VN");

            return (
              <Card
                key={postId}
                className="group overflow-hidden border-0 rounded-xl shadow-md hover:shadow-xl transition-all duration-300 bg-white"
              >
                <div className="flex gap-4 p-4">
                  {/* Thumbnail */}
                  <Link 
                    to={`/post/${post.id}`}
                    className="flex-shrink-0"
                  >
                    <img
                      src={thumbnail}
                      alt={post.title}
                      className="w-48 h-32 object-cover rounded-lg group-hover:scale-105 transition-transform duration-300"
                    />
                  </Link>

                  {/* Content */}
                  <div className="flex-1 flex flex-col justify-between min-w-0">
                    <div>
                      <h3 className="text-xl font-bold line-clamp-2 group-hover:text-blue-600 transition-colors mb-2">
                        <Link to={`/post/${post.id}`} className="hover:underline">
                          {post.title}
                        </Link>
                      </h3>

                      <div
                        className="text-sm text-gray-600 line-clamp-2 mb-3"
                        dangerouslySetInnerHTML={{ __html: decodedBody }}
                      />
                    </div>

                    {/* Stats & Actions */}
                    <div className="flex items-center justify-between">
                      <div className="flex items-center gap-4 text-sm text-gray-500">
                        <div className="flex items-center gap-1">
                          <Calendar className="h-4 w-4" />
                          {timeAgo}
                        </div>

                        <div className="flex items-center gap-1">
                          <Eye className="h-4 w-4" />
                          {post.views || 0} lượt xem
                        </div>

                        <div className="flex items-center gap-1">
                          <Heart className="h-4 w-4" />
                          {post.likes?.length || 0} thích
                        </div>
                      </div>

                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          asChild
                          className="hover:bg-blue-50 hover:text-blue-600"
                        >
                          <Link to={`/post/${post.id}`}>
                            Đọc lại
                          </Link>
                        </Button>

                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => removeFromHistory(postId)}
                          className="text-red-600 hover:bg-red-50"
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </div>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>
      </div>
    </div>
  );
}