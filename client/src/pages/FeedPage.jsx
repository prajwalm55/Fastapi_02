import { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { deletePost, fetchFeed } from "../lib/api";
import { useAuth } from "../context/AuthContext";

export default function FeedPage() {
  const { token } = useAuth();
  const [posts, setPosts] = useState([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(true);

  const load = async () => {
    if (!token) return;
    setLoading(true);
    setError("");
    try {
      const data = await fetchFeed(token);
      setPosts(data.posts || []);
    } catch (e) {
      setError(e.message || "Could not load feed");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    load();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [token]);

  const onDelete = async (id) => {
    if (!token) return;
    try {
      await deletePost(token, id);
      await load();
    } catch (e) {
      setError(e.message || "Delete failed");
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex flex-col gap-2 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl font-bold text-white">Feed</h1>
          <p className="text-sm text-slate-400">Latest posts from everyone</p>
        </div>
        <Link
          to="/upload"
          className="inline-flex items-center justify-center rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white shadow hover:bg-indigo-500"
        >
          New post
        </Link>
      </div>

      {error ? (
        <div className="rounded-lg border border-red-900/60 bg-red-950/40 px-4 py-3 text-sm text-red-200">
          {error}
        </div>
      ) : null}

      {loading ? (
        <p className="text-slate-400">Loading…</p>
      ) : posts.length === 0 ? (
        <p className="rounded-lg border border-slate-800 bg-slate-900/60 px-4 py-6 text-center text-slate-400">
          No posts yet.{" "}
          <Link className="text-indigo-400 hover:underline" to="/upload">
            Share something
          </Link>
        </p>
      ) : (
        <ul className="space-y-8">
          {posts.map((post) => (
            <li
              key={post.id}
              className="overflow-hidden rounded-2xl border border-slate-800 bg-slate-900/50 shadow-xl shadow-black/40"
            >
              <div className="flex items-start justify-between gap-3 border-b border-slate-800 px-4 py-3">
                <div>
                  <p className="font-semibold text-white">{post.email}</p>
                  <p className="text-xs text-slate-500">{post.created_at?.slice(0, 19)}</p>
                </div>
                {post.is_owner ? (
                  <button
                    type="button"
                    onClick={() => onDelete(post.id)}
                    className="rounded-lg border border-red-900/50 px-3 py-1 text-xs font-medium text-red-300 hover:bg-red-950/50"
                  >
                    Delete
                  </button>
                ) : null}
              </div>
              <div className="bg-black/40 p-4">
                {post.file_type === "video" ? (
                  <video
                    controls
                    className="mx-auto max-h-[480px] w-full max-w-2xl rounded-lg"
                    src={post.url}
                  />
                ) : (
                  <img
                    alt={post.file_name || "post"}
                    className="mx-auto max-h-[520px] w-full max-w-2xl rounded-lg object-contain"
                    src={post.url}
                  />
                )}
              </div>
              {post.caption ? (
                <p className="px-4 py-3 text-sm text-slate-300">{post.caption}</p>
              ) : null}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
