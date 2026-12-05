import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, Plus, Smartphone, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { createAddress, fetchAddresses } from '../../services/addressService';
import { createOrder, processMockPayment } from '../../services/orderService';
import Loader from '../../components/common/Loader';
import OrderSummaryBox from '../../components/cart/OrderSummaryBox';
import AddressForm from '../../components/customer/AddressForm';

const PAYMENT_OPTIONS = [
  {
    id: 'MOCK_CARD',
    title: 'Mock Credit / Debit Card',
    desc: 'Simulated card checkout (no real card details collected)',
    icon: CreditCard,
  },
  {
    id: 'MOCK_UPI',
    title: 'Mock UPI / Instant Pay',
    desc: 'Simulated instant payment confirmation',
    icon: Smartphone,
  },
  {
    id: 'COD',
    title: 'Cash on Delivery (COD)',
    desc: 'Pay when your order arrives',
    icon: Truck,
  },
];

const CheckoutPage = () => {
  const { items, totals, refreshCart } = useCart();
  const navigate = useNavigate();

  const [addresses, setAddresses] = useState([]);
  const [selectedAddressId, setSelectedAddressId] = useState('');
  const [showNewAddressForm, setShowNewAddressForm] = useState(false);
  const [paymentMethod, setPaymentMethod] = useState('MOCK_CARD');
  const [loading, setLoading] = useState(true);
  const [placingOrder, setPlacingOrder] = useState(false);

  const loadAddresses = async () => {
    setLoading(true);
    try {
      const list = await fetchAddresses();
      setAddresses(list);
      const defaultAddr = list.find((a) => a.isDefault) || list[0];
      if (defaultAddr) setSelectedAddressId(defaultAddr._id);
      if (list.length === 0) setShowNewAddressForm(true);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadAddresses();
  }, []);

  const handleAddAddress = async (payload) => {
    const newAddr = await createAddress(payload);
    toast.success('Delivery address saved');
    setAddresses((prev) => [newAddr, ...prev]);
    setSelectedAddressId(newAddr._id);
    setShowNewAddressForm(false);
  };

  const handlePlaceOrder = async () => {
    if (!selectedAddressId) {
      toast.error('Please select or add a delivery address.');
      return;
    }

    setPlacingOrder(true);
    try {
      const order = await createOrder({
        addressId: selectedAddressId,
        paymentMethod,
      });
      await refreshCart();

      if (paymentMethod === 'COD') {
        await processMockPayment(order._id, { paymentMethod: 'COD' });
        navigate(`/order-confirmation/${order._id}`);
      } else {
        navigate(`/payment/${order._id}`);
      }
    } catch (err) {
      toast.error(err.message);
    } finally {
      setPlacingOrder(false);
    }
  };

  if (loading) return <Loader text="Preparing checkout..." />;

  if (!items || items.length === 0) {
    return (
      <div className="rounded-2xl border border-[#DCE5E2] bg-white p-10 text-center">
        <h2 className="font-serif-display text-2xl font-semibold text-[#14433C]">Your cart is empty</h2>
        <p className="mt-1 text-sm text-slate-500">Add items to your cart before checking out.</p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-full bg-[#14433C] px-6 py-2.5 text-xs font-bold uppercase tracking-wider text-white hover:bg-[#0E332D]"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <nav className="flex items-center gap-2 text-xs text-slate-500">
          <Link to="/cart" className="hover:text-[#14433C]">Cart</Link>
          <span>&gt;</span>
          <span className="font-semibold text-[#14433C]">Checkout</span>
        </nav>
        <h1 className="font-serif-display mt-2 text-3xl font-semibold text-[#1A2B28]">Checkout</h1>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-8 lg:col-span-2">
          {/* 1. Delivery Address */}
          <section className="space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#1A2B28]">
              1. Delivery Address
            </h2>

            {addresses.length > 0 && (
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr, idx) => {
                  const selected = selectedAddressId === addr._id;
                  return (
                    <label
                      key={addr._id}
                      className={`cursor-pointer rounded-2xl border-2 bg-white p-4 transition ${
                        selected
                          ? 'border-[#14433C] shadow-xs'
                          : 'border-[#DCE5E2] hover:border-[#B8D1CA]'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="address"
                            checked={selected}
                            onChange={() => setSelectedAddressId(addr._id)}
                            className="accent-[#14433C]"
                          />
                          <span className="text-sm font-bold text-[#1A2B28]">
                            {addr.fullName || `Address ${idx + 1}`}
                          </span>
                        </div>
                        {addr.isDefault && (
                          <span className="rounded-full bg-[#14433C] px-2.5 py-0.5 text-[10px] font-semibold text-white">
                            Default
                          </span>
                        )}
                      </div>
                      <p className="mt-2 text-xs text-slate-600">
                        {addr.street}, {addr.city}, {addr.state} - {addr.postalCode}
                      </p>
                      <p className="mt-1 text-xs text-slate-500">Phone: {addr.phone}</p>
                    </label>
                  );
                })}
              </div>
            )}

            <button
              type="button"
              onClick={() => setShowNewAddressForm((prev) => !prev)}
              className="flex w-full items-center justify-center gap-1.5 rounded-full border border-[#DCE5E2] bg-white py-2.5 text-xs font-semibold text-[#1A2B28] hover:border-[#14433C] hover:bg-[#E3EFEA]/40 transition"
            >
              <Plus className="h-4 w-4" />
              {showNewAddressForm ? 'Hide New Address Form' : 'Add New Address'}
            </button>

            {showNewAddressForm && (
              <AddressForm
                onSubmit={handleAddAddress}
                onCancel={addresses.length > 0 ? () => setShowNewAddressForm(false) : null}
                submitLabel="Save & Use Address"
              />
            )}
          </section>

          {/* 2. Payment Method */}
          <section className="space-y-4">
            <h2 className="font-serif-display text-xl font-semibold text-[#1A2B28]">
              2. Payment Method
            </h2>
            <div className="space-y-3">
              {PAYMENT_OPTIONS.map(({ id, title, desc, icon: Icon }) => {
                const active = paymentMethod === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center justify-between gap-3 rounded-2xl border-2 bg-white p-4 transition ${
                      active
                        ? 'border-[#14433C] shadow-xs'
                        : 'border-[#DCE5E2] hover:border-[#B8D1CA]'
                    }`}
                  >
                    <div className="flex items-center gap-3">
                      <div className="rounded-xl bg-[#E3EFEA] p-2.5 text-[#14433C]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <p className="text-sm font-semibold text-[#1A2B28]">{title}</p>
                        <p className="text-xs text-slate-500">{desc}</p>
                      </div>
                    </div>
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(id)}
                      className="h-4 w-4 accent-[#14433C]"
                    />
                  </label>
                );
              })}
            </div>
          </section>
        </div>

        {/* Summary & Place Order */}
        <div>
          <OrderSummaryBox
            totals={totals}
            items={items}
            actionSlot={
              <button
                type="button"
                disabled={placingOrder || !selectedAddressId}
                onClick={handlePlaceOrder}
                className="w-full rounded-full bg-[#14433C] py-3 text-xs font-bold uppercase tracking-wider text-white transition hover:bg-[#0E332D] disabled:opacity-50"
              >
                {placingOrder
                  ? 'Validating Stock & Creating Order...'
                  : paymentMethod === 'COD'
                  ? 'Place COD Order'
                  : 'Place Order'}
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
