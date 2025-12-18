import { useQuery } from "@tanstack/react-query";
import axios from "axios";
import { Link } from "@tanstack/react-router";
import Card from "../components/Card";
import { useAuth } from "../context/AuthContext";
import { Heart, Star, Calendar, Eye } from "lucide-react";

const BASE_URL = import.meta.env.PROD 
  ? "https://693a3c10c8d59937aa0a30c1.mockapi.io"
  : "/api";

type User = {
  id: string;
  name: string;
  avatarUrl: string;
};

type Post = { 
  id: string; 
  title: string; 
  body: string;
  authorId?: string;
  isPublic?: boolean;
  images?: string[];
  createdAt?: string;
  likes?: string[];
  views?: number;
};

const fetchPosts = async (): Promise<Post[]> => {
  const res = await axios.get(`${BASE_URL}/posts`);
  return res.data
    .filter((post: Post) => post.isPublic !== false)
    .slice(0, 12);
};

const fetchUsers = async (): Promise<User[]> => {
  const res = await axios.get(`${BASE_URL}/users`);
  return res.data;
};

export default function Home() {
  const { user } = useAuth();

  const postsQuery = useQuery({
    queryKey: ["posts"],
    queryFn: fetchPosts,
  });

  const usersQuery = useQuery({
    queryKey: ["users"],
    queryFn: fetchUsers,
  });

  if (postsQuery.isLoading || usersQuery.isLoading)
    return <p className="container py-16 text-center">Đang tải bài viết...</p>;

  if (postsQuery.error || usersQuery.error)
    return (
      <p className="container py-16 text-center text-red-500">
        Lỗi khi tải dữ liệu
      </p>
    );

  const posts = postsQuery.data || [];
  const users = usersQuery.data || [];

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 via-blue-50 to-purple-50">
      <div className="container py-10 max-w-7xl">
        {/* Hero Section */}
        <section className="mb-12 text-center relative">
          <div className="absolute inset-0 bg-gradient-to-r from-blue-600/10 to-purple-600/10 blur-3xl -z-10" />
          <h1 className="text-5xl md:text-6xl font-bold tracking-tight bg-gradient-to-r from-blue-600 via-purple-600 to-pink-600 bg-clip-text text-transparent">
            Horizon Blog
          </h1>
          <p className="text-gray-600 mt-4 text-lg max-w-2xl mx-auto">
            Chia sẻ câu chuyện và kiến thức theo phong cách tối giản, hiện đại.
          </p>
          <div className="mt-6 flex justify-center gap-4">
            <div className="text-sm text-gray-600 flex items-center gap-2">
              <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
              {posts.length} bài viết
            </div>
          </div>
        </section>

        {/* Blog Cards Grid - 4 cột */}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
          {posts.map((post) => {
            const author = users.find((u) => u.id === post.authorId);
            const thumbnail =
              post.images?.[0] ||
              `https://unsplash.it/600/400?random=${post.id}`;

            let decodedBody = post.body;
            try {
              decodedBody = decodeURIComponent(post.body);
            } catch {}

            const isLiked = user ? post.likes?.includes(user.id) : false;
            const isSaved = user ? user.favorites?.includes(post.id) : false;

            return (
              <Card
                key={post.id}
                className="group rounded-2xl overflow-hidden shadow-md hover:shadow-2xl transition-all duration-300 border-0 bg-white transform hover:-translate-y-1"
              >
                {/* Thumbnail với overlay */}
                <Link to={`/post/${post.id}`} className="block relative overflow-hidden h-48">
                  <img
                    src={thumbnail}
                    alt="Thumbnail"
                    className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-110"
                  />
                  <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300" />
                  
                  {/* Quick view button */}
                  <div className="absolute inset-0 flex items-center justify-center opacity-0 group-hover:opacity-100 transition-all duration-300">
                    <div className="bg-white/95 backdrop-blur-sm px-4 py-2 rounded-full flex items-center gap-2 text-sm font-medium text-gray-800 shadow-lg transform translate-y-2 group-hover:translate-y-0">
                      <Eye className="h-4 w-4" />
                      Xem chi tiết
                    </div>
                  </div>
                </Link>

                {/* Content */}
                <div className="p-4 space-y-3">
                  {/* Title */}
                  <h3 className="text-base font-bold leading-tight line-clamp-2 group-hover:text-blue-600 transition-colors min-h-[2.5rem]">
                    <Link to={`/post/${post.id}`} className="hover:underline">
                      {post.title}
                    </Link>
                  </h3>

                  {/* Description */}
                  <div
                    className="text-gray-600 text-xs line-clamp-2 leading-relaxed min-h-[2.5rem]"
                    dangerouslySetInnerHTML={{ __html: decodedBody }}
                  />

                  {/* Author info */}
                  {author && (
                    <div className="flex items-center gap-2 pt-2 border-t border-gray-100">
                      <Link to={`/user/${author.id}`}>
                        <img
                          src={author.avatarUrl}
                          className="w-7 h-7 rounded-full object-cover border-2 border-white shadow-sm"
                          alt={author.name}
                        />
                      </Link>
                      <div className="flex-1 min-w-0">
                        <Link
                          to={`/user/${author.id}`}
                          className="text-xs font-semibold hover:text-blue-600 transition-colors truncate block"
                        >
                          {author.name}
                        </Link>
                        <div className="flex items-center gap-1 text-[10px] text-gray-500">
                          <Calendar className="h-3 w-3" />
                          {post.createdAt
                            ? new Date(post.createdAt).toLocaleDateString("vi-VN", {
                                day: "2-digit",
                                month: "2-digit"
                              })
                            : "Mới"}
                        </div>
                      </div>
                    </div>
                  )}

                  {/* Stats - THÊM VIEW COUNT */}
                  <div className="flex items-center justify-between pt-2">
                    <div className="flex items-center gap-3">
                      {/* 👁️ View Count */}
                      <div className="flex items-center gap-1">
                        <Eye
                          className="h-4 w-4 text-blue-500"
                        />
                        <span className="text-xs font-medium text-gray-600">
                          {post.views || 0}
                        </span>
                      </div>

                      {/* ❤️ Like */}
                      <div className="flex items-center gap-1">
                        <Heart
                          className={`h-4 w-4 transition-colors ${
                            isLiked
                              ? "text-red-500 fill-red-500"
                              : "text-gray-400 group-hover:text-red-400"
                          }`}
                        />
                        <span className="text-xs font-medium text-gray-600">
                          {post.likes?.length || 0}
                        </span>
                      </div>

                      {/* ⭐ Save */}
                      <div className="flex items-center gap-1">
                        <Star
                          className={`h-4 w-4 transition-colors ${
                            isSaved
                              ? "text-yellow-500 fill-yellow-500"
                              : "text-gray-400 group-hover:text-yellow-400"
                          }`}
                        />
                      </div>
                    </div>

                    {/* Read more arrow */}
                    <Link
                      to={`/post/${post.id}`}
                      className="text-xs font-semibold text-blue-600 hover:text-blue-700 flex items-center gap-1 group-hover:gap-2 transition-all"
                    >
                      Đọc
                      <span className="transform group-hover:translate-x-1 transition-transform">→</span>
                    </Link>
                  </div>
                </div>
              </Card>
            );
          })}
        </div>

        {/* Load more suggestion */}
        {posts.length >= 12 && (
          <div className="mt-12 text-center">
            <button className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-full font-semibold hover:shadow-lg transform hover:scale-105 transition-all duration-300">
              Xem thêm bài viết
            </button>
          </div>
        )}
      </div>
    </div>
  );
}