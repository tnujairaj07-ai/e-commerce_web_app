export const formatCurrency = (amount) =>
  new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
  }).format(Number(amount || 0));

export const formatDate = (dateStr) => {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'short',
    day: 'numeric',
  });
};

export const getOriginalPrice = (price, discountPercentage = 0) => {
  if (!discountPercentage || discountPercentage <= 0 || discountPercentage >= 100) {
    return null;
  }
  return Number((price / (1 - discountPercentage / 100)).toFixed(2));
};

export const ORDER_STATUS_STYLES = {
  Placed: 'bg-amber-50 text-amber-800 border-amber-200',
  Confirmed: 'bg-[#E3EFEA] text-[#14433C] border-[#B8D1CA]',
  Shipped: 'bg-sky-50 text-sky-800 border-sky-200',
  Delivered: 'bg-emerald-50 text-emerald-800 border-emerald-200',
  Cancelled: 'bg-rose-50 text-rose-800 border-rose-200',
};
