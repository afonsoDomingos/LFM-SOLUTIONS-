import React, { useState } from 'react';
import {
  X,
  Trash2,
  ShieldCheck,
  CreditCard,
  Smartphone,
  Building,
  CheckCircle2,
  Ship,
  Plane,
  Truck,
} from 'lucide-react';
import { CartItem, CurrencyCode, MozambiqueLocation, Order } from '../types';
import { formatPrice } from '../data/catalog';
import { apiUrl } from '../lib/api';

interface CartDrawerProps {
  open: boolean;
  onClose: () => void;
  cart: CartItem[];
  currency: CurrencyCode;
  selectedLocation: MozambiqueLocation;
  userEmail?: string;
  onUpdateQty: (productId: string, variant: string, qty: number) => void;
  onRemoveItem: (productId: string, variant: string) => void;
  onCheckoutSuccess: (paymentMethod: string, totalMzn: number, createdOrder?: Order) => void;
}

const PAYMENT_METHODS = [
  { id: 'card', name: 'Cartão Visa / Mastercard (Stripe)', desc: 'Pagamento online seguro via Stripe Checkout', icon: <CreditCard className="w-4 h-4 text-[#059669]" /> },
  { id: 'mpesa', name: 'M-Pesa (Vodacom MZ)', desc: 'Pagamento instantâneo via USSD / App', icon: <Smartphone className="w-4 h-4 text-rose-600" /> },
  { id: 'emola', name: 'e-Mola (Movitel MZ)', desc: 'Transferência móvel sem taxas extras', icon: <Smartphone className="w-4 h-4 text-amber-600" /> },
  { id: 'bim', name: 'Transferência Millennium BIM / BCI', desc: 'NIB Corporativo LFM Solutions', icon: <Building className="w-4 h-4 text-[#059669]" /> },
];

