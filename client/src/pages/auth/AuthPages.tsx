import { FormEvent, ReactNode, useEffect, useState } from 'react';
import { Link, useNavigate, useParams, useSearchParams } from 'react-router-dom';
import { Seo } from '../../components/Seo';
import { useAuth } from '../../context/AuthContext';
import { privacyMeta } from '../../content/privacyPolicy';
import { termsMeta } from '../../content/termsOfUse';
import { api } from '../../services/api';

const TERMS_VERSION = termsMeta.version;
const PRIVACY_VERSION = privacyMeta.version;

function AuthShell({
  title,
  subtitle,
  children,
}: {
  title: string;
  subtitle: string;
  children: ReactNode;
}) {
  return (
    <div className="grid min-h-screen bg-surface lg:grid-cols-2">
      <Seo title={title} path="/login" />
      <aside className="relative hidden overflow-hidden bg-navy text-white lg:flex lg:flex-col lg:justify-between lg:p-12">
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_20%_20%,rgba(7,91,234,0.45),transparent_50%)]" />
        <div className="relative space-y-4">
          <Link to="/" className="font-display text-2xl font-extrabold tracking-tight text-white hover:opacity-90">
            TGR
          </Link>
          <Link
            to="/"
            className="flex items-center gap-1.5 text-sm text-white/70 transition hover:text-white"
          >
            <span aria-hidden="true">←</span>
            Back to main site
          </Link>
        </div>
        <div className="relative max-w-md">
          <p className="text-xs font-semibold uppercase tracking-[0.2em] text-white/60">Tololus Global Resources</p>
          <h2 className="mt-4 font-display text-4xl font-extrabold leading-tight">Diverse expertise. One vision.</h2>
          <p className="mt-4 text-sm leading-relaxed text-white/70">
            Manage content, people, recruitment, and support from one place.
          </p>
        </div>
        <Link to="/" className="relative text-sm text-white/45 transition hover:text-white/80">
          tololus.com
        </Link>
      </aside>
      <main className="grid place-items-center px-4 py-12">
        <div className="w-full max-w-md">
          <Link
            to="/"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-muted transition hover:text-brand"
          >
            <span aria-hidden="true">←</span>
            Back to main site
          </Link>
          <p className="mt-4 font-display text-xl font-extrabold text-brand lg:hidden">
            <Link to="/" className="hover:opacity-90">
              TGR
            </Link>
          </p>
          <h1 className="mt-2 font-display text-2xl font-bold text-ink">{title}</h1>
          <p className="mt-1 text-sm text-muted">{subtitle}</p>
          <div className="mt-6">{children}</div>
        </div>
      </main>
    </div>
  );
}

const fieldClass =
  'mt-1 w-full rounded-xl border border-line bg-white px-3 py-2.5 text-sm text-ink outline-none focus:border-brand focus:ring-2 focus:ring-brand/15';

function ErrorNote({ message }: { message: string }) {
  if (!message) return null;
  return (
    <p className="mt-4 rounded-xl bg-red-50 px-3 py-2 text-sm text-red-700" role="alert">
      {message}
    </p>
  );
}

export function LoginPage() {
  const { user, loading, login } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate('/admin', { replace: true });
  }, [loading, user, navigate]);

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
    <AuthShell title="Sign in" subtitle="Use your TGR account to continue.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Password
          <input name="password" type="password" required autoComplete="current-password" className={fieldClass} />
        </label>
        <div className="text-right text-sm">
          <Link to="/forgot-password" className="font-medium text-brand hover:text-brand-dark">
            Forgot password?
          </Link>
        </div>
        <ErrorNote message={error} />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Signing in…' : 'Sign in'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        New here?{' '}
        <Link to="/register" className="font-semibold text-brand hover:text-brand-dark">
          Create an account
        </Link>
      </p>
    </AuthShell>
  );
}

