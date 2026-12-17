import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import { Seo } from '../components/Seo';

export function AdminLogin() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  if (!loading && user) return <Navigate to="/admin" replace />;

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    try {
      await login(String(fd.get('email')), String(fd.get('password')));
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Login failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="grid min-h-screen place-items-center bg-zinc-100 px-4">
      <Seo title="Admin Login" path="/admin/login" />
      <form onSubmit={onSubmit} className="w-full max-w-md rounded-2xl border border-zinc-200 bg-white p-8 shadow-sm">
        <p className="text-2xl font-extrabold text-brand">TGR</p>
        <h1 className="mt-2 text-2xl font-bold">Admin Login</h1>
        <p className="mt-1 text-sm text-muted">Sign in to manage Tololus content</p>
        <label className="mt-6 block text-sm">
          <span className="mb-1 block font-medium">Email</span>
          <input name="email" type="email" required className="w-full rounded-lg border border-line px-3 py-2" />
        </label>
        <label className="mt-4 block text-sm">
          <span className="mb-1 block font-medium">Password</span>
          <input name="password" type="password" required className="w-full rounded-lg border border-line px-3 py-2" />
        </label>
        {error && <p className="mt-4 rounded-lg bg-red-50 px-3 py-2 text-sm text-red-700">{error}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="mt-6 w-full rounded-lg bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign In'}
        </button>
      </form>
    </div>
  );
}
