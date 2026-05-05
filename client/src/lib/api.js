const base = import.meta.env.VITE_API_BASE ?? "";

async function readError(res) {
  try {
    const data = await res.json();
    if (typeof data.detail === "string") return data.detail;
    if (Array.isArray(data.detail)) {
      return data.detail.map((x) => x.msg || JSON.stringify(x)).join(", ");
    }
    if (data.detail) return JSON.stringify(data.detail);
  } catch {
    /* ignore */
  }
  return res.statusText || "Request failed";
}

export function authHeader(token) {
  return token ? { Authorization: `Bearer ${token}` } : {};
}

export async function login(email, password) {
  const body = new URLSearchParams();
  body.set("username", email);
  body.set("password", password);
  const res = await fetch(`${base}/auth/jwt/login`, {
    method: "POST",
    headers: { "Content-Type": "application/x-www-form-urlencoded" },
    body,
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function fetchMe(token) {
  const res = await fetch(`${base}/users/me`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function register(email, password) {
  const res = await fetch(`${base}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  if (!res.ok) throw new Error(await readError(res));
}

export async function fetchFeed(token) {
  const res = await fetch(`${base}/feed`, {
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function uploadPost(token, file, caption) {
  const fd = new FormData();
  fd.append("file", file);
  fd.append("caption", caption ?? "");
  const res = await fetch(`${base}/upload`, {
    method: "POST",
    headers: { ...authHeader(token) },
    body: fd,
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}

export async function deletePost(token, postId) {
  const res = await fetch(`${base}/posts/${postId}`, {
    method: "DELETE",
    headers: { ...authHeader(token) },
  });
  if (!res.ok) throw new Error(await readError(res));
  return res.json();
}
