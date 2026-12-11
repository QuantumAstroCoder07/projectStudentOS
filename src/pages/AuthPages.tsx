import { useState, type ReactNode } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { GraduationCap, Mail, Lock, AlertCircle, Eye, EyeOff, AtSign, CheckCircle, ArrowLeft, User, Shield, Play } from 'lucide-react';
import { useAuth } from '@/contexts/AuthContext';
import { supabase } from '@/lib/supabase';

function AuthShell({ children, title, subtitle }: { children: ReactNode; title: string; subtitle: string }) {
  return (
    <div className="min-h-screen flex items-center justify-center p-4 bg-ink-950">
      <div className="w-full max-w-md">
        <Link to="/" className="flex items-center justify-center gap-2.5 mb-8">
          <div className="w-10 h-10 rounded-xl bg-accent-500 flex items-center justify-center">
            <GraduationCap size={22} className="text-white" />
          </div>
          <span className="font-bold text-lg">Student OS</span>
        </Link>
        <div className="card p-8 animate-scale-in">
          <h1 className="text-2xl font-bold text-ink-100 mb-1 heading-display">{title}</h1>
          <p className="text-ink-400 text-sm mb-6">{subtitle}</p>
          {children}
        </div>
      </div>
    </div>
  );
}

function PasswordInput({
  value,
  onChange,
  placeholder,
}: {
  value: string;
  onChange: (e: React.ChangeEvent<HTMLInputElement>) => void;
  placeholder: string;
}) {
  const [show, setShow] = useState(false);
  return (
    <div className="relative">
      <Lock size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
      <input
        type={show ? 'text' : 'password'}
        required
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        className="input w-full pl-10 pr-10"
      />
      <button
        type="button"
        onClick={() => setShow((s) => !s)}
        className="absolute right-3 top-1/2 -translate-y-1/2 text-ink-500 hover:text-ink-300 transition-colors"
        tabIndex={-1}
      >
        {show ? <EyeOff size={16} /> : <Eye size={16} />}
      </button>
    </div>
  );
}

export function LoginPage() {
  const { signIn } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [demoLoading, setDemoLoading] = useState<string | null>(null);
  const [showForgot, setShowForgot] = useState(false);

  const quickSignIn = async (demoEmail: string, demoPassword: string, key: string) => {
    setError(null);
    setDemoLoading(key);
    const { error: err } = await signIn(demoEmail, demoPassword);
    if (err) {
      setError(err);
      setDemoLoading(null);
    } else {
      navigate('/app');
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signIn(email, password);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/app');
    }
  };

  if (showForgot) {
    return <ForgotPassword onBack={() => setShowForgot(false)} />;
  }

  return (
    <AuthShell title="Welcome back" subtitle="Sign in to continue your academic journey">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input w-full pl-10"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Password</label>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="••••••••" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Signing in...' : 'Sign In'}
        </button>
      </form>
      <div className="flex items-center justify-between mt-4">
        <button onClick={() => setShowForgot(true)} className="text-sm text-accent-400 hover:text-accent-300 font-medium">
          Forgot password?
        </button>
      </div>

      {/* Quick access: guest + demo accounts (no real email needed) */}
      <div className="mt-6 pt-5 border-t border-ink-700/40 space-y-2">
        <p className="text-xs text-ink-500 text-center uppercase tracking-wide">Quick access</p>
        <button
          onClick={() => quickSignIn('guest@studentos.app', 'guest1234', 'guest')}
          disabled={demoLoading !== null}
          className="btn-secondary w-full"
        >
          {demoLoading === 'guest' ? (
            <span className="w-4 h-4 border-2 border-accent-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Play size={16} />
          )}
          Continue as Guest
        </button>
        <button
          onClick={() => quickSignIn('demo-user@studentos.app', 'demo1234', 'user')}
          disabled={demoLoading !== null}
          className="btn-secondary w-full"
        >
          {demoLoading === 'user' ? (
            <span className="w-4 h-4 border-2 border-accent-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <User size={16} />
          )}
          Try Demo Student Account
        </button>
        <button
          onClick={() => quickSignIn('demo-admin@studentos.app', 'demo1234', 'admin')}
          disabled={demoLoading !== null}
          className="btn-secondary w-full"
        >
          {demoLoading === 'admin' ? (
            <span className="w-4 h-4 border-2 border-accent-400 border-t-transparent rounded-full animate-spin" />
          ) : (
            <Shield size={16} />
          )}
          Try Demo Admin Account
        </button>
      </div>

      <p className="text-center text-sm text-ink-400 mt-6">
        Don't have an account?{' '}
        <Link to="/signup" className="text-accent-400 hover:text-accent-300 font-medium">
          Sign up
        </Link>
      </p>
    </AuthShell>
  );
}

