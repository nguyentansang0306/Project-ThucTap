import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import axios from "axios";
import Card from "../../components/Card";
import { Button } from "../../components/ui/button";
import { useAuth } from "../../context/AuthContext";
import { Link } from "@tanstack/react-router";
import { Heart, Eye, Edit, Trash2, Globe, Lock } from "lucide-react";
import Swal from "sweetalert2";

const BASE_URL = import.meta.env.PROD 
  ? "https://693a3c10c8d59937aa0a30c1.mockapi.io"
  : "/api";

type Post = {
  id: string;
  title: string;
  body: string;
  authorId: string;
  isPublic: boolean;
  images?: string[];
  likes?: string[];
  views?: number;
};

const fetchPosts = async (userId: string): Promise<Post[]> => {
  try {
    const res = await axios.get(`${BASE_URL}/posts?authorId=${userId}`);
    return res.data;
  } catch (err: any) {
    if (err.response?.status === 404) return [];
    throw err;
  }
};

export default function DashboardMine() {
  const { user } = useAuth();
  const queryClient = useQueryClient();

  const { data = [], isLoading, error } = useQuery({
    queryKey: ["my-posts"],
    queryFn: () => fetchPosts(user!.id),
    enabled: !!user,
  });

  const deletePost = useMutation({
    mutationFn: async (id: string) => axios.delete(`${BASE_URL}/posts/${id}`),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-posts"] });
      Swal.fire({
        title: "Đã xóa!",
        text: "Bài viết của bạn đã được xóa thành công.",
        icon: "success",
        confirmButtonText: "OK",
        confirmButtonColor: "#10b981"
      });
    },
    onError: () => {
      Swal.fire({
        title: "Lỗi!",
        text: "Không thể xóa bài viết. Vui lòng thử lại.",
        icon: "error",
        confirmButtonText: "OK",
        confirmButtonColor: "#ef4444"
      });
    }
  });

  const handleDelete = (postId: string, postTitle: string) => {
    Swal.fire({
      title: "Bạn có chắc chắn?",
      text: `Bạn muốn xóa bài viết "${postTitle}"? Hành động này không thể hoàn tác!`,
      icon: "warning",
      showCancelButton: true,
      confirmButtonColor: "#ef4444",
      cancelButtonColor: "#6b7280",
      confirmButtonText: "Xóa",
      cancelButtonText: "Hủy",
      reverseButtons: true
    }).then((result) => {
      if (result.isConfirmed) {
        deletePost.mutate(postId);
      }
    });
  };

  if (!user) return <p>Bạn cần đăng nhập để xem bài viết của mình.</p>;
  if (isLoading) return <p>Đang tải...</p>;
  if (error) return <p className="text-red-500">Lỗi khi tải dữ liệu.</p>;

  return (
    <div className="container py-10 max-w-7xl space-y-6">
      <div className="flex items-center justify-between mb-8">
        <h2 className="text-4xl font-bold bg-gradient-to-r from-blue-600 to-purple-600 bg-clip-text text-transparent">
          📝 Bài viết của tôi
        </h2>
        <Button asChild className="bg-gradient-to-r from-blue-600 to-purple-600 hover:from-blue-700 hover:to-purple-700">
          <Link to="/dashboard/create">+ Tạo bài viết mới</Link>
        </Button>
      </div>

      {data.length === 0 && (
        <div className="text-center py-16 bg-gradient-to-br from-gray-50 to-gray-100 rounded-2xl">
          <p className="text-gray-500 text-lg">Bạn chưa có bài viết nào.</p>
          <Button asChild className="mt-4">
            <Link to="/dashboard/create">Tạo bài viết đầu tiên</Link>
          </Button>
        </div>
      )}

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {data.map((post) => {
          const thumbnail =
            post.images?.[0] ||
            `https://unsplash.it/600/400?random=${post.id}`;

          let decodedBody = post.body;
          try {
            decodedBody = decodeURIComponent(post.body);
          } catch {}

          const isLiked = post.likes?.includes(user.id);

          return (
            <Card
              key={post.id}
              className="group overflow-hidden border-0 rounded-2xl shadow-md hover:shadow-2xl transition-all duration-300 bg-white transform hover:-translate-y-2"
            >
              {/* ✨ Thumbnail với overlay gradient */}
              <div className="relative overflow-hidden h-56">
                <img
                  src={thumbnail}
                  alt="Thumbnail"
                  className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                />
                
                {/* Gradient overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/20 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />

                {/* Badge trạng thái */}
                <div
                  className={`absolute top-4 right-4 px-3 py-1.5 text-xs font-semibold rounded-full backdrop-blur-md shadow-lg flex items-center gap-1.5 ${
                    post.isPublic
                      ? "bg-emerald-500/90 text-white"
                      : "bg-slate-700/90 text-white"
                  }`}
                >
                  {post.isPublic ? (
                    <>
                      <Globe className="h-3 w-3" />
                      Công khai
                    </>
                  ) : (
                    <>
                      <Lock className="h-3 w-3" />
                      Riêng tư
                    </>
                  )}
                </div>

                {/* Quick actions on hover */}
                <div className="absolute bottom-4 right-4 flex gap-2 opacity-0 group-hover:opacity-100 transition-all duration-300 transform translate-y-2 group-hover:translate-y-0">
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm"
                    asChild
                  >
                    <Link to={`/post/${post.id}`}>
                      <Eye className="h-4 w-4 text-gray-700" />
                    </Link>
                  </Button>
                  <Button
                    size="sm"
                    variant="secondary"
                    className="h-8 w-8 p-0 rounded-full bg-white/90 hover:bg-white backdrop-blur-sm"
                    asChild
                  >
                    <Link to={`/dashboard/edit/${post.id}`}>
                      <Edit className="h-4 w-4 text-blue-600" />
                    </Link>
                  </Button>
                </div>
              </div>

              {/* ✨ Nội dung */}
              <div className="p-5 space-y-4">
                {/* Title */}
                <h4 className="text-xl font-bold leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors">
                  <Link to={`/post/${post.id}`} className="hover:underline">
                    {post.title}
                  </Link>
                </h4>

                {/* Mô tả */}
                <div
                  className="text-sm text-gray-600 line-clamp-3 leading-relaxed"
                  dangerouslySetInnerHTML={{ __html: decodedBody }}
                />

                {/* Stats bar - THÊM VIEW COUNT */}
                <div className="flex items-center justify-between pt-3 border-t border-gray-100">
                  <div className="flex items-center gap-3">
                    {/* 👁️ View Count */}
                    <div className="flex items-center gap-1.5">
                      <Eye className="h-5 w-5 text-blue-500" />
                      <span className="text-sm font-medium text-gray-700">
                        {post.views || 0}
                      </span>
                    </div>

                    {/* ❤️ Like */}
                    <div className="flex items-center gap-1.5">
                      <Heart
                        className={`h-5 w-5 transition-colors ${
                          isLiked ? "text-red-500 fill-red-500" : "text-gray-400"
                        }`}
                      />
                      <span className="text-sm font-medium text-gray-700">
                        {post.likes?.length || 0}
                      </span>
                    </div>
                  </div>
                  
                  {post.images && post.images.length > 1 && (
                    <span className="text-xs text-gray-500 bg-gray-100 px-2 py-1 rounded-full">
                      📷 {post.images.length} ảnh
                    </span>
                  )}
                </div>

                {/* Action buttons */}
                <div className="pt-2 flex gap-2">
                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 hover:bg-blue-50 hover:text-blue-600 hover:border-blue-300"
                    asChild
                  >
                    <Link to={`/post/${post.id}`}>
                      <Eye className="h-4 w-4 mr-1" />
                      Xem
                    </Link>
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="flex-1 hover:bg-purple-50 hover:text-purple-600 hover:border-purple-300"
                    asChild
                  >
                    <Link to={`/dashboard/edit/${post.id}`}>
                      <Edit className="h-4 w-4 mr-1" />
                      Sửa
                    </Link>
                  </Button>

                  <Button
                    variant="outline"
                    size="sm"
                    className="hover:bg-red-50 hover:text-red-600 hover:border-red-300"
                    onClick={() => handleDelete(post.id, post.title)}
                  >
                    <Trash2 className="h-4 w-4" />
                  </Button>
                </div>
              </div>
            </Card>
          );
        })}
      </div>
    </div>
  );
}