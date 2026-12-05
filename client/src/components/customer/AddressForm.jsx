import { useState } from 'react';

const EMPTY_ADDRESS = {
  fullName: '',
  phone: '',
  street: '',
  city: '',
  state: '',
  postalCode: '',
  country: 'India',
  isDefault: false,
};

const AddressForm = ({ initialData = null, onSubmit, onCancel, submitLabel = 'Save Address' }) => {
  const [form, setForm] = useState(
    initialData ? { ...EMPTY_ADDRESS, ...initialData } : EMPTY_ADDRESS
  );
  const [error, setError] = useState('');
  const [saving, setSaving] = useState(false);

  const handleChange = (e) => {
    const { name, value, type, checked } = e.target;
    setForm((prev) => ({
      ...prev,
      [name]: type === 'checkbox' ? checked : value,
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');

    const required = [
      ['fullName', 'Recipient name'],
      ['phone', 'Phone number'],
      ['street', 'Street address'],
      ['city', 'City'],
      ['state', 'State'],
      ['postalCode', 'Postal code'],
    ];

    for (const [key, label] of required) {
      if (!form[key]?.trim()) {
        setError(`${label} is required.`);
        return;
      }
    }

    setSaving(true);
    try {
      await onSubmit({
        fullName: form.fullName.trim(),
        phone: form.phone.trim(),
        street: form.street.trim(),
        city: form.city.trim(),
        state: form.state.trim(),
        postalCode: form.postalCode.trim(),
        country: form.country.trim() || 'India',
        isDefault: Boolean(form.isDefault),
      });
    } catch (err) {
      setError(err.message);
    } finally {
      setSaving(false);
    }
  };

  const inputClass =
    'w-full rounded-xl border border-[#DCE5E2] bg-[#E8F0ED]/50 px-3.5 py-2.5 text-sm text-[#1A2B28] placeholder:text-slate-400 outline-none focus:border-[#14433C] focus:bg-white transition';

  return (
    <form onSubmit={handleSubmit} className="space-y-4 rounded-2xl border border-[#C8DDD7] bg-white p-5">
      {error && (
        <div className="rounded-xl border border-rose-200 bg-rose-50 px-3 py-2 text-xs text-rose-700">
          {error}
        </div>
      )}

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Full Name *</label>
          <input name="fullName" value={form.fullName} onChange={handleChange} placeholder="John Doe" className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Phone Number *</label>
          <input name="phone" value={form.phone} onChange={handleChange} placeholder="+91 9876543210" className={inputClass} />
        </div>
      </div>

      <div>
        <label className="mb-1 block text-xs font-semibold text-slate-700">Street Address *</label>
        <input name="street" value={form.street} onChange={handleChange} placeholder="123 Main Street" className={inputClass} />
      </div>

      <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">City *</label>
          <input name="city" value={form.city} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">State *</label>
          <input name="state" value={form.state} onChange={handleChange} className={inputClass} />
        </div>
        <div>
          <label className="mb-1 block text-xs font-semibold text-slate-700">Postal Code *</label>
          <input name="postalCode" value={form.postalCode} onChange={handleChange} className={inputClass} />
        </div>
      </div>

      <div className="flex flex-wrap items-center justify-between gap-3 pt-1">
        <label className="flex cursor-pointer items-center gap-2 text-xs font-medium text-slate-700">
          <input
            type="checkbox"
            name="isDefault"
            checked={form.isDefault}
            onChange={handleChange}
            className="h-4 w-4 rounded border-[#C8DDD7] accent-[#14433C]"
          />
          Set as default delivery address
        </label>

        <div className="flex gap-2">
          {onCancel && (
            <button
              type="button"
              onClick={onCancel}
              className="rounded-full border border-[#DCE5E2] bg-white px-4 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50"
            >
              Cancel
            </button>
          )}
          <button
            type="submit"
            disabled={saving}
            className="rounded-full bg-[#14433C] px-5 py-2 text-xs font-semibold text-white hover:bg-[#0E332D] disabled:opacity-50"
          >
            {saving ? 'Saving...' : submitLabel}
          </button>
        </div>
      </div>
    </form>
  );
};

export default AddressForm;
