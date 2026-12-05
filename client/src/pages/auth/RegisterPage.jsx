import { useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { useAuth } from '../../context/AuthContext';

const RegisterPage = () => {
  const { register } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    name: '',
    email: '',
    phone: '',
    password: '',
    confirmPassword: '',
  });
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const handleChange = (e) => {
    setForm((prev) => ({ ...prev, [e.target.name]: e.target.value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    if (form.name.trim().length < 2) {
      setError('Name must be at least 2 characters.');
      return;
    }
    if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
      setError('Please enter a valid email address.');
      return;
    }
    if (form.password.length < 6) {
      setError('Password must be at least 6 characters.');
      return;
    }
    if (form.password !== form.confirmPassword) {
      setError('Passwords do not match.');
      return;
    }

    setSubmitting(true);
    try {
      await register({
        name: form.name.trim(),
        email: form.email.trim(),
        phone: form.phone.trim(),
        password: form.password,
      });
      navigate('/', { replace: true });
    } catch (err) {
      setError(err.message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="relative mx-auto max-w-md py-6">
      <div className="pointer-events-none absolute -left-16 top-4 h-36 w-36 rounded-full bg-[#D9E8E4]/60 blur-2xl" />
      <div className="pointer-events-none absolute -bottom-4 -right-16 h-40 w-40 rounded-full bg-[#C8DDD7]/50 blur-2xl" />

      <div className="relative rounded-3xl border border-[#DCE5E2] bg-white p-8 shadow-sm">
        <div className="text-center">
          <h1 className="font-serif-display text-3xl font-semibold text-[#1A2B28]">Create Account</h1>
          <p className="mt-1.5 text-sm text-slate-500">
            Join ShopSphere for faster checkout and order tracking
          </p>
        </div>

        {error && (
          <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
            {error}
          </div>
        )}

        <form onSubmit={handleSubmit} className="mt-6 space-y-4">
          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name</label>
            <input
              name="name"
              value={form.name}
              onChange={handleChange}
              placeholder="e.g., Jane Doe"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Email Address</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              placeholder="e.g., jane@example.com"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
          </div>

          <div>
            <input
              name="phone"
              value={form.phone}
              onChange={handleChange}
              placeholder="Phone Number (Optional)"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
          </div>

          <div>
            <label className="mb-1 block text-xs font-semibold text-slate-700">Password</label>
            <input
              type="password"
              name="password"
              value={form.password}
              onChange={handleChange}
              placeholder="Create a password"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
            <p className="mt-1 text-[11px] text-slate-400">At least 6 characters</p>
          </div>

          <div>
            <input
              type="password"
              name="confirmPassword"
              value={form.confirmPassword}
              onChange={handleChange}
              placeholder="Confirm Password"
              className="w-full rounded-xl border border-[#DCE5E2] px-3.5 py-2.5 text-sm outline-none focus:border-[#14433C]"
            />
          </div>

          <button
            type="submit"
            disabled={submitting}
            className="flex w-full items-center justify-center gap-2 rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:opacity-50"
          >
            {submitting ? 'Creating Account...' : 'Create Account'}
            {!submitting && <ArrowRight className="h-4 w-4" />}
          </button>
        </form>

        <p className="mt-6 text-center text-sm text-slate-600">
          Already have an account?{' '}
          <Link to="/login" className="font-semibold text-[#14433C] hover:underline">
            Sign In
          </Link>
        </p>
      </div>
    </div>
  );
};

export default RegisterPage;
