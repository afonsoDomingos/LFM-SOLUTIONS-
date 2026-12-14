import React, { useState } from 'react';
import {
  X,
  ShieldCheck,
  MessageSquare,
  ShoppingCart,
  Truck,
  Plane,
  Ship,
  CheckCircle2,
  Star,
  Plus,
  Minus,
  MapPin,
} from 'lucide-react';
import { CurrencyCode, MozambiqueLocation, Product } from '../types';
import { formatPrice } from '../data/catalog';

interface ProductModalProps {
  product: Product | null;
  onClose: () => void;
  currency: CurrencyCode;
  selectedLocation: MozambiqueLocation;
  onAddToCart: (product: Product, quantity: number, variant: string, shippingMethod: 'sea' | 'air' | 'local') => void;
  onContactSupplier: (product: Product) => void;
  onRequestSample: (product: Product) => void;
}

export const ProductModal: React.FC<ProductModalProps> = ({
  product,
  onClose,
  currency,
  selectedLocation,
  onAddToCart,
  onContactSupplier,
  onRequestSample,
}) => {
  const [selectedVariant, setSelectedVariant] = useState<string>('');
  const [qty, setQty] = useState<number>(1);
  const [shippingMethod, setShippingMethod] = useState<'sea' | 'air' | 'local'>('sea');
  const [addedFeedback, setAddedFeedback] = useState(false);

  if (!product) return null;

  const activeVariant = selectedVariant || product.variants[0];
  const effectiveQty = Math.max(qty, product.moq);

  // Determine tiered unit price
  const activeTier =
    product.priceTiers.find(
      (t) => effectiveQty >= t.minQty && (t.maxQty === null || effectiveQty <= t.maxQty)
    ) || product.priceTiers[0];

  const unitPriceMzn = activeTier.priceMzn;
  const subtotalMzn = unitPriceMzn * effectiveQty;

  // Estimate freight to Mozambique
  const seaFreightMzn = Math.max(1200, Math.round(product.cbmPerUnit * effectiveQty * 14500));
  const airFreightMzn = Math.max(2500, Math.round(product.weightKg * effectiveQty * 680));
  const localFreightMzn = selectedLocation.lastMileFeeMzn;

  const estimatedFreightMzn =
    shippingMethod === 'sea' ? seaFreightMzn : shippingMethod === 'air' ? airFreightMzn : localFreightMzn;

  const handleAdd = () => {
    onAddToCart(product, effectiveQty, activeVariant, shippingMethod);
    setAddedFeedback(true);
    setTimeout(() => setAddedFeedback(false), 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/60 backdrop-blur-xs flex items-center justify-center p-3 sm:p-6 overflow-y-auto">
      <div className="bg-white rounded-3xl max-w-5xl w-full max-h-[92vh] overflow-y-auto shadow-2xl border border-slate-200">
        {/* Top Bar */}
        <div className="sticky top-0 bg-white/95 backdrop-blur-sm z-10 px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <span className="font-semibold text-[#059669]">{product.supplierName}</span>
            <span>·</span>
            <span>{product.originCity}, {product.originCountry}</span>
            {product.verified && (
              <span className="inline-flex items-center gap-1 bg-emerald-50 text-[#059669] font-bold px-2 py-0.5 rounded-full">
                <ShieldCheck className="w-3.5 h-3.5" /> Fabricante Verificado
              </span>
            )}
          </div>
          <button
            onClick={onClose}
            className="p-2 rounded-full hover:bg-slate-100 text-slate-500 cursor-pointer"
          >
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="p-6 grid grid-cols-1 lg:grid-cols-12 gap-7">
          {/* Left: Image & Specs */}
          <div className="lg:col-span-5 space-y-4">
            <div className="aspect-square rounded-2xl overflow-hidden bg-slate-100 border border-slate-200">
              <img
                src={product.image}
                alt={product.title}
                className="w-full h-full object-cover"
              />
            </div>

            {/* Specs Table */}
            <div className="bg-slate-50 rounded-2xl p-4 border border-slate-200/70">
              <h4 className="font-bold text-xs uppercase tracking-wider text-slate-500 mb-3">
                Especificações Técnicas
              </h4>
              <div className="space-y-2 text-xs">
                {Object.entries(product.specs).map(([k, v]) => (
                  <div key={k} className="flex justify-between gap-4 border-b border-slate-200/60 pb-1.5 last:border-0 last:pb-0">
                    <span className="text-slate-500">{k}</span>
                    <span className="font-semibold text-slate-800 text-right">{v}</span>
                  </div>
                ))}
                <div className="flex justify-between gap-4 pt-1">
                  <span className="text-slate-500">Peso / Volume unitário</span>
                  <span className="font-semibold text-slate-800">
                    {product.weightKg} kg · {product.cbmPerUnit} m³
                  </span>
                </div>
              </div>
            </div>
          </div>

          {/* Right: Pricing, Variants & Mozambique Logistics */}
          <div className="lg:col-span-7 flex flex-col justify-between space-y-5">
            <div>
              <h2 className="text-lg sm:text-xl font-extrabold text-slate-900 leading-snug">
                {product.title}
              </h2>

              <div className="flex flex-wrap items-center gap-4 mt-2 text-xs text-slate-600">
                <span className="flex items-center gap-1 text-amber-500 font-bold">
                  <Star className="w-4 h-4 fill-current" /> {product.rating}
                </span>
                <span>{product.soldCount} pedidos concluídos</span>
                <span className="text-[#059669] font-semibold">
                  Taxa de recompra {product.repurchaseRate}%
                </span>
                <span>Resposta: {product.responseRate}%</span>
              </div>

              {/* Wholesale Price Tiers (Alibaba Signature) */}
              <div className="mt-4 bg-emerald-50/60 border border-emerald-100 rounded-2xl p-4">
                <div className="text-xs font-semibold text-[#059669] mb-2">
                  Preços por Quantidade (Atacado em {currency})
                </div>
                <div className="grid grid-cols-3 gap-3">
                  {product.priceTiers.map((tier, idx) => {
                    const isCurrent = tier === activeTier;
                    return (
                      <div
                        key={idx}
                        onClick={() => setQty(tier.minQty)}
                        className={`p-2.5 rounded-xl border transition cursor-pointer ${
                          isCurrent
                            ? 'bg-white border-[#059669] shadow-sm'
                            : 'bg-white/60 border-transparent hover:border-emerald-200'
                        }`}
                      >
                        <div className="text-sm sm:text-base font-extrabold text-slate-900">
                          {formatPrice(tier.priceMzn, currency)}
                        </div>
                        <div className="text-[11px] text-slate-500 mt-0.5">
                          {tier.maxQty
                            ? `${tier.minQty} - ${tier.maxQty} ${product.moqUnit}`
                            : `≥ ${tier.minQty} ${product.moqUnit}`}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>

              {/* Variant Selector */}
              <div className="mt-4">
                <label className="text-xs font-bold text-slate-700 block mb-2">
                  Modelo / Variação:
                </label>
                <div className="flex flex-wrap gap-2">
                  {product.variants.map((v) => (
                    <button
                      key={v}
                      onClick={() => setSelectedVariant(v)}
                      className={`px-3 py-1.5 rounded-xl text-xs font-medium border transition cursor-pointer ${
                        activeVariant === v
                          ? 'border-[#059669] bg-emerald-50 text-[#059669] font-bold'
                          : 'border-slate-200 text-slate-700 hover:border-slate-300'
                      }`}
                    >
                      {v}
                    </button>
                  ))}
                </div>
              </div>

              {/* Quantity Stepper */}
              <div className="mt-4 flex items-center justify-between bg-slate-50 rounded-2xl p-3 border border-slate-200/70">
                <div>
                  <span className="text-xs font-bold text-slate-800 block">Quantidade</span>
                  <span className="text-[11px] text-slate-500">
                    MOQ mínimo: {product.moq} {product.moqUnit}
                  </span>
                </div>
                <div className="flex items-center gap-2">
                  <button
                    onClick={() => setQty(Math.max(product.moq, effectiveQty - 1))}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Minus className="w-4 h-4" />
                  </button>
                  <input
                    type="number"
                    min={product.moq}
                    value={effectiveQty}
                    onChange={(e) => setQty(Math.max(product.moq, Number(e.target.value) || product.moq))}
                    className="w-16 text-center font-bold text-sm bg-white border border-slate-200 rounded-lg py-1"
                  />
                  <button
                    onClick={() => setQty(effectiveQty + 1)}
                    className="w-8 h-8 rounded-lg bg-white border border-slate-200 flex items-center justify-center hover:bg-slate-100 cursor-pointer"
                  >
                    <Plus className="w-4 h-4" />
                  </button>
                </div>
              </div>

              {/* Mozambique Logistics Selector */}
              <div className="mt-4">
                <div className="flex items-center justify-between mb-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5">
                    <MapPin className="w-3.5 h-3.5 text-[#059669]" />
                    Envio para {selectedLocation.city} ({selectedLocation.port})
                  </span>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                  <button
                    onClick={() => setShippingMethod('sea')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      shippingMethod === 'sea'
                        ? 'border-[#059669] bg-emerald-50/70'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Ship className="w-4 h-4 text-[#059669]" /> Marítimo
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{selectedLocation.seaDays}</div>
                    <div className="text-xs font-bold text-[#059669] mt-1">
                      {formatPrice(seaFreightMzn, currency)}
                    </div>
                  </button>

                  <button
                    onClick={() => setShippingMethod('air')}
                    className={`p-3 rounded-xl border text-left transition cursor-pointer ${
                      shippingMethod === 'air'
                        ? 'border-[#059669] bg-emerald-50/70'
                        : 'border-slate-200 hover:border-slate-300'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Plane className="w-4 h-4 text-[#059669]" /> Aéreo Express
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">{selectedLocation.airDays}</div>
                    <div className="text-xs font-bold text-[#059669] mt-1">
                      {formatPrice(airFreightMzn, currency)}
                    </div>
                  </button>

                  <button
                    onClick={() => setShippingMethod('local')}
                    disabled={!product.readyToShipMz}
                    className={`p-3 rounded-xl border text-left transition ${
                      !product.readyToShipMz
                        ? 'opacity-50 cursor-not-allowed border-slate-100 bg-slate-50'
                        : shippingMethod === 'local'
                        ? 'border-[#059669] bg-emerald-50/70 cursor-pointer'
                        : 'border-slate-200 hover:border-slate-300 cursor-pointer'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
                      <Truck className="w-4 h-4 text-emerald-600" /> Stock MZ
                    </div>
                    <div className="text-[11px] text-slate-500 mt-0.5">
                      {product.readyToShipMz ? selectedLocation.localCourierDays : 'Sob encomenda'}
                    </div>
                    <div className="text-xs font-bold text-emerald-600 mt-1">
                      {product.readyToShipMz ? formatPrice(localFreightMzn, currency) : 'Indisponível'}
                    </div>
                  </button>
                </div>
              </div>
            </div>

            {/* Summary & Action Buttons */}
            <div className="pt-4 border-t border-slate-200 space-y-3">
              <div className="flex items-center justify-between text-sm">
                <span className="text-slate-600">
                  Mercadoria ({effectiveQty}x) + Frete estimado:
                </span>
                <span className="text-lg font-extrabold text-[#059669]">
                  {formatPrice(subtotalMzn + estimatedFreightMzn, currency)}
                </span>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-2.5">
                <button
                  onClick={handleAdd}
                  className="sm:col-span-2 py-3 px-5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm flex items-center justify-center gap-2 transition shadow-md cursor-pointer"
                >
                  {addedFeedback ? (
                    <>
                      <CheckCircle2 className="w-4 h-4" /> Adicionado ao Carrinho!
                    </>
                  ) : (
                    <>
                      <ShoppingCart className="w-4 h-4" /> Adicionar ao Carrinho
                    </>
                  )}
                </button>

                <button
                  onClick={() => {
                    onClose();
                    onContactSupplier(product);
                  }}
                  className="py-3 px-4 rounded-full border-2 border-[#059669] text-[#059669] hover:bg-emerald-50 font-bold text-sm flex items-center justify-center gap-1.5 transition cursor-pointer"
                >
                  <MessageSquare className="w-4 h-4" /> Conversar
                </button>
              </div>

              <button
                onClick={() => {
                  onClose();
                  onRequestSample(product);
                }}
                className="w-full py-2 text-xs font-semibold text-slate-600 hover:text-[#059669] underline cursor-pointer"
              >
                Solicitar Amostra ou Cotação Personalizada (RFQ)
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};