export function RegisterPage() {
  const { register, user, loading } = useAuth();
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [acceptTerms, setAcceptTerms] = useState(false);

  useEffect(() => {
    if (!loading && user) navigate('/admin', { replace: true });
  }, [loading, user, navigate]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get('password') || '');
    const confirm = String(fd.get('confirm') || '');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      setSubmitting(false);
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      setSubmitting(false);
      return;
    }
    if (!acceptTerms) {
      setError('Please accept the Terms of Use and Privacy Policy to continue.');
      setSubmitting(false);
      return;
    }
    try {
      await register({
        name: String(fd.get('name') || ''),
        email: String(fd.get('email') || ''),
        password,
        phone: String(fd.get('phone') || '') || undefined,
        asApplicant: fd.get('asApplicant') === 'on',
        acceptTerms: true,
        termsVersion: TERMS_VERSION,
        privacyVersion: PRIVACY_VERSION,
      });
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Registration failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Create an account" subtitle="Register to apply for roles or access your TGR profile.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          Full name
          <input name="name" required minLength={2} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required autoComplete="email" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Phone
          <input name="phone" type="tel" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Password
          <input name="password" type="password" required minLength={8} autoComplete="new-password" className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Confirm password
          <input name="confirm" type="password" required minLength={8} className={fieldClass} />
        </label>
        <label className="flex items-start gap-2 text-sm text-muted">
          <input name="asApplicant" type="checkbox" className="mt-1 h-4 w-4 rounded border-line text-brand" />
          I am registering to apply for jobs
        </label>
        <label className="flex items-start gap-2 text-sm text-ink">
          <input
            name="acceptTerms"
            type="checkbox"
            className="mt-1 h-4 w-4 rounded border-line text-brand"
            checked={acceptTerms}
            onChange={(e) => setAcceptTerms(e.target.checked)}
            required
          />
          <span>
            I agree to the{' '}
            <Link to="/terms" className="font-semibold text-brand underline underline-offset-2" target="_blank" rel="noopener noreferrer">
              Terms of Use
            </Link>{' '}
            and{' '}
            <Link to="/privacy" className="font-semibold text-brand underline underline-offset-2" target="_blank" rel="noopener noreferrer">
              Privacy Policy
            </Link>
            .
          </span>
        </label>
        <ErrorNote message={error} />
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Creating account…' : 'Create account'}
        </button>
      </form>
      <p className="mt-6 text-sm text-muted">
        Already have an account?{' '}
        <Link to="/login" className="font-semibold text-brand">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ForgotPasswordPage() {
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    setMessage('');
    setSubmitting(true);
    const fd = new FormData(e.currentTarget);
    try {
      const res = await api.post<{ message?: string }>('/api/auth/forgot-password', {
        email: String(fd.get('email') || ''),
      });
      setMessage(res.message || 'If that email exists, a reset link was sent.');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Request failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Forgot password" subtitle="We will email a reset link if the account exists.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          Email
          <input name="email" type="email" required className={fieldClass} />
        </label>
        <ErrorNote message={error} />
        {message && <p className="rounded-xl bg-emerald-50 px-3 py-2 text-sm text-emerald-800">{message}</p>}
        <button
          type="submit"
          disabled={submitting}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Sending…' : 'Send reset link'}
        </button>
      </form>
      <p className="mt-6 text-sm">
        <Link to="/login" className="font-semibold text-brand">
          Back to sign in
        </Link>
      </p>
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const navigate = useNavigate();
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get('password') || '');
    const confirm = String(fd.get('confirm') || '');
    if (!token) {
      setError('Reset link is missing a token.');
      return;
    }
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    if (password !== confirm) {
      setError('Passwords do not match.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/auth/reset-password', { token, password });
      navigate('/login');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Reset failed');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Reset password" subtitle="Choose a new password for your account.">
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          New password
          <input name="password" type="password" required minLength={8} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Confirm password
          <input name="confirm" type="password" required minLength={8} className={fieldClass} />
        </label>
        <ErrorNote message={error} />
        <button
          type="submit"
          disabled={submitting || !token}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Saving…' : 'Update password'}
        </button>
      </form>
    </AuthShell>
  );
}

export function InviteAcceptPage() {
  const { token = '' } = useParams();
  const { refresh } = useAuth();
  const navigate = useNavigate();
  const [preview, setPreview] = useState<{ email?: string; name?: string; role?: { name: string } | null } | null>(null);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (!token) return;
    api
      .get<{ email?: string; name?: string; role?: { name: string } | null }>(`/api/auth/invite/${token}`)
      .then(setPreview)
      .catch((err) => setError(err instanceof Error ? err.message : 'Invitation is invalid'));
  }, [token]);

  async function onSubmit(e: FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError('');
    const fd = new FormData(e.currentTarget);
    const password = String(fd.get('password') || '');
    if (password.length < 8) {
      setError('Password must be at least 8 characters.');
      return;
    }
    setSubmitting(true);
    try {
      await api.post('/api/auth/accept-invite', {
        token,
        password,
        name: String(fd.get('name') || '') || undefined,
      });
      await refresh();
      navigate('/admin');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Could not accept invitation');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthShell title="Accept invitation" subtitle={preview?.role?.name ? `You are invited as ${preview.role.name}.` : 'Set a password to activate your account.'}>
      {preview?.email && <p className="mb-4 text-sm text-muted">{preview.email}</p>}
      <form onSubmit={onSubmit} className="space-y-4">
        <label className="block text-sm font-medium text-ink">
          Name
          <input name="name" defaultValue={preview?.name || ''} className={fieldClass} />
        </label>
        <label className="block text-sm font-medium text-ink">
          Password
          <input name="password" type="password" required minLength={8} className={fieldClass} />
        </label>
        <ErrorNote message={error} />
        <button
          type="submit"
          disabled={submitting || !token}
          className="w-full rounded-xl bg-brand py-2.5 text-sm font-semibold text-white hover:bg-brand-dark disabled:opacity-60"
        >
          {submitting ? 'Activating…' : 'Accept and continue'}
        </button>
      </form>
    </AuthShell>
  );
}

export function VerifyEmailPage() {
  const [params] = useSearchParams();
  const token = params.get('token') || '';
  const [status, setStatus] = useState<'working' | 'ok' | 'error'>('working');
  const [message, setMessage] = useState('Verifying your email…');

  useEffect(() => {
    if (!token) {
      setStatus('error');
      setMessage('Verification link is missing a token.');
      return;
    }
    api
      .post('/api/auth/verify-email', { token })
      .then(() => {
        setStatus('ok');
        setMessage('Your email is verified. You can sign in.');
      })
      .catch((err) => {
        setStatus('error');
        setMessage(err instanceof Error ? err.message : 'Verification failed');
      });
  }, [token]);

  return (
    <AuthShell title="Verify email" subtitle="Confirming the address on your TGR account.">
      <p className={`rounded-xl px-3 py-2 text-sm ${status === 'error' ? 'bg-red-50 text-red-700' : 'bg-white text-ink'}`}>
        {message}
      </p>
      <p className="mt-6 text-sm">
        <Link to="/login" className="font-semibold text-brand">
          Continue to sign in
        </Link>
      </p>
    </AuthShell>
  );
}
