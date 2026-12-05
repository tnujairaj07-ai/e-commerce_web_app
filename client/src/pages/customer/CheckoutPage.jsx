import { useEffect, useState } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { CreditCard, MapPin, Plus, ShieldCheck, Smartphone, Truck } from 'lucide-react';
import toast from 'react-hot-toast';
import { useCart } from '../../context/CartContext';
import { createAddress, fetchAddresses } from '../../services/addressService';
import { createOrder, processMockPayment } from '../../services/orderService';
import { formatCurrency } from '../../utils/format';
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
    title: 'Cash on Delivery',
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
      <div className="rounded-2xl border border-slate-200 bg-white p-10 text-center">
        <h2 className="text-xl font-bold text-slate-900">Your cart is empty</h2>
        <p className="mt-1 text-sm text-slate-500">Add items to your cart before checking out.</p>
        <Link
          to="/products"
          className="mt-5 inline-block rounded-xl bg-indigo-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-indigo-700"
        >
          Browse Catalogue
        </Link>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-bold text-slate-900">Checkout</h1>
        <p className="text-sm text-slate-500">Select your delivery address and payment method</p>
      </div>

      <div className="grid grid-cols-1 gap-8 lg:grid-cols-3">
        <div className="space-y-6 lg:col-span-2">
          {/* Delivery Address */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <div className="flex items-center justify-between gap-2">
              <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
                <MapPin className="h-5 w-5 text-indigo-600" />
                Delivery Address
              </h2>
              <button
                type="button"
                onClick={() => setShowNewAddressForm((prev) => !prev)}
                className="inline-flex items-center gap-1 text-xs font-semibold text-indigo-600 hover:underline"
              >
                <Plus className="h-4 w-4" />
                {showNewAddressForm ? 'Hide Form' : 'Add New Address'}
              </button>
            </div>

            {addresses.length > 0 && (
              <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-2">
                {addresses.map((addr) => {
                  const selected = selectedAddressId === addr._id;
                  return (
                    <label
                      key={addr._id}
                      className={`cursor-pointer rounded-xl border p-4 transition ${
                        selected
                          ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-100'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex items-center gap-2">
                          <input
                            type="radio"
                            name="address"
                            checked={selected}
                            onChange={() => setSelectedAddressId(addr._id)}
                            className="text-indigo-600"
                          />
                          <span className="text-sm font-semibold text-slate-900">{addr.fullName}</span>
                        </div>
                        {addr.isDefault && (
                          <span className="rounded-full bg-indigo-100 px-2 py-0.5 text-[10px] font-semibold text-indigo-700">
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

            {showNewAddressForm && (
              <div className="mt-4">
                <AddressForm
                  onSubmit={handleAddAddress}
                  onCancel={addresses.length > 0 ? () => setShowNewAddressForm(false) : null}
                  submitLabel="Save & Use Address"
                />
              </div>
            )}
          </section>

          {/* Payment Method */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="flex items-center gap-2 text-lg font-semibold text-slate-900">
              <ShieldCheck className="h-5 w-5 text-indigo-600" />
              Payment Method
            </h2>
            <div className="mt-4 space-y-3">
              {PAYMENT_OPTIONS.map(({ id, title, desc, icon: Icon }) => {
                const active = paymentMethod === id;
                return (
                  <label
                    key={id}
                    className={`flex cursor-pointer items-center gap-3 rounded-xl border p-4 transition ${
                      active
                        ? 'border-indigo-600 bg-indigo-50/50 ring-2 ring-indigo-100'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <input
                      type="radio"
                      name="paymentMethod"
                      checked={active}
                      onChange={() => setPaymentMethod(id)}
                      className="text-indigo-600"
                    />
                    <Icon className="h-5 w-5 text-indigo-600" />
                    <div>
                      <p className="text-sm font-semibold text-slate-900">{title}</p>
                      <p className="text-xs text-slate-500">{desc}</p>
                    </div>
                  </label>
                );
              })}
            </div>
          </section>

          {/* Items Preview */}
          <section className="rounded-2xl border border-slate-200 bg-white p-6">
            <h2 className="text-base font-semibold text-slate-900">Items in Order ({items.length})</h2>
            <div className="mt-4 divide-y divide-slate-100">
              {items.map((item) => (
                <div key={item._id} className="flex items-center justify-between gap-3 py-3 text-sm">
                  <div className="flex items-center gap-3">
                    <img
                      src={item.productId.thumbnail}
                      alt={item.productId.title}
                      className="h-12 w-12 rounded-lg bg-slate-100 object-contain p-1"
                    />
                    <div>
                      <p className="font-medium text-slate-900">{item.productId.title}</p>
                      <p className="text-xs text-slate-500">
                        Qty: {item.quantity}
                        {item.selectedVariant ? ` · ${item.selectedVariant}` : ''}
                      </p>
                    </div>
                  </div>
                  <span className="font-semibold text-slate-900">
                    {formatCurrency(item.productId.price * item.quantity)}
                  </span>
                </div>
              ))}
            </div>
          </section>
        </div>

        {/* Summary & Place Order */}
        <div>
          <OrderSummaryBox
            totals={totals}
            actionSlot={
              <button
                type="button"
                disabled={placingOrder || !selectedAddressId}
                onClick={handlePlaceOrder}
                className="w-full rounded-xl bg-indigo-600 py-3 text-sm font-semibold text-white hover:bg-indigo-700 disabled:opacity-50"
              >
                {placingOrder
                  ? 'Validating Stock & Creating Order...'
                  : paymentMethod === 'COD'
                  ? 'Place COD Order'
                  : 'Place Order & Proceed to Payment'}
              </button>
            }
          />
        </div>
      </div>
    </div>
  );
};

export default CheckoutPage;