function ForgotPassword({ onBack }: { onBack: () => void }) {
  const [email, setEmail] = useState('');
  const [sent, setSent] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await supabase.auth.resetPasswordForEmail(email, {
      redirectTo: `${window.location.origin}/reset-password`,
    });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setSent(true);
    }
  };

  return (
    <AuthShell title="Reset password" subtitle="We'll send you a link to set a new password">
      <button onClick={onBack} className="flex items-center gap-1.5 text-sm text-ink-400 hover:text-ink-200 mb-4 transition-colors">
        <ArrowLeft size={16} /> Back to sign in
      </button>
      {sent ? (
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-success/10 text-success">
            <CheckCircle size={20} />
            <div>
              <p className="text-sm font-medium">Check your email</p>
              <p className="text-xs mt-0.5">We sent a password reset link to {email}. Click it to set your new password.</p>
            </div>
          </div>
          <button onClick={onBack} className="btn-secondary w-full">
            Back to sign in
          </button>
        </div>
      ) : (
        <form onSubmit={handleSubmit} className="space-y-4">
          {error && (
            <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
              <AlertCircle size={16} />
              {error}
            </div>
          )}
          <div>
            <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
            <div className="relative">
              <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="input w-full pl-10"
              />
            </div>
          </div>
          <button type="submit" disabled={loading} className="btn-primary w-full">
            {loading ? 'Sending...' : 'Send Reset Link'}
          </button>
        </form>
      )}
    </AuthShell>
  );
}

export function ResetPasswordPage() {
  const navigate = useNavigate();
  const [password, setPassword] = useState('');
  const [confirmPassword, setConfirmPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);
  const [done, setDone] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    if (password.length < 6) {
      setError('Password must be at least 6 characters');
      return;
    }
    if (password !== confirmPassword) {
      setError('Passwords do not match');
      return;
    }
    setLoading(true);
    const { error } = await supabase.auth.updateUser({ password });
    setLoading(false);
    if (error) {
      setError(error.message);
    } else {
      setDone(true);
      setTimeout(() => navigate('/login'), 3000);
    }
  };

  if (done) {
    return (
      <AuthShell title="Password updated" subtitle="Your new password is set">
        <div className="space-y-4">
          <div className="flex items-center gap-3 p-4 rounded-xl bg-success/10 text-success">
            <CheckCircle size={20} />
            <div>
              <p className="text-sm font-medium">All set!</p>
              <p className="text-xs mt-0.5">Redirecting you to sign in...</p>
            </div>
          </div>
        </div>
      </AuthShell>
    );
  }

  return (
    <AuthShell title="Set new password" subtitle="Enter your new password below">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">New Password</label>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Confirm Password</label>
          <PasswordInput value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} placeholder="Re-enter password" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Updating...' : 'Update Password'}
        </button>
      </form>
    </AuthShell>
  );
}

export function SignupPage() {
  const { signUp } = useAuth();
  const navigate = useNavigate();
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [username, setUsername] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
    const { error } = await signUp(email, password, username);
    setLoading(false);
    if (error) {
      setError(error);
    } else {
      navigate('/onboarding');
    }
  };

  return (
    <AuthShell title="Create your account" subtitle="Start building your academic operating system">
      <form onSubmit={handleSubmit} className="space-y-4">
        {error && (
          <div className="flex items-center gap-2 p-3 rounded-lg bg-error/10 text-error text-sm">
            <AlertCircle size={16} />
            {error}
          </div>
        )}
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Username</label>
          <div className="relative">
            <AtSign size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="text"
              required
              value={username}
              onChange={(e) => setUsername(e.target.value.toLowerCase().replace(/[^a-z0-9_.]/g, ''))}
              placeholder="your_username"
              className="input w-full pl-10"
              minLength={3}
              maxLength={20}
            />
          </div>
          <p className="text-xs text-ink-500 mt-1">This is your social identity. Others can find you by this username.</p>
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Email</label>
          <div className="relative">
            <Mail size={16} className="absolute left-3 top-1/2 -translate-y-1/2 text-ink-500" />
            <input
              type="email"
              required
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="you@example.com"
              className="input w-full pl-10"
            />
          </div>
        </div>
        <div>
          <label className="text-sm text-ink-300 mb-1.5 block">Password</label>
          <PasswordInput value={password} onChange={(e) => setPassword(e.target.value)} placeholder="At least 6 characters" />
        </div>
        <button type="submit" disabled={loading} className="btn-primary w-full">
          {loading ? 'Creating account...' : 'Create Account'}
        </button>
      </form>
      <p className="text-center text-sm text-ink-400 mt-6">
        Already have an account?{' '}
        <Link to="/login" className="text-accent-400 hover:text-accent-300 font-medium">
          Sign in
        </Link>
      </p>
    </AuthShell>
  );
}
