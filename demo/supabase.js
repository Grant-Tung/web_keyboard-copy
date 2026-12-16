// Supabase backend (Auth + Postgres REST + Storage) qua fetch thuần, không SDK.
// Publishable key là khóa công khai cho frontend; quyền đọc/ghi do RLS quyết định.
export const SUPABASE_URL = 'https://kflgyistynciiweiqhbr.supabase.co';
export const SUPABASE_KEY = 'sb_publishable_7_HOBrlHE2jxtyc3Toe-Sw_ZrENiZvk';
export const PRODUCT_BUCKET = 'product-images';

const SESSION_KEY = 'kb-admin-session';

export async function supabaseFetch(path, { method = 'GET', body, token, headers = {}, timeout = 8000 } = {}) {
  const ctrl = new AbortController();
  const timer = setTimeout(() => ctrl.abort(), timeout);
  try {
    const res = await fetch(`${SUPABASE_URL}${path}`, {
      method,
      signal: ctrl.signal,
      headers: {
        apikey: SUPABASE_KEY,
        Authorization: `Bearer ${token || SUPABASE_KEY}`,
        ...(body !== undefined && !(body instanceof Blob) ? { 'Content-Type': 'application/json' } : {}),
        ...headers,
      },
      body: body === undefined ? undefined : body instanceof Blob ? body : JSON.stringify(body),
    });
    const text = await res.text();
    let data = null;
    try { data = text ? JSON.parse(text) : null; } catch { data = text; }
    if (!res.ok) {
      const msg = data?.message || data?.msg || data?.error_description || data?.error || `Supabase lỗi ${res.status}`;
      const err = new Error(msg);
      err.status = res.status;
      err.data = data;
      throw err;
    }
    return data;
  } finally {
    clearTimeout(timer);
  }
}

export const rest = (table, query = '', opts = {}) =>
  supabaseFetch(`/rest/v1/${table}${query ? `?${query}` : ''}`, opts);

/* ---------- Auth (chỉ admin, không có đăng ký) ---------- */
export function getSession() {
  try { return JSON.parse(localStorage.getItem(SESSION_KEY) || 'null'); } catch { return null; }
}
function saveSession(session) {
  if (session) localStorage.setItem(SESSION_KEY, JSON.stringify(session));
  else localStorage.removeItem(SESSION_KEY);
}

export async function signIn(email, password) {
  const data = await supabaseFetch('/auth/v1/token?grant_type=password', {
    method: 'POST',
    body: { email, password },
  });
  const session = {
    access_token: data.access_token,
    refresh_token: data.refresh_token,
    expires_at: Date.now() + (data.expires_in || 3600) * 1000,
    user: data.user,
  };
  saveSession(session);
  return session;
}

// Trả session còn hạn (tự refresh khi sắp hết), hoặc null nếu chưa đăng nhập.
export async function ensureSession() {
  const session = getSession();
  if (!session?.access_token) return null;
  if (session.expires_at && session.expires_at - Date.now() > 60_000) return session;
  if (!session.refresh_token) { saveSession(null); return null; }
  try {
    const data = await supabaseFetch('/auth/v1/token?grant_type=refresh_token', {
      method: 'POST',
      body: { refresh_token: session.refresh_token },
    });
    const next = {
      access_token: data.access_token,
      refresh_token: data.refresh_token,
      expires_at: Date.now() + (data.expires_in || 3600) * 1000,
      user: data.user || session.user,
    };
    saveSession(next);
    return next;
  } catch {
    saveSession(null);
    return null;
  }
}

export async function signOut() {
  const session = getSession();
  saveSession(null);
  if (session?.access_token) {
    try {
      await supabaseFetch('/auth/v1/logout', { method: 'POST', token: session.access_token, timeout: 4000 });
    } catch { /* phiên local đã xóa, lỗi mạng không quan trọng */ }
  }
}

// Chỉ tài khoản có trong bảng admin_users mới là admin (RLS cũng chặn ghi ở server).
export async function checkIsAdmin(session) {
  const rows = await rest('admin_users', `select=user_id,email&user_id=eq.${session.user.id}`, {
    token: session.access_token,
  });
  return Array.isArray(rows) && rows.length > 0;
}

/* ---------- Storage ảnh sản phẩm ---------- */
export const publicImageUrl = (path) =>
  `${SUPABASE_URL}/storage/v1/object/public/${PRODUCT_BUCKET}/${path.split('/').map(encodeURIComponent).join('/')}`;

export async function uploadProductImage(session, blob, ext) {
  const path = `${new Date().toISOString().slice(0, 10)}/${crypto.randomUUID()}.${ext}`;
  await supabaseFetch(`/storage/v1/object/${PRODUCT_BUCKET}/${path}`, {
    method: 'POST',
    token: session.access_token,
    body: blob,
    headers: { 'Content-Type': blob.type, 'x-upsert': 'false' },
    timeout: 30000,
  });
  return publicImageUrl(path);
}

export async function deleteProductImage(session, url) {
  const marker = `/storage/v1/object/public/${PRODUCT_BUCKET}/`;
  const i = String(url || '').indexOf(marker);
  if (i < 0) return; // ảnh ngoài bucket (link dán tay) thì không xóa file
  const path = decodeURIComponent(String(url).slice(i + marker.length));
  await supabaseFetch(`/storage/v1/object/${PRODUCT_BUCKET}`, {
    method: 'DELETE',
    token: session.access_token,
    body: { prefixes: [path] },
  });
}