export const CartDrawer: React.FC<CartDrawerProps> = ({
  open,
  onClose,
  cart,
  currency,
  selectedLocation,
  userEmail,
  onUpdateQty,
  onRemoveItem,
  onCheckoutSuccess,
}) => {
  const [selectedPayment, setSelectedPayment] = useState('card');
  const [phoneInput, setPhoneInput] = useState('84 123 4567');
  const [orderPlaced, setOrderPlaced] = useState(false);
  const [placedMessage, setPlacedMessage] = useState('');
  const [stripeLoading, setStripeLoading] = useState(false);
  const [stripeError, setStripeError] = useState('');

  if (!open) return null;

  const subtotalMzn = cart.reduce((acc, item) => {
    const tier =
      item.product.priceTiers.find(
        (t) => item.quantity >= t.minQty && (t.maxQty === null || item.quantity <= t.maxQty)
      ) || item.product.priceTiers[0];
    return acc + tier.priceMzn * item.quantity;
  }, 0);

  const freightMzn = cart.reduce((acc, item) => {
    if (item.shippingMethod === 'sea') {
      return acc + Math.max(1200, Math.round(item.product.cbmPerUnit * item.quantity * 14500));
    }
    if (item.shippingMethod === 'air') {
      return acc + Math.max(2500, Math.round(item.product.weightKg * item.quantity * 680));
    }
    return acc + selectedLocation.lastMileFeeMzn;
  }, 0);

  const totalMzn = subtotalMzn + freightMzn;

  const handleCheckout = async () => {
    setStripeError('');
    const itemsPayload = cart.map((item) => {
      const tier =
        item.product.priceTiers.find(
          (t) => item.quantity >= t.minQty && (t.maxQty === null || item.quantity <= t.maxQty)
        ) || item.product.priceTiers[0];
      return {
        title: item.product.title,
        qty: item.quantity,
        unitPriceMzn: tier.priceMzn,
        image: item.product.image,
      };
    });

    if (selectedPayment === 'card') {
      setStripeLoading(true);
      try {
        const res = await fetch(apiUrl('/api/payments/stripe/create-checkout-session'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            items: itemsPayload,
            freightMzn,
            userEmail,
            port: selectedLocation.port,
            eta: selectedLocation.seaDays,
            originUrl: window.location.origin,
          }),
        });
        const data = await res.json();
        if (!res.ok || !data.url) {
          setStripeError(data.error || 'Não foi possível iniciar o Stripe Checkout.');
          setStripeLoading(false);
          return;
        }
        window.location.href = data.url;
        return;
      } catch {
        setStripeError('Erro de ligação ao servidor Stripe.');
        setStripeLoading(false);
        return;
      }
    }

    if (selectedPayment === 'mpesa' || selectedPayment === 'emola') {
      setStripeLoading(true);
      try {
        const endpoint =
          selectedPayment === 'mpesa' ? '/api/payments/mpesa/c2b' : '/api/payments/emola/c2b';
        const res = await fetch(apiUrl(endpoint), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            phone: phoneInput,
            totalMzn,
            items: itemsPayload,
            userEmail,
            port: selectedLocation.port,
            eta: selectedLocation.seaDays,
          }),
        });
        const data = await res.json();
        setStripeLoading(false);
        if (!res.ok) {
          setStripeError(data.error || 'Erro ao processar pagamento móvel.');
          return;
        }
        setPlacedMessage(data.message || 'Pedido registado!');
        onCheckoutSuccess(data.order?.paymentMethod || selectedPayment, totalMzn, data.order);
        setOrderPlaced(true);
        setTimeout(() => {
          setOrderPlaced(false);
          setPlacedMessage('');
          onClose();
        }, 2600);
        return;
      } catch {
        setStripeLoading(false);
        setStripeError('Erro de ligação ao servidor.');
        return;
      }
    }

    const pm = PAYMENT_METHODS.find((p) => p.id === selectedPayment)?.name || 'Transferência BIM/BCI';
    onCheckoutSuccess(pm, totalMzn);
    setOrderPlaced(true);
    setTimeout(() => {
      setOrderPlaced(false);
      onClose();
    }, 2200);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex justify-end">
      <div className="bg-white w-full max-w-lg h-full flex flex-col shadow-2xl">
        {/* Header */}
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div>
            <h2 className="font-extrabold text-lg text-slate-900">Carrinho & Checkout</h2>
            <p className="text-xs text-slate-500">
              Entrega em {selectedLocation.city} ({selectedLocation.port})
            </p>
          </div>
          <button onClick={onClose} className="p-2 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Body */}
        <div className="flex-1 overflow-y-auto p-6 space-y-5">
          {orderPlaced ? (
            <div className="py-16 text-center space-y-3">
              <div className="w-16 h-16 rounded-full bg-emerald-50 text-emerald-600 flex items-center justify-center mx-auto">
                <CheckCircle2 className="w-10 h-10" />
              </div>
              <h3 className="text-xl font-extrabold text-slate-900">Pedido Confirmado!</h3>
              <p className="text-sm text-slate-600 max-w-xs mx-auto">
                {placedMessage ||
                  'O seu pedido foi registado com Garantia Comercial LFM Solutions. Pode acompanhar o envio em "Pedidos & Rastreio".'}
              </p>
            </div>
          ) : cart.length === 0 ? (
            <div className="py-16 text-center text-slate-500 text-sm">
              O seu carrinho está vazio. Adicione produtos do catálogo para iniciar uma importação.
            </div>
          ) : (
            <>
              <div className="space-y-3">
                {cart.map((item) => {
                  const tier =
                    item.product.priceTiers.find(
                      (t) => item.quantity >= t.minQty && (t.maxQty === null || item.quantity <= t.maxQty)
                    ) || item.product.priceTiers[0];

                  return (
                    <div
                      key={`${item.product.id}-${item.variant}`}
                      className="flex gap-3 p-3 rounded-2xl border border-slate-200 bg-slate-50/50"
                    >
                      <img
                        src={item.product.image}
                        alt={item.product.title}
                        className="w-16 h-16 rounded-xl object-cover shrink-0 border border-slate-200"
                      />
                      <div className="flex-1 min-w-0">
                        <h4 className="text-xs font-bold text-slate-900 line-clamp-2">
                          {item.product.title}
                        </h4>
                        <div className="text-[11px] text-slate-500 mt-0.5 flex items-center gap-2">
                          <span>{item.variant}</span>
                          <span>·</span>
                          <span className="inline-flex items-center gap-1 text-[#059669] font-semibold">
                            {item.shippingMethod === 'sea' && <Ship className="w-3 h-3" />}
                            {item.shippingMethod === 'air' && <Plane className="w-3 h-3" />}
                            {item.shippingMethod === 'local' && <Truck className="w-3 h-3" />}
                            {item.shippingMethod === 'sea'
                              ? 'Marítimo'
                              : item.shippingMethod === 'air'
                              ? 'Aéreo'
                              : 'Stock MZ'}
                          </span>
                        </div>

                        <div className="flex items-center justify-between mt-2">
                          <div className="flex items-center gap-1.5">
                            <button
                              onClick={() =>
                                onUpdateQty(
                                  item.product.id,
                                  item.variant,
                                  Math.max(item.product.moq, item.quantity - 1)
                                )
                              }
                              className="w-6 h-6 rounded bg-white border border-slate-200 text-xs font-bold cursor-pointer"
                            >
                              -
                            </button>
                            <span className="text-xs font-bold px-1.5">{item.quantity}</span>
                            <button
                              onClick={() =>
                                onUpdateQty(item.product.id, item.variant, item.quantity + 1)
                              }
                              className="w-6 h-6 rounded bg-white border border-slate-200 text-xs font-bold cursor-pointer"
                            >
                              +
                            </button>
                          </div>

                          <div className="flex items-center gap-2">
                            <span className="text-xs font-extrabold text-[#059669]">
                              {formatPrice(tier.priceMzn * item.quantity, currency)}
                            </span>
                            <button
                              onClick={() => onRemoveItem(item.product.id, item.variant)}
                              className="text-slate-400 hover:text-rose-600 cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Mozambican Payment Methods */}
              <div className="pt-2">
                <h3 className="text-xs font-bold uppercase tracking-wider text-slate-500 mb-2.5">
                  Método de Pagamento (Moçambique)
                </h3>
                <div className="space-y-2">
                  {PAYMENT_METHODS.map((pm) => (
                    <label
                      key={pm.id}
                      onClick={() => setSelectedPayment(pm.id)}
                      className={`flex items-center gap-3 p-3 rounded-xl border cursor-pointer transition ${
                        selectedPayment === pm.id
                          ? 'border-[#059669] bg-emerald-50/60'
                          : 'border-slate-200 hover:border-slate-300'
                      }`}
                    >
                      <input
                        type="radio"
                        name="payment"
                        checked={selectedPayment === pm.id}
                        onChange={() => setSelectedPayment(pm.id)}
                        className="accent-[#059669]"
                      />
                      <div className="p-2 rounded-lg bg-white border border-slate-100">{pm.icon}</div>
                      <div>
                        <div className="text-xs font-bold text-slate-900">{pm.name}</div>
                        <div className="text-[11px] text-slate-500">{pm.desc}</div>
                      </div>
                    </label>
                  ))}
                </div>

                {(selectedPayment === 'mpesa' || selectedPayment === 'emola') && (
                  <div className="mt-3">
                    <label className="text-xs font-semibold text-slate-700 block mb-1">
                      Número {selectedPayment === 'mpesa' ? 'M-Pesa (84/85)' : 'e-Mola (86/87)'}:
                    </label>
                    <input
                      type="text"
                      value={phoneInput}
                      onChange={(e) => setPhoneInput(e.target.value)}
                      className="w-full px-3.5 py-2 rounded-xl border border-slate-300 text-sm font-medium focus:border-[#059669] outline-none"
                    />
                  </div>
                )}
              </div>
            </>
          )}
        </div>

        {/* Footer Totals */}
        {cart.length > 0 && !orderPlaced && (
          <div className="p-6 border-t border-slate-200 bg-slate-50 space-y-3">
            <div className="space-y-1 text-xs text-slate-600">
              <div className="flex justify-between">
                <span>Subtotal Mercadoria</span>
                <span className="font-semibold">{formatPrice(subtotalMzn, currency)}</span>
              </div>
              <div className="flex justify-between">
                <span>Frete & Consolidação ({selectedLocation.port})</span>
                <span className="font-semibold">{formatPrice(freightMzn, currency)}</span>
              </div>
              <div className="flex justify-between text-sm font-extrabold text-slate-900 pt-2 border-t border-slate-200">
                <span>Total a Pagar</span>
                <span className="text-[#059669]">{formatPrice(totalMzn, currency)}</span>
              </div>
            </div>

            {stripeError && (
              <div className="p-2.5 rounded-xl bg-rose-50 text-rose-600 text-xs font-semibold">
                {stripeError}
              </div>
            )}

            <button
              onClick={handleCheckout}
              disabled={stripeLoading}
              className="w-full py-3 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm flex items-center justify-center gap-2 shadow-md transition cursor-pointer disabled:opacity-60"
            >
              <ShieldCheck className="w-4 h-4" />
              {stripeLoading
                ? 'A redirecionar para o Stripe...'
                : selectedPayment === 'card'
                ? 'Pagar com Cartão (Stripe)'
                : 'Pagar com Garantia Comercial'}
            </button>
          </div>
        )}
      </div>
    </div>
  );
};
