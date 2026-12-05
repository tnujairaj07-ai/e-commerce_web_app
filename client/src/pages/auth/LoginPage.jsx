import { useState } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { ArrowRight, Eye, EyeOff, Sprout } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const LoginPage = () => {
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const redirectTo = location.state?.from?.pathname;

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (!email.trim() || !password) {
      setError('Please enter both email and password.');
      return;
    }

    setSubmitting(true);
    try {
      const user = await login({ email: email.trim(), password });
      if (redirectTo) {
        navigate(redirectTo, { replace: true });
      } else {
        navigate(user.role === 'admin' ? '/admin' : '/', { replace: true });
      }
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  const fillDemoCredentials = (demoEmail, demoPass) => {
    setEmail(demoEmail);
    setPassword(demoPass);
    setError('');
  };

  return (
    <div className="relative mx-auto max-w-md py-6">
      {/* Subtle Botanical Accent */}
      <div className="pointer-events-none absolute -left-16 -top-4 h-36 w-36 rounded-full bg-[#D9E8E4]/60 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-4 -right-16 h-40 w-40 rounded-full bg-[#C8DDD7]/50 blur-2xl" />

      <div className="relative rounded-3xl border-2 border-[#C8DDD7] bg-white p-8 shadow-sm">
        <div className="text-center">
          <div className="mx-auto mb-3 flex h-10 w-10 items-center justify-center rounded-full bg-[#E3EFEA] text-[#14433C]">
            <Sprout className="h-5 w-5" />
          </div>
          <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">Welcome Back</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Sign in to your ShopSphere account
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="Email Address"
              className="w-full rounded-xl border border-[#DCE5E2] bg-white px-3.5 py-2.5 text-sm outline-none transition focus:border-[#14433C]"
            />
          </div>

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Password</label>
            <div className="relative">
              <input
                type={showPassword ? 'text' : 'password'}
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Password"
                className="w-full rounded-xl border border-[#DCE5E2] bg-white py-2.5 pl-3.5 pr-10 text-sm outline-none transition focus:border-[#14433C]"
              />
              <button
                type="button"
                onClick={() => setShowPassword((prev) => !prev)}
                className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-slate-700"
                aria-label="Toggle password visibility"
              >
                {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
              </button>
            </div>
            <div className="mt-1.5 text-right">
              <Link to="/forgot-password" className="text-xs font-medium text-[#14433C] hover:underline">
                Forgot Password?
              </Link>
            </div>
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:opacity-50"
          >
            {submitting ? 'Signing in...' : 'Sign In'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        {/* Demo Credentials Box */}
        <div className="mt-6 rounded-2xl bg-[#C8DDD7]/75 p-4 text-center">
          <p className="font-serif-display text-base font-semibold text-[#1A2B28]">
            Demo Credentials
          </p>
          <div className="mt-3 grid grid-cols-2 gap-2.5">
            <button
              type="button"
              onClick={() => fillDemoCredentials('customer@shop.com', 'Customer@123')}
              className="rounded-full border border-[#14433C]/40 bg-white/75 px-3 py-2 text-xs font-semibold text-[#14433C] hover:bg-white transition"
            >
              Fill Customer
            </button>
            <button
              type="button"
              onClick={() => fillDemoCredentials('admin@shop.com', 'Admin@123')}
              className="rounded-full border border-[#14433C]/40 bg-white/75 px-3 py-2 text-xs font-semibold text-[#14433C] hover:bg-white transition"
            >
              Fill Admin
            </button>
          </div>
        </div>

        <p className="mt-6 text-center text-sm text-slate-600">
          Don&apos;t have an account?{' '}
          <Link to="/register" className="font-semibold text-[#14433C] hover:underline">
            Register
          </Link>
        </p>
      </div>
    </div>
  );
};

export default LoginPage;
