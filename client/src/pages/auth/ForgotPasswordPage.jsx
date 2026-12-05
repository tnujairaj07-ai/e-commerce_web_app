import { useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowLeft, Lock } from 'lucide-react';

const ForgotPasswordPage = () => {
  const [email, setEmail] = useState('');
  const [submitted, setSubmitted] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    setError('');
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    setSubmitted(true);
  };

  return (
    <div className="mx-auto max-w-md py-10">
      <div className="rounded-3xl border border-[#DCE5E2] bg-white p-8 shadow-sm text-center">
        <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-[#D9E8E4] text-[#14433C]">
          <Lock className="h-6 w-6" />
        </div>

        <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">Reset Password</h1>
        <p className="mt-2 text-sm text-slate-500">
          Enter the email address associated with your account and we&apos;ll simulate sending a reset link.
        </p>

        <form onSubmit={handleSubmit} className="mt-6 space-y-4 text-left">
          {error && (
            <div className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
              {error}
            </div>
          )}

          <div>
            <label className="mb-1.5 block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="e.g., name@example.com"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
          </div>

          <button
            type="submit"
            className="w-full rounded-xl bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D]"
          >
            Send Reset Link
          </button>
        </form>

        {submitted && (
          <div className="mt-4 rounded-xl border border-[#C8DDD7] bg-[#E3EFEA] px-4 py-3 text-xs text-[#14433C]">
            <strong>Demo Mode:</strong> Password reset instructions simulated for{' '}
            <span className="font-semibold">{email}</span>. Use{' '}
            <strong>Profile → Change Password</strong> once signed in.
          </div>
        )}

        <div className="mt-6">
          <Link
            to="/login"
            className="inline-flex items-center gap-1.5 text-sm font-medium text-[#14433C] hover:underline"
          >
            <ArrowLeft className="h-4 w-4" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
};

export default ForgotPasswordPage;
