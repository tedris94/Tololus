const API_BASE = import.meta.env.VITE_API_URL || '';

async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    credentials: 'include',
    headers: {
      'Content-Type': 'application/json',
      ...(options.headers || {}),
    },
    ...options,
  });

  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    throw new Error(data.error || data.message || 'Request failed');
  }
  return data as T;
}

async function postForm<T>(path: string, body: FormData): Promise<T> {
  const res = await fetch(`${API_BASE}${path}`, {
    method: 'POST',
    credentials: 'include',
    body,
  });
  const data = await res.json().catch(() => ({}));
  if (!res.ok) {
    const payload = data as { error?: string; message?: string };
    throw new Error(payload.error || payload.message || 'Upload failed');
  }
  return data as T;
}

export const api = {
  get: <T>(path: string) => request<T>(path),
  post: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'POST', body: body != null ? JSON.stringify(body) : undefined }),
  put: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PUT', body: body != null ? JSON.stringify(body) : undefined }),
  patch: <T>(path: string, body?: unknown) =>
    request<T>(path, { method: 'PATCH', body: body != null ? JSON.stringify(body) : undefined }),
  delete: <T>(path: string) => request<T>(path, { method: 'DELETE' }),
  upload: async <T>(path: string, file: File, alt = '') => {
    const form = new FormData();
    form.append('file', file);
    form.append('alt', alt);
    return postForm<T>(path, form);
  },
  form: postForm,
};

export type Business = {
  id: number;
  slug: string;
  name: string;
  sector_label: string;
  summary: string;
  overview: string;
  focus_items: Array<{ title: string; description?: string }>;
  value_points: string[];
  seo_title?: string;
  seo_description?: string;
};

export type Insight = {
  id: number;
  slug: string;
  title: string;
  category: string;
  excerpt: string;
  body?: string;
  published_at?: string;
  seo_title?: string;
  seo_description?: string;
};

export type PageSection = {
  id: number;
  page_key: string;
  section_key: string;
  title?: string;
  body?: string;
  meta?: Record<string, unknown>;
};

export type Faq = {
  id: number;
  question: string;
  answer: string;
  category?: string | null;
  slug?: string | null;
  keywords?: string | null;
  related_link?: string | null;
  related_label?: string | null;
  sort_order?: number;
  updated_at?: string;
};

export type NavItem = {
  id: number;
  label: string;
  href: string;
  location: string;
};

export type TeamMember = {
  id: number;
  name: string;
  role: string;
  bio: string;
  photo_url?: string | null;
  email?: string | null;
  linkedin?: string | null;
  facebook?: string | null;
  youtube?: string | null;
  twitter?: string | null;
  instagram?: string | null;
  github?: string | null;
  sort_order?: number;
  published?: boolean;
};
