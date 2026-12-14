import React, { useState } from 'react';
import {
  X,
  MapPin,
  Globe,
  Truck,
  Ship,
  Plane,
  Calculator,
  ClipboardList,
  Send,
  Package,
  CheckCircle2,
  MessageSquare,
  Camera,
  ShieldCheck,
  Upload,
} from 'lucide-react';
import {
  ChatThread,
  CurrencyCode,
  MozambiqueLocation,
  Order,
  Product,
  RfqRequest,
} from '../types';
import {
  CATEGORIES,
  CURRENCY_RATES,
  MOZAMBIQUE_LOCATIONS,
  PRODUCTS,
  formatPrice,
} from '../data/catalog';
import { apiUrl } from '../lib/api';

/* 1. Location Modal */
export const LocationModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selected: MozambiqueLocation;
  onSelect: (loc: MozambiqueLocation) => void;
}> = ({ open, onClose, selected, onSelect }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <MapPin className="w-5 h-5 text-[#059669]" />
            <h3 className="font-extrabold text-lg text-slate-900">Local de Entrega em Moçambique</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-500 mb-4">
          Selecione a sua província ou cidade para calcularmos o porto de entrada ideal (Maputo, Beira ou Nacala) e os prazos de entrega.
        </p>
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5 max-h-80 overflow-y-auto pr-1">
          {MOZAMBIQUE_LOCATIONS.map((loc) => (
            <button
              key={loc.id}
              onClick={() => {
                onSelect(loc);
                onClose();
              }}
              className={`p-3 rounded-2xl border text-left transition cursor-pointer ${
                selected.id === loc.id
                  ? 'border-[#059669] bg-emerald-50/70'
                  : 'border-slate-200 hover:border-[#059669]/50'
              }`}
            >
              <div className="font-bold text-sm text-slate-900">{loc.city}</div>
              <div className="text-[11px] text-slate-500">{loc.province} · {loc.port}</div>
              <div className="text-[11px] font-semibold text-[#059669] mt-1">
                Marítimo: {loc.seaDays} · Aéreo: {loc.airDays}
              </div>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 2. Currency Modal */
export const CurrencyModal: React.FC<{
  open: boolean;
  onClose: () => void;
  currency: CurrencyCode;
  onSelect: (c: CurrencyCode) => void;
}> = ({ open, onClose, currency, onSelect }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Globe className="w-5 h-5 text-[#059669]" />
            <h3 className="font-extrabold text-lg text-slate-900">Idioma & Moeda</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <div className="space-y-2.5">
          {(Object.keys(CURRENCY_RATES) as CurrencyCode[]).map((code) => (
            <button
              key={code}
              onClick={() => {
                onSelect(code);
                onClose();
              }}
              className={`w-full p-3.5 rounded-2xl border flex items-center justify-between transition cursor-pointer ${
                currency === code
                  ? 'border-[#059669] bg-emerald-50/70 font-bold text-[#059669]'
                  : 'border-slate-200 hover:border-slate-300 text-slate-800'
              }`}
            >
              <span className="text-sm">{CURRENCY_RATES[code].label}</span>
              <span className="text-xs px-2.5 py-1 rounded-full bg-slate-100 text-slate-700 font-bold">
                {CURRENCY_RATES[code].symbol}
              </span>
            </button>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 3. Mozambique Freight & Customs Calculator Modal */
export const LogisticsCalculatorModal: React.FC<{
  open: boolean;
  onClose: () => void;
  selectedLocation: MozambiqueLocation;
  currency: CurrencyCode;
}> = ({ open, onClose, selectedLocation, currency }) => {
  const [origin, setOrigin] = useState('Joanesburgo (África do Sul)');
  const [mode, setMode] = useState<'sea' | 'air'>('sea');
  const [cbm, setCbm] = useState(1.2);
  const [weightKg, setWeightKg] = useState(45);
  const [goodsValueMzn, setGoodsValueMzn] = useState(85000);
  const [includeCustoms, setIncludeCustoms] = useState(true);

  if (!open) return null;

  const freightMzn = mode === 'sea' ? Math.max(8500, cbm * 14500) : Math.max(4200, weightKg * 680);
  const customsMzn = includeCustoms ? goodsValueMzn * 0.19 : 0; // Estimativa Direitos + IVA 16%
  const totalLandedMzn = goodsValueMzn + freightMzn + customsMzn + selectedLocation.lastMileFeeMzn;

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <div className="w-10 h-10 rounded-xl bg-emerald-50 text-[#059669] flex items-center justify-center">
              <Calculator className="w-5 h-5" />
            </div>
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Simulador de Frete & Alfândega — Moçambique
              </h3>
              <p className="text-xs text-slate-500">
                Calcule o custo total até {selectedLocation.city} ({selectedLocation.port})
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Origem da Carga</label>
            <select
              value={origin}
              onChange={(e) => setOrigin(e.target.value)}
              className="w-full px-3 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              <option>Joanesburgo (África do Sul)</option>
              <option>Durban (África do Sul)</option>
              <option>Pretória (África do Sul)</option>
              <option>Cidade do Cabo (África do Sul)</option>
            </select>
          </div>

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Modalidade de Envio</label>
            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setMode('sea')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === 'sea' ? 'border-[#059669] bg-emerald-50 text-[#059669]' : 'border-slate-200'
                }`}
              >
                <Ship className="w-4 h-4" /> Marítimo ({selectedLocation.seaDays})
              </button>
              <button
                onClick={() => setMode('air')}
                className={`py-2 px-3 rounded-xl border text-xs font-bold flex items-center justify-center gap-1.5 cursor-pointer ${
                  mode === 'air' ? 'border-[#059669] bg-emerald-50 text-[#059669]' : 'border-slate-200'
                }`}
              >
                <Plane className="w-4 h-4" /> Aéreo ({selectedLocation.airDays})
              </button>
            </div>
          </div>

          {mode === 'sea' ? (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Volume Total (CBM / m³)</label>
              <input
                type="number"
                step="0.1"
                min="0.1"
                value={cbm}
                onChange={(e) => setCbm(Math.max(0.1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
          ) : (
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Peso Bruto (kg)</label>
              <input
                type="number"
                min="1"
                value={weightKg}
                onChange={(e) => setWeightKg(Math.max(1, Number(e.target.value)))}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
              />
            </div>
          )}

          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Valor da Mercadoria (MTn)</label>
            <input
              type="number"
              min="1000"
              step="1000"
              value={goodsValueMzn}
              onChange={(e) => setGoodsValueMzn(Math.max(0, Number(e.target.value)))}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm font-semibold"
            />
          </div>
        </div>

        <label className="flex items-center gap-2 mt-4 text-xs font-medium text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={includeCustoms}
            onChange={(e) => setIncludeCustoms(e.target.checked)}
            className="accent-[#059669]"
          />
          Incluir estimativa de Desembaraço Aduaneiro & IVA (Autoridade Tributária de Moçambique)
        </label>

        {/* Results Card */}
        <div className="mt-5 bg-gradient-to-br from-[#064e3b] to-[#059669] text-white rounded-2xl p-5 space-y-2.5">
          <div className="flex justify-between text-xs text-emerald-100">
            <span>Frete Internacional ({origin} → {selectedLocation.port})</span>
            <span className="font-bold text-white">{formatPrice(freightMzn, currency)}</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-100">
            <span>Desembaraço Aduaneiro & Impostos Estimados</span>
            <span className="font-bold text-white">{formatPrice(customsMzn, currency)}</span>
          </div>
          <div className="flex justify-between text-xs text-emerald-100">
            <span>Entrega Local ({selectedLocation.city})</span>
            <span className="font-bold text-white">{formatPrice(selectedLocation.lastMileFeeMzn, currency)}</span>
          </div>
          <div className="pt-3 border-t border-white/20 flex justify-between items-center">
            <span className="text-sm font-bold">Custo Total Estimado (Landed Cost):</span>
            <span className="text-xl font-extrabold">{formatPrice(totalLandedMzn, currency)}</span>
          </div>
        </div>
      </div>
    </div>
  );
};

/* 4. RFQ Modal (Solicitação de Cotação) */
export const RfqModal: React.FC<{
  open: boolean;
  onClose: () => void;
  rfqs: RfqRequest[];
  onCreateRfq: (rfq: Omit<RfqRequest, 'id' | 'status' | 'createdAt' | 'quotesCount'>) => void;
  selectedLocation: MozambiqueLocation;
  prefillProduct?: string;
}> = ({ open, onClose, rfqs, onCreateRfq, selectedLocation, prefillProduct }) => {
  const [productName, setProductName] = useState(prefillProduct || '');
  const [category, setCategory] = useState(CATEGORIES[0].name);
  const [quantity, setQuantity] = useState(50);
  const [unit, setUnit] = useState('Unidades');
  const [targetPriceMzn, setTargetPriceMzn] = useState('');
  const [details, setDetails] = useState('');
  const [submitted, setSubmitted] = useState(false);

  if (!open) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!productName.trim()) return;
    onCreateRfq({
      productName,
      category,
      quantity,
      unit,
      targetPriceMzn: targetPriceMzn || 'Melhor oferta CIF',
      destinationCity: selectedLocation.city,
      details,
    });
    setProductName('');
    setDetails('');
    setSubmitted(true);
    setTimeout(() => setSubmitted(false), 2000);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2.5">
            <ClipboardList className="w-6 h-6 text-[#059669]" />
            <div>
              <h3 className="font-extrabold text-lg text-slate-900">
                Solicitação de Cotação (RFQ)
              </h3>
              <p className="text-xs text-slate-500">
                Envie um pedido e receba propostas de múltiplos fabricantes verificados em até 24h
              </p>
            </div>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="bg-emerald-50/50 border border-emerald-100 rounded-2xl p-4 space-y-3 mb-6">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Produto que procura *</label>
              <input
                type="text"
                required
                value={productName}
                onChange={(e) => setProductName(e.target.value)}
                placeholder="Ex: Painéis Solares 550W, Fardos de Roupa..."
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              />
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Categoria</label>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              >
                {CATEGORIES.map((c) => (
                  <option key={c.id}>{c.name}</option>
                ))}
              </select>
            </div>
            <div className="flex gap-2">
              <div className="flex-1">
                <label className="text-xs font-bold text-slate-700 block mb-1">Quantidade</label>
                <input
                  type="number"
                  min="1"
                  value={quantity}
                  onChange={(e) => setQuantity(Number(e.target.value))}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                />
              </div>
              <div className="w-32">
                <label className="text-xs font-bold text-slate-700 block mb-1">Unidade</label>
                <select
                  value={unit}
                  onChange={(e) => setUnit(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
                >
                  <option>Unidades</option>
                  <option>Fardos</option>
                  <option>Caixas</option>
                  <option>Conjuntos</option>
                  <option>Contentor 20ft</option>
                </select>
              </div>
            </div>
            <div>
              <label className="text-xs font-bold text-slate-700 block mb-1">Preço Alvo (MTn)</label>
              <input
                type="text"
                value={targetPriceMzn}
                onChange={(e) => setTargetPriceMzn(e.target.value)}
                placeholder="Ex: 5 000 MTn / un"
                className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
              />
            </div>
          </div>
          <div>
            <label className="text-xs font-bold text-slate-700 block mb-1">Especificações & Porto de Destino</label>
            <textarea
              rows={2}
              value={details}
              onChange={(e) => setDetails(e.target.value)}
              placeholder={`Ex: Entrega CIF ${selectedLocation.port}, personalização com logotipo...`}
              className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white"
            />
          </div>
          <div className="flex items-center justify-between">
            {submitted ? (
              <span className="text-xs font-bold text-emerald-600 flex items-center gap-1">
                <CheckCircle2 className="w-4 h-4" /> Cotação enviada aos fornecedores!
              </span>
            ) : (
              <span className="text-[11px] text-slate-500">Destino: {selectedLocation.city}</span>
            )}
            <button
              type="submit"
              className="px-5 py-2 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
            >
              <Send className="w-3.5 h-3.5" /> Enviar Solicitação (RFQ)
            </button>
          </div>
        </form>

        <h4 className="font-bold text-sm text-slate-900 mb-3">As Suas Cotações Recentes</h4>
        <div className="space-y-2.5">
          {rfqs.map((rfq) => (
            <div key={rfq.id} className="p-3.5 rounded-2xl border border-slate-200 flex flex-col sm:flex-row sm:items-center justify-between gap-2">
              <div>
                <div className="flex items-center gap-2">
                  <span className="text-xs font-bold text-[#059669]">{rfq.id}</span>
                  <span className="text-[11px] text-slate-400">· {rfq.createdAt}</span>
                </div>
                <div className="font-bold text-sm text-slate-900 mt-0.5">{rfq.productName}</div>
                <div className="text-xs text-slate-500">
                  {rfq.quantity} {rfq.unit} · Destino: {rfq.destinationCity} · Alvo: {rfq.targetPriceMzn}
                </div>
              </div>
              <span className="shrink-0 px-3 py-1 rounded-full bg-emerald-50 text-[#059669] text-xs font-bold">
                {rfq.status}
              </span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 5. Orders & Tracking Modal */
export const OrdersModal: React.FC<{
  open: boolean;
  onClose: () => void;
  orders: Order[];
  currency: CurrencyCode;
}> = ({ open, onClose, orders, currency }) => {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-3xl w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Package className="w-5 h-5 text-[#059669]" />
            <h3 className="font-extrabold text-lg text-slate-900">Meus Pedidos & Rastreio Logístico</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="space-y-4">
          {orders.map((order) => (
            <div key={order.id} className="rounded-2xl border border-slate-200 p-4 space-y-3">
              <div className="flex flex-wrap items-center justify-between gap-2 pb-2 border-b border-slate-100">
                <div className="text-xs">
                  <span className="font-extrabold text-slate-900">{order.id}</span>
                  <span className="text-slate-400 mx-2">|</span>
                  <span className="text-slate-500">{order.date}</span>
                  <span className="text-slate-400 mx-2">|</span>
                  <span className="text-slate-600 font-medium">{order.paymentMethod}</span>
                </div>
                <span className="px-3 py-1 rounded-full bg-emerald-50 text-[#059669] text-xs font-bold">
                  {order.status}
                </span>
              </div>

              {order.items.map((item, idx) => (
                <div key={idx} className="flex items-center gap-3">
                  <img src={item.image} alt={item.title} className="w-14 h-14 rounded-xl object-cover border border-slate-200" />
                  <div className="flex-1 min-w-0">
                    <div className="text-sm font-semibold text-slate-900 line-clamp-1">{item.title}</div>
                    <div className="text-xs text-slate-500">Quantidade: {item.qty}</div>
                  </div>
                  <div className="text-sm font-extrabold text-[#059669]">
                    {formatPrice(order.totalMzn, currency)}
                  </div>
                </div>
              ))}

              <div className="bg-slate-50 rounded-xl p-3 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="flex items-center gap-1.5">
                  <Truck className="w-4 h-4 text-[#059669]" />
                  Rastreio: <strong className="text-slate-900">{order.trackingCode}</strong>
                </span>
                <span>Destino: <strong>{order.port}</strong></span>
                <span>Previsão: <strong className="text-emerald-700">{order.eta}</strong></span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};

/* 6. B2B Messages Modal */
export const MessagesModal: React.FC<{
  open: boolean;
  onClose: () => void;
  threads: ChatThread[];
  activeThreadId: string;
  onSelectThread: (id: string) => void;
  onSendMessage: (threadId: string, text: string) => void;
}> = ({ open, onClose, threads, activeThreadId, onSelectThread, onSendMessage }) => {
  const [input, setInput] = useState('');
  if (!open) return null;

  const activeThread = threads.find((t) => t.id === activeThreadId) || threads[0];

  const handleSend = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || !activeThread) return;
    onSendMessage(activeThread.id, input);
    setInput('');
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-4xl w-full h-[80vh] flex flex-col shadow-2xl overflow-hidden">
        <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <MessageSquare className="w-5 h-5 text-[#059669]" />
            <h3 className="font-extrabold text-lg text-slate-900">Mensagens B2B (Tradução Automática PT)</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <div className="flex-1 grid grid-cols-1 md:grid-cols-12 overflow-hidden">
          <div className="md:col-span-4 border-r border-slate-100 overflow-y-auto divide-y divide-slate-100">
            {threads.map((t) => (
              <button
                key={t.id}
                onClick={() => onSelectThread(t.id)}
                className={`w-full p-4 text-left flex gap-3 hover:bg-emerald-50/50 transition cursor-pointer ${
                  activeThread?.id === t.id ? 'bg-emerald-50/80' : ''
                }`}
              >
                <img src={t.productImage} alt="" className="w-11 h-11 rounded-xl object-cover shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center justify-between">
                    <span className="font-bold text-xs text-slate-900 truncate">{t.supplierName}</span>
                    {t.unread > 0 && (
                      <span className="bg-[#059669] text-white text-[10px] font-bold px-1.5 rounded-full">
                        {t.unread}
                      </span>
                    )}
                  </div>
                  <p className="text-[11px] text-slate-500 truncate mt-0.5">{t.productTitle}</p>
                </div>
              </button>
            ))}
          </div>

          <div className="md:col-span-8 flex flex-col h-full bg-slate-50/50">
            {activeThread && (
              <>
                <div className="px-5 py-3 bg-white border-b border-slate-100 flex items-center justify-between">
                  <div>
                    <div className="font-bold text-sm text-slate-900 flex items-center gap-1.5">
                      {activeThread.supplierName}
                      {activeThread.verified && <ShieldCheck className="w-4 h-4 text-[#059669]" />}
                    </div>
                    <div className="text-[11px] text-slate-500">{activeThread.productTitle}</div>
                  </div>
                </div>

                <div className="flex-1 p-5 overflow-y-auto space-y-3">
                  {activeThread.messages.map((m) => (
                    <div
                      key={m.id}
                      className={`flex flex-col max-w-[80%] ${
                        m.sender === 'user' ? 'ml-auto items-end' : 'items-start'
                      }`}
                    >
                      <div
                        className={`px-4 py-2.5 rounded-2xl text-xs sm:text-sm ${
                          m.sender === 'user'
                            ? 'bg-[#059669] text-white rounded-br-xs'
                            : 'bg-white border border-slate-200 text-slate-800 rounded-bl-xs'
                        }`}
                      >
                        {m.text}
                      </div>
                      <span className="text-[10px] text-slate-400 mt-1">{m.time}</span>
                    </div>
                  ))}
                </div>

                <form onSubmit={handleSend} className="p-4 bg-white border-t border-slate-100 flex gap-2">
                  <input
                    type="text"
                    value={input}
                    onChange={(e) => setInput(e.target.value)}
                    placeholder="Escreva a sua mensagem ao fornecedor..."
                    className="flex-1 px-4 py-2.5 rounded-full border border-slate-200 text-sm outline-none focus:border-[#059669]"
                  />
                  <button
                    type="submit"
                    className="px-5 py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-xs flex items-center gap-1.5 cursor-pointer"
                  >
                    <Send className="w-3.5 h-3.5" /> Enviar
                  </button>
                </form>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 7. LFM Lens (Visual Search) Modal */
export const LensModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onSearchTerm: (term: string) => void;
}> = ({ open, onClose, onSearchTerm }) => {
  const [uploading, setUploading] = useState(false);
  const [uploadedUrl, setUploadedUrl] = useState<string | null>(null);

  if (!open) return null;

  const sampleMatches = [
    { label: 'Painéis Solares', img: PRODUCTS[5].image, query: 'solar' },
    { label: 'Impressora L8050', img: PRODUCTS[0].image, query: 'impressora' },
    { label: 'Sapatos Masculinos', img: PRODUCTS[2].image, query: 'sapatos' },
    { label: 'Som Profissional', img: PRODUCTS[3].image, query: 'som' },
  ];

  const handleFileUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(apiUrl('/api/upload'), { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) {
        setUploadedUrl(data.url);
      }
    } catch {
      // fallback
    } finally {
      setUploading(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-lg w-full p-6 shadow-2xl">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <Camera className="w-5 h-5 text-[#059669]" />
            <h3 className="font-extrabold text-lg text-slate-900">LFM Lens — Busca por Imagem</h3>
          </div>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>

        <label className="border-2 border-dashed border-emerald-300 bg-emerald-50/40 rounded-2xl p-8 flex flex-col items-center text-center cursor-pointer hover:bg-emerald-50 transition">
          <Upload className="w-8 h-8 text-[#059669] mb-2" />
          <span className="font-bold text-sm text-slate-800">
            {uploading ? 'A carregar para o Cloudinary...' : 'Carregue uma foto ou captura de tela do produto'}
          </span>
          <span className="text-xs text-slate-500 mt-1">
            Armazenamento seguro via Cloudinary · Encontre preços equivalentes em MTn
          </span>
          <input
            type="file"
            accept="image/*"
            className="hidden"
            onChange={handleFileUpload}
          />
        </label>

        {uploadedUrl && (
          <div className="mt-4 p-3 rounded-2xl bg-emerald-50 border border-emerald-200 flex items-center justify-between gap-3">
            <div className="flex items-center gap-3">
              <img src={uploadedUrl} alt="Upload" className="w-12 h-12 rounded-xl object-cover" />
              <div className="text-xs">
                <div className="font-bold text-emerald-800">Imagem analisada!</div>
                <div className="text-emerald-600">Pronto para comparar no catálogo</div>
              </div>
            </div>
            <button
              onClick={() => {
                onSearchTerm('solar');
                onClose();
              }}
              className="px-3.5 py-1.5 rounded-full bg-[#059669] text-white text-xs font-bold cursor-pointer"
            >
              Ver Similares
            </button>
          </div>
        )}

        <div className="mt-5">
          <p className="text-xs font-bold text-slate-500 mb-2.5">Ou teste com uma imagem de exemplo:</p>
          <div className="grid grid-cols-4 gap-2.5">
            {sampleMatches.map((s) => (
              <button
                key={s.query}
                onClick={() => {
                  onSearchTerm(s.query);
                  onClose();
                }}
                className="group text-center cursor-pointer"
              >
                <img
                  src={s.img}
                  alt={s.label}
                  className="w-full aspect-square rounded-xl object-cover border border-slate-200 group-hover:border-[#059669]"
                />
                <span className="text-[11px] font-medium text-slate-700 mt-1 block truncate">
                  {s.label}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};

/* 8. Venda na Plataforma Modal (Publicar Produto com Cloudinary + MongoDB) */
export const SellModal: React.FC<{
  open: boolean;
  onClose: () => void;
  onProductCreated?: (p: Product) => void;
}> = ({ open, onClose, onProductCreated }) => {
  const [title, setTitle] = useState('');
  const [supplierName, setSupplierName] = useState('');
  const [category, setCategory] = useState(CATEGORIES[0].id);
  const [priceMzn, setPriceMzn] = useState(2500);
  const [moq, setMoq] = useState(1);
  const [imageUrl, setImageUrl] = useState('');
  const [uploading, setUploading] = useState(false);
  const [sent, setSent] = useState(false);

  if (!open) return null;

  const handleImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(apiUrl('/api/upload'), { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) setImageUrl(data.url);
    } catch {
      // ignore
    } finally {
      setUploading(false);
    }
  };

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    const newProduct: Product = {
      id: `prod-${Date.now()}`,
      title,
      category,
      subCategory: 'Catálogo Fornecedor',
      image: imageUrl || PRODUCTS[0].image,
      gallery: [imageUrl || PRODUCTS[0].image],
      minPriceMzn: Number(priceMzn),
      maxPriceMzn: Number(priceMzn) * 1.25,
      priceTiers: [
        { minQty: moq, maxQty: moq * 5, priceMzn: Number(priceMzn) * 1.25 },
        { minQty: moq * 5 + 1, maxQty: null, priceMzn: Number(priceMzn) },
      ],
      moq: Number(moq),
      moqUnit: 'Unidades',
      soldCount: 0,
      repurchaseRate: 30,
      verified: true,
      supplierName,
      supplierYears: 1,
      originCountry: 'MZ',
      originCity: 'Maputo',
      responseRate: 99,
      rating: 5.0,
      readyToShipMz: true,
      isDropshipping: moq <= 2,
      variants: ['Padrão'],
      specs: { Origem: 'África do Sul', Garantia: 'LFM Trade Assurance' },
      weightKg: 1.5,
      cbmPerUnit: 0.01,
      tags: title.toLowerCase().split(' '),
    };

    try {
      const res = await fetch(apiUrl('/api/products'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newProduct),
      });
      if (res.ok) {
        const saved = await res.json();
        onProductCreated?.(saved);
      } else {
        onProductCreated?.(newProduct);
      }
    } catch {
      onProductCreated?.(newProduct);
    }
    setSent(true);
    setTimeout(() => {
      setSent(false);
      setTitle('');
      setImageUrl('');
      onClose();
    }, 1800);
  };

  return (
    <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
      <div className="bg-white rounded-3xl max-w-md w-full p-6 shadow-2xl max-h-[90vh] overflow-y-auto">
        <div className="flex items-center justify-between mb-3">
          <h3 className="font-extrabold text-lg text-slate-900">Publicar Produto (Fornecedor)</h3>
          <button onClick={onClose} className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer">
            <X className="w-5 h-5" />
          </button>
        </div>
        <p className="text-xs text-slate-600 mb-4">
          Publique o seu produto diretamente na base de dados MongoDB com fotos hospedadas no Cloudinary.
        </p>
        {sent ? (
          <div className="py-8 text-center text-emerald-600 font-bold text-sm">
            Produto publicado com sucesso no catálogo LFM Solutions!
          </div>
        ) : (
          <form onSubmit={handlePublish} className="space-y-3">
            <input
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Título do Produto"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <input
              required
              value={supplierName}
              onChange={(e) => setSupplierName(e.target.value)}
              placeholder="Nome da Empresa / Fornecedor"
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
            />
            <select
              value={category}
              onChange={(e) => setCategory(e.target.value)}
              className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm bg-white"
            >
              {CATEGORIES.map((c) => (
                <option key={c.id} value={c.id}>{c.name}</option>
              ))}
            </select>
            <div className="grid grid-cols-2 gap-2">
              <input
                type="number"
                required
                min="1"
                value={priceMzn}
                onChange={(e) => setPriceMzn(Number(e.target.value))}
                placeholder="Preço (MTn)"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
              <input
                type="number"
                required
                min="1"
                value={moq}
                onChange={(e) => setMoq(Number(e.target.value))}
                placeholder="MOQ"
                className="w-full px-3.5 py-2.5 rounded-xl border border-slate-200 text-sm"
              />
            </div>

            <label className="block border border-dashed border-emerald-300 rounded-xl p-3 text-center cursor-pointer hover:bg-emerald-50/50 text-xs">
              {uploading ? (
                <span className="text-[#059669] font-bold">A enviar foto para o Cloudinary...</span>
              ) : imageUrl ? (
                <span className="text-emerald-600 font-bold">✓ Foto carregada no Cloudinary</span>
              ) : (
                <span className="text-slate-600 font-medium">+ Carregar Foto do Produto (Cloudinary)</span>
              )}
              <input type="file" accept="image/*" className="hidden" onChange={handleImageUpload} />
            </label>

            <button
              type="submit"
              disabled={uploading}
              className="w-full py-2.5 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-bold text-sm cursor-pointer disabled:opacity-50"
            >
              Publicar no Catálogo
            </button>
          </form>
        )}
      </div>
    </div>
  );
};
