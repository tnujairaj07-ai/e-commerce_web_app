import { CheckCircle2, Clock, PackageCheck, Truck, XCircle } from 'lucide-react';

const STEPS = [
  { key: 'Placed', label: 'Placed', icon: Clock },
  { key: 'Confirmed', label: 'Confirmed', icon: PackageCheck },
  { key: 'Shipped', label: 'Shipped', icon: Truck },
  { key: 'Delivered', label: 'Delivered', icon: CheckCircle2 },
];

const OrderStatusStepper = ({ currentStatus }) => {
  if (currentStatus === 'Cancelled') {
    return (
      <div className="flex items-center gap-3 rounded-2xl border border-rose-200 bg-rose-50 p-4 text-rose-800">
        <XCircle className="h-6 w-6 shrink-0 text-rose-600" />
        <div>
          <p className="font-semibold">Order Cancelled</p>
          <p className="text-xs text-rose-700">
            This order was cancelled and any reserved inventory has been restored.
          </p>
        </div>
      </div>
    );
  }

  const activeIndex = Math.max(
    0,
    STEPS.findIndex((step) => step.key === currentStatus)
  );

  return (
    <div className="rounded-2xl border border-slate-200 bg-white p-6">
      <div className="grid grid-cols-2 gap-4 sm:grid-cols-4">
        {STEPS.map((step, index) => {
          const Icon = step.icon;
          const completed = index <= activeIndex;
          const isCurrent = index === activeIndex;

          return (
            <div key={step.key} className="flex flex-col items-center text-center">
              <div
                className={`flex h-11 w-11 items-center justify-center rounded-full border-2 transition ${
                  completed
                    ? 'border-indigo-600 bg-indigo-600 text-white'
                    : 'border-slate-200 bg-slate-50 text-slate-400'
                } ${isCurrent ? 'ring-4 ring-indigo-100' : ''}`}
              >
                <Icon className="h-5 w-5" />
              </div>
              <span
                className={`mt-2 text-xs font-semibold ${
                  completed ? 'text-indigo-700' : 'text-slate-400'
                }`}
              >
                {step.label}
              </span>
            </div>
          );
        })}
      </div>
    </div>
  );
};

export default OrderStatusStepper;
