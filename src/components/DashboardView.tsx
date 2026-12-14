import React, { useState } from 'react';
import {
  Package,
  ClipboardList,
  MessageSquare,
  Heart,
  Ship,
  TrendingUp,
  Plus,
  Calculator,
  ArrowLeft,
  ShieldCheck,
  CreditCard,
  MapPin,
  CheckCircle2,
  Clock,
  Store,
  Trash2,
  Pencil,
  Users,
  X,
  Upload,
} from 'lucide-react';
import {
  CurrencyCode,
  MozambiqueLocation,
  Order,
  Product,
  RfqRequest,
} from '../types';
import { CATEGORIES, formatPrice } from '../data/catalog';
import { apiUrl } from '../lib/api';

export interface AdminUser {
  _id: string;
  name: string;
  email: string;
  role: 'admin' | 'buyer';
}

interface DashboardViewProps {
  userName: string;
  userRole: 'admin' | 'buyer';
  isLoggedIn: boolean;
  selectedLocation: MozambiqueLocation;
  currency: CurrencyCode;
  orders: Order[];
  rfqs: RfqRequest[];
  products: Product[];
  users: AdminUser[];
  favoritesCount: number;
  chatsCount: number;
  onBackToCatalog: () => void;
  onOpenRfq: () => void;
  onOpenLogistics: () => void;
  onOpenSell: () => void;
  onOpenMessages: () => void;
  onOpenFavorites: () => void;
  onSelectProduct: (p: Product) => void;
  onUpdateOrder: (orderId: string, patch: Partial<Order>) => void;
  onDeleteOrder: (orderId: string) => void;
  onUpdateProduct: (productId: string, patch: Partial<Product>) => void;
  onDeleteProduct: (productId: string) => void;
  onUpdateRfqStatus: (rfqId: string, status: RfqRequest['status']) => void;
  onDeleteRfq: (rfqId: string) => void;
  onCreateUser: (name: string, email: string, password: string) => void;
  onUpdateUserRole: (userId: string, role: 'admin' | 'buyer') => void;
  onDeleteUser: (userId: string) => void;
}

type DashTab = 'overview' | 'orders' | 'rfqs' | 'catalog' | 'users';

export const DashboardView: React.FC<DashboardViewProps> = ({
  userName,
  userRole,
  isLoggedIn,
  selectedLocation,
  currency,
  orders,
  rfqs,
  products,
  users,
  favoritesCount,
  chatsCount,
  onBackToCatalog,
  onOpenRfq,
  onOpenLogistics,
  onOpenSell,
  onOpenMessages,
  onOpenFavorites,
  onSelectProduct,
  onUpdateOrder,
  onDeleteOrder,
  onUpdateProduct,
  onDeleteProduct,
  onUpdateRfqStatus,
  onDeleteRfq,
  onCreateUser,
  onUpdateUserRole,
  onDeleteUser,
}) => {
  const [tab, setTab] = useState<DashTab>('overview');
  const [orderFilter, setOrderFilter] = useState<string>('ALL');
  const [orderSearch, setOrderSearch] = useState<string>('');
  const paidSalesMzn = orders
    .filter((o) => o.paymentStatus?.startsWith('Pago') || o.status === 'Entregue')
    .reduce((acc, o) => acc + o.totalMzn, 0);
  const filteredOrders = orders.filter((o) => {
    const matchStatus = orderFilter === 'ALL' || o.status === orderFilter;
    const q = orderSearch.toLowerCase();
    const matchQ =
      !q ||
      o.id.toLowerCase().includes(q) ||
      (o.userEmail || '').toLowerCase().includes(q) ||
      o.trackingCode.toLowerCase().includes(q);
    return matchStatus && matchQ;
  });
  const [editingProduct, setEditingProduct] = useState<Product | null>(null);
  const [editTitle, setEditTitle] = useState('');
  const [editCategory, setEditCategory] = useState('eletronicos');
  const [editSubCategory, setEditSubCategory] = useState('');
  const [editImage, setEditImage] = useState('');
  const [editPrice, setEditPrice] = useState(0);
  const [editMaxPrice, setEditMaxPrice] = useState(0);
  const [editMoq, setEditMoq] = useState(1);
  const [editMoqUnit, setEditMoqUnit] = useState('Unidade');
  const [editSupplier, setEditSupplier] = useState('');
  const [editOriginCountry, setEditOriginCountry] = useState<Product['originCountry']>('ZA');
  const [editOriginCity, setEditOriginCity] = useState('');
  const [editWeightKg, setEditWeightKg] = useState(1);
  const [editCbm, setEditCbm] = useState(0.02);
  const [editVariants, setEditVariants] = useState('');
  const [editTags, setEditTags] = useState('');
  const [editVerified, setEditVerified] = useState(true);
  const [editIsSale, setEditIsSale] = useState(false);
  const [editHasCe, setEditHasCe] = useState(false);
  const [editHasEco, setEditHasEco] = useState(false);
  const [editReadyMz, setEditReadyMz] = useState(false);
  const [editUploading, setEditUploading] = useState(false);
  const [editSaveMsg, setEditSaveMsg] = useState('');

  const openEditProduct = (p: Product) => {
    setEditingProduct(p);
    setEditTitle(p.title);
    setEditCategory(p.category || 'eletronicos');
    setEditSubCategory(p.subCategory || '');
    setEditImage(p.image || '');
    setEditPrice(p.minPriceMzn || 0);
    setEditMaxPrice(p.maxPriceMzn || p.minPriceMzn || 0);
    setEditMoq(p.moq || 1);
    setEditMoqUnit(p.moqUnit || 'Unidade');
    setEditSupplier(p.supplierName || 'LFM Solutions');
    setEditOriginCountry(p.originCountry || 'ZA');
    setEditOriginCity(p.originCity || 'Joanesburgo');
    setEditWeightKg(p.weightKg ?? 1);
    setEditCbm(p.cbmPerUnit ?? 0.02);
    setEditVariants((p.variants || []).join(', '));
    setEditTags((p.tags || []).join(', '));
    setEditVerified(Boolean(p.verified));
    setEditIsSale(Boolean(p.isSale));
    setEditHasCe(Boolean(p.hasCeBadge));
    setEditHasEco(Boolean(p.hasEcoBadge));
    setEditReadyMz(Boolean(p.readyToShipMz));
    setEditSaveMsg('');
  };

  const handleEditImageUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setEditUploading(true);
    try {
      const formData = new FormData();
      formData.append('image', file);
      const res = await fetch(apiUrl('/api/upload'), { method: 'POST', body: formData });
      const data = await res.json();
      if (data.url) setEditImage(data.url);
    } catch {
      // keep existing image URL on upload error
    } finally {
      setEditUploading(false);
    }
  };

  const [newUserName, setNewUserName] = useState('');
  const [newUserEmail, setNewUserEmail] = useState('');
  const [newUserPass, setNewUserPass] = useState('');

  const totalSpentMzn = orders.reduce((acc, o) => acc + o.totalMzn, 0);
  const maxOrderMzn = Math.max(1, ...orders.map((o) => o.totalMzn));
  const chartOrders = orders.slice(0, 6).reverse();

  return (
    <section className="max-w-[1440px] mx-auto px-4 lg:px-6 py-6 space-y-6">
      {/* Top Hero Banner */}
      <div className="bg-gradient-to-r from-[#1f1f1f] via-[#c40068] to-[#e6007a] rounded-3xl p-6 sm:p-8 text-white flex flex-col lg:flex-row lg:items-center justify-between gap-5 shadow-lg">
        <div>
          <div className="inline-flex items-center gap-1.5 bg-white/15 px-3 py-1 rounded-full text-xs font-bold text-pink-100 mb-2">
            <ShieldCheck className="w-4 h-4" />
            {userRole === 'admin'
              ? 'Painel Administrativo · LFM Solutions'
              : 'Dashboard LFM Solutions · Importação & Logística'}
          </div>
          <h1 className="text-2xl sm:text-3xl font-extrabold">
            Bem-vindo, {isLoggedIn ? userName : 'Visitante'}
          </h1>
          <p className="text-xs sm:text-sm text-pink-100 mt-1 flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5" /> {selectedLocation.city} ({selectedLocation.port})
            </span>
            <span>·</span>
            <span>Moeda ativa: {currency}</span>
            <span>·</span>
            <span>Conta Importador Verificado MZ</span>
          </p>
        </div>

        <div className="flex flex-wrap gap-2.5">
          {userRole === 'admin' && (
            <button
              onClick={onOpenSell}
              className="px-4 py-2.5 rounded-full bg-white text-[#e6007a] font-bold text-xs flex items-center gap-1.5 hover:bg-pink-50 transition cursor-pointer"
            >
              <Plus className="w-4 h-4" /> Adicionar Produto
            </button>
          )}
          <button
            onClick={onOpenRfq}
            className="px-4 py-2.5 rounded-full bg-white/15 hover:bg-white/25 text-white font-bold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <ClipboardList className="w-4 h-4" /> Nova Cotação (RFQ)
          </button>
          <button
            onClick={onBackToCatalog}
            className="px-4 py-2.5 rounded-full border border-white/30 hover:bg-white/10 text-white font-semibold text-xs flex items-center gap-1.5 transition cursor-pointer"
          >
            <ArrowLeft className="w-4 h-4" /> Voltar à Loja
          </button>
        </div>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Volume Importado</span>
            <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#e6007a] flex items-center justify-center">
              <TrendingUp className="w-4 h-4" />
            </div>
          </div>
          <div className="text-xl sm:text-2xl font-extrabold text-slate-900 mt-2">
            {formatPrice(totalSpentMzn, currency)}
          </div>
          <div className="text-[11px] text-emerald-600 font-semibold mt-1">
            {orders.length} {orders.length === 1 ? 'pedido registado' : 'pedidos registados'} no MongoDB
          </div>
        </div>

        <div
          onClick={() => setTab('orders')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#e6007a] shadow-xs cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Pedidos & Contentores</span>
            <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#e6007a] flex items-center justify-center">
              <Package className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{orders.length}</div>
          <div className="text-[11px] text-[#e6007a] font-semibold mt-1">
            Ver rastreio Maputo / Beira / Nacala →
          </div>
        </div>

        <div
          onClick={() => setTab('rfqs')}
          className="bg-white rounded-2xl p-5 border border-slate-200 hover:border-[#e6007a] shadow-xs cursor-pointer transition"
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Cotações (RFQ)</span>
            <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#e6007a] flex items-center justify-center">
              <ClipboardList className="w-4 h-4" />
            </div>
          </div>
          <div className="text-2xl font-extrabold text-slate-900 mt-2">{rfqs.length}</div>
          <div className="text-[11px] text-slate-500 mt-1">
            Propostas de fábricas verificadas
          </div>
        </div>

        <div className="bg-white rounded-2xl p-5 border border-slate-200 shadow-xs flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-bold text-slate-500">Mensagens & Favoritos</span>
            <div className="w-8 h-8 rounded-xl bg-pink-50 text-[#e6007a] flex items-center justify-center">
              <MessageSquare className="w-4 h-4" />
            </div>
          </div>
          <div className="flex items-center gap-4 mt-2">
            <button onClick={onOpenMessages} className="text-left hover:text-[#e6007a] cursor-pointer">
              <span className="text-xl font-extrabold text-slate-900 block">{chatsCount}</span>
              <span className="text-[11px] text-slate-500">Conversas</span>
            </button>
            <div className="h-8 w-px bg-slate-200" />
            <button onClick={onOpenFavorites} className="text-left hover:text-rose-600 cursor-pointer">
              <span className="text-xl font-extrabold text-slate-900 flex items-center gap-1">
                {favoritesCount} <Heart className="w-4 h-4 text-rose-500 fill-current" />
              </span>
              <span className="text-[11px] text-slate-500">Favoritos</span>
            </button>
          </div>
        </div>
      </div>

      {/* Navigation Tabs */}
      <div className="bg-white rounded-2xl border border-slate-200 p-1.5 flex flex-wrap gap-1 w-fit">
        {[
          { id: 'overview', label: 'Visão Geral' },
          { id: 'orders', label: `Pedidos (${orders.length})` },
          { id: 'rfqs', label: `Cotações RFQ (${rfqs.length})` },
          { id: 'catalog', label: `Catálogo MongoDB (${products.length})` },
          ...(userRole === 'admin' ? [{ id: 'users', label: `Utilizadores (${users.length})` }] : []),
        ].map((t) => (
          <button
            key={t.id}
            onClick={() => setTab(t.id as DashTab)}
            className={`px-4 py-2 rounded-xl text-xs font-bold transition cursor-pointer ${
              tab === t.id
                ? 'bg-[#e6007a] text-white shadow-xs'
                : 'text-slate-600 hover:bg-slate-100'
            }`}
          >
            {t.label}
          </button>
        ))}
      </div>

      {/* Tab Content */}
      {tab === 'overview' && (
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-5">
          {/* Import Chart & Quick Tools */}
          <div className="lg:col-span-5 bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
            <div>
              <h3 className="font-extrabold text-sm text-slate-900">
                Volume de Pedidos Reais (MongoDB)
              </h3>
              <p className="text-xs text-slate-500">
                Consolidação África do Sul → Moçambique
              </p>
            </div>

            {chartOrders.length === 0 ? (
              <div className="h-44 flex items-center justify-center text-xs text-slate-400 border-b border-slate-100">
                Ainda não existem pedidos registados na base de dados.
              </div>
            ) : (
              <div className="h-44 flex items-end justify-between gap-3 pt-4 px-2 border-b border-slate-100">
                {chartOrders.map((o) => (
                  <div key={o.id} className="flex-1 flex flex-col items-center gap-2">
                    <div
                      style={{ height: `${Math.max(15, Math.round((o.totalMzn / maxOrderMzn) * 100))}%` }}
                      className="w-full max-w-[36px] rounded-t-xl bg-gradient-to-t from-[#e6007a] to-[#60a5fa] transition-all"
                      title={formatPrice(o.totalMzn, currency)}
                    />
                    <span className="text-[10px] font-semibold text-slate-500 pb-2 truncate max-w-[56px]">
                      {o.id.slice(-5)}
                    </span>
                  </div>
                ))}
              </div>
            )}

            <div className="grid grid-cols-2 gap-2.5">
              <button
                onClick={onOpenLogistics}
                className="p-3 rounded-xl bg-pink-50/70 hover:bg-pink-100/70 text-left transition cursor-pointer"
              >
                <Calculator className="w-4 h-4 text-[#e6007a] mb-1" />
                <div className="text-xs font-bold text-slate-900">Simulador Frete</div>
                <div className="text-[11px] text-slate-500">CBM + Alfândega MZ</div>
              </button>
              {userRole === 'admin' && (
                <button
                  onClick={onOpenSell}
                  className="p-3 rounded-xl bg-pink-50/70 hover:bg-pink-100/70 text-left transition cursor-pointer"
                >
                  <Store className="w-4 h-4 text-[#e6007a] mb-1" />
                  <div className="text-xs font-bold text-slate-900">Adicionar Produto</div>
                  <div className="text-[11px] text-slate-500">Catálogo LFM Solutions</div>
                </button>
              )}
            </div>
          </div>

          {/* Active Shipments & Payments */}
          <div className="lg:col-span-7 bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
            <div className="flex items-center justify-between">
              <h3 className="font-extrabold text-sm text-slate-900 flex items-center gap-2">
                <Ship className="w-4 h-4 text-[#e6007a]" /> Rastreio Logístico em Tempo Real
              </h3>
              <button
                onClick={() => setTab('orders')}
                className="text-xs font-semibold text-[#e6007a] hover:underline cursor-pointer"
              >
                Ver todos
              </button>
            </div>

            <div className="space-y-3">
              {orders.slice(0, 3).map((ord) => (
                <div
                  key={ord.id}
                  className="p-3.5 rounded-2xl border border-slate-200/80 bg-slate-50/50 flex flex-col sm:flex-row sm:items-center justify-between gap-3"
                >
                  <div className="flex items-center gap-3">
                    <img
                      src={ord.items[0]?.image}
                      alt=""
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200"
                    />
                    <div>
                      <div className="text-xs font-extrabold text-slate-900">
                        {ord.id} · <span className="text-[#e6007a]">{ord.trackingCode}</span>
                      </div>
                      <div className="text-xs text-slate-600 line-clamp-1">
                        {ord.items[0]?.title}
                      </div>
                      <div className="text-[11px] text-slate-500 flex items-center gap-2 mt-0.5">
                        <span className="flex items-center gap-1">
                          <Clock className="w-3 h-3" /> {ord.port} · ETA {ord.eta}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className="text-right shrink-0">
                    <span className="inline-block px-2.5 py-1 rounded-full bg-pink-50 text-[#e6007a] text-[11px] font-bold">
                      {ord.status}
                    </span>
                    <div className="text-xs font-extrabold text-slate-900 mt-1">
                      {formatPrice(ord.totalMzn, currency)}
                    </div>
                  </div>
                </div>
              ))}
            </div>

            <div className="pt-2 border-t border-slate-100 flex flex-wrap items-center justify-between gap-2 text-xs text-slate-500">
              <span className="flex items-center gap-1.5">
                <CreditCard className="w-4 h-4 text-[#e6007a]" />
                Métodos ativos: M-Pesa, e-Mola, Millennium BIM, BCI
              </span>
              <span className="flex items-center gap-1 text-emerald-600 font-semibold">
                <CheckCircle2 className="w-3.5 h-3.5" /> Base de dados MongoDB conectada
              </span>
            </div>
          </div>
        </div>
      )}

      {tab === 'orders' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex flex-wrap items-center justify-between gap-3">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Controlo de Vendas, Pedidos & Contentores
              </h3>
              <p className="text-xs text-slate-500">
                Vendas confirmadas: <strong className="text-emerald-600">{formatPrice(paidSalesMzn, currency)}</strong> · Total geral: <strong>{formatPrice(totalSpentMzn, currency)}</strong>
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <input
                value={orderSearch}
                onChange={(e) => setOrderSearch(e.target.value)}
                placeholder="Pesquisar pedido, email ou rastreio..."
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs outline-none focus:border-[#e6007a]"
              />
              <select
                value={orderFilter}
                onChange={(e) => setOrderFilter(e.target.value)}
                className="px-3 py-1.5 rounded-xl border border-slate-200 text-xs font-semibold bg-white"
              >
                <option value="ALL">Todos os Estados</option>
                <option value="Aguardando Pagamento">Aguardando Pagamento</option>
                <option value="Em Trânsito Marítimo">Em Trânsito Marítimo</option>
                <option value="Desembaraço Aduaneiro (Maputo)">Desembaraço Aduaneiro</option>
                <option value="Pronto para Levantamento">Pronto para Levantamento</option>
                <option value="Entregue">Entregue</option>
              </select>
            </div>
          </div>

          <div className="overflow-x-auto">
          <table className="w-full text-left text-xs">
            <thead className="text-slate-500 border-b border-slate-200">
              <tr>
                <th className="pb-3 font-bold">Pedido / Cliente</th>
                <th className="pb-3 font-bold">Mercadoria</th>
                <th className="pb-3 font-bold">Porto / Rastreio</th>
                <th className="pb-3 font-bold">Pagamento</th>
                <th className="pb-3 font-bold">Estado Logístico</th>
                <th className="pb-3 font-bold text-right">Total</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {filteredOrders.map((ord) => (
                <tr key={ord.id} className="hover:bg-slate-50">
                  <td className="py-3">
                    <div className="font-bold text-slate-900">{ord.id}</div>
                    {ord.userEmail && (
                      <div className="text-[11px] text-slate-500">{ord.userEmail}</div>
                    )}
                  </td>
                  <td className="py-3 max-w-xs truncate">{ord.items[0]?.title}</td>
                  <td className="py-3">
                    <div className="font-semibold">{ord.port}</div>
                    <div className="text-[11px] text-slate-500">{ord.trackingCode}</div>
                  </td>
                  <td className="py-3">
                    <div className="text-slate-700 font-medium">{ord.paymentMethod}</div>
                    {userRole === 'admin' ? (
                      <select
                        value={ord.paymentStatus || 'Aguardando Confirmação'}
                        onChange={(e) =>
                          onUpdateOrder(ord.id, {
                            paymentStatus: e.target.value as Order['paymentStatus'],
                          })
                        }
                        className="mt-1 px-2 py-0.5 rounded-lg border border-pink-200 bg-pink-50 text-emerald-700 font-bold text-[10px] outline-none"
                      >
                        <option value="Pago (Stripe)">Pago (Stripe)</option>
                        <option value="Pago (M-Pesa/e-Mola)">Pago (M-Pesa/e-Mola)</option>
                        <option value="Aguardando Confirmação">Aguardando Confirmação</option>
                        <option value="Reembolsado">Reembolsado</option>
                      </select>
                    ) : (
                      <span className="inline-block mt-0.5 text-[10px] font-bold text-emerald-700">
                        {ord.paymentStatus || 'Aguardando Confirmação'}
                      </span>
                    )}
                  </td>
                  <td className="py-3">
                    {userRole === 'admin' ? (
                      <select
                        value={ord.status}
                        onChange={(e) =>
                          onUpdateOrder(ord.id, { status: e.target.value as Order['status'] })
                        }
                        className="px-2.5 py-1 rounded-xl border border-pink-200 bg-pink-50 text-[#e6007a] font-bold text-[11px] outline-none"
                      >
                        <option value="Aguardando Pagamento">Aguardando Pagamento</option>
                        <option value="Em Trânsito Marítimo">Em Trânsito Marítimo</option>
                        <option value="Desembaraço Aduaneiro (Maputo)">Desembaraço Aduaneiro (Maputo)</option>
                        <option value="Pronto para Levantamento">Pronto para Levantamento</option>
                        <option value="Entregue">Entregue</option>
                      </select>
                    ) : (
                      <span className="px-2.5 py-1 rounded-full bg-pink-50 text-[#e6007a] font-bold text-[11px]">
                        {ord.status}
                      </span>
                    )}
                  </td>
                  <td className="py-3 text-right font-extrabold text-[#e6007a]">
                    <div className="flex items-center justify-end gap-2">
                      <span>{formatPrice(ord.totalMzn, currency)}</span>
                      {userRole === 'admin' && (
                        <button
                          onClick={() => onDeleteOrder(ord.id)}
                          title="Apagar pedido"
                          className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
          </div>
        </div>
      )}

      {tab === 'rfqs' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <h3 className="font-extrabold text-base text-slate-900">
              Solicitações de Cotação (RFQ)
            </h3>
            <button
              onClick={onOpenRfq}
              className="px-4 py-2 rounded-full bg-[#e6007a] text-white font-bold text-xs cursor-pointer"
            >
              + Nova Cotação
            </button>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {rfqs.map((r) => (
              <div key={r.id} className="p-4 rounded-2xl border border-slate-200 space-y-1.5">
                <div className="flex items-center justify-between gap-2">
                  <span className="text-xs font-extrabold text-[#e6007a]">{r.id}</span>
                  <div className="flex items-center gap-1.5">
                    {userRole === 'admin' ? (
                      <select
                        value={r.status}
                        onChange={(e) =>
                          onUpdateRfqStatus(r.id, e.target.value as RfqRequest['status'])
                        }
                        className="px-2 py-0.5 rounded-xl border border-pink-200 bg-pink-50 text-[#e6007a] text-[11px] font-bold outline-none"
                      >
                        <option value="Aguardando Cotações">Aguardando Cotações</option>
                        <option value="3 Cotações Recebidas">3 Cotações Recebidas</option>
                        <option value="Em Negociação">Em Negociação</option>
                      </select>
                    ) : (
                      <span className="px-2.5 py-0.5 rounded-full bg-pink-50 text-[#e6007a] text-[11px] font-bold">
                        {r.status}
                      </span>
                    )}
                    {userRole === 'admin' && (
                      <button
                        onClick={() => onDeleteRfq(r.id)}
                        title="Apagar cotação"
                        className="p-1 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                      </button>
                    )}
                  </div>
                </div>
                <div className="font-bold text-sm text-slate-900">{r.productName}</div>
                <div className="text-xs text-slate-500">
                  {r.quantity} {r.unit} · Destino: {r.destinationCity} · Alvo: {r.targetPriceMzn}
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'catalog' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-4">
          <div className="flex items-center justify-between">
            <div>
              <h3 className="font-extrabold text-base text-slate-900">
                Catálogo Sincronizado (MongoDB + Cloudinary)
              </h3>
              <p className="text-xs text-slate-500">
                Clique em qualquer produto para editar/visualizar ou publique um novo item.
              </p>
            </div>
            {userRole === 'admin' && (
              <button
                onClick={onOpenSell}
                className="px-4 py-2 rounded-full bg-[#e6007a] text-white font-bold text-xs cursor-pointer"
              >
                + Adicionar Produto
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
            {products.map((p) => (
              <div
                key={p.id}
                onClick={() => onSelectProduct(p)}
                className="p-3 rounded-2xl border border-slate-200 hover:border-[#e6007a] flex items-center gap-3 cursor-pointer transition"
              >
                <img
                  src={p.image}
                  alt={p.title}
                  className="w-14 h-14 rounded-xl object-cover shrink-0 border border-slate-100"
                />
                <div className="min-w-0 flex-1">
                  <div className="text-xs font-bold text-slate-900 line-clamp-1">{p.title}</div>
                  <div className="text-[11px] text-slate-500">
                    {p.supplierName} · MOQ {p.moq}
                  </div>
                  <div className="text-xs font-extrabold text-[#e6007a] mt-0.5">
                    {formatPrice(p.minPriceMzn, currency)}
                  </div>
                </div>
                {userRole === 'admin' && (
                  <div className="flex items-center gap-1">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        openEditProduct(p);
                      }}
                      title="Editar produto"
                      className="p-2 rounded-xl text-slate-400 hover:text-[#e6007a] hover:bg-pink-50 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" />
                    </button>
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        if (window.confirm(`Remover "${p.title}" do catálogo?`)) {
                          onDeleteProduct(p.id);
                        }
                      }}
                      title="Remover produto"
                      className="p-2 rounded-xl text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      )}

      {tab === 'users' && userRole === 'admin' && (
        <div className="bg-white rounded-2xl border border-slate-200 p-5 space-y-5">
          <div className="flex items-center gap-2">
            <Users className="w-5 h-5 text-[#e6007a]" />
            <h3 className="font-extrabold text-base text-slate-900">
              Gestão de Utilizadores (MongoDB)
            </h3>
          </div>

          <form
            onSubmit={(e) => {
              e.preventDefault();
              if (!newUserEmail || !newUserPass) return;
              onCreateUser(newUserName || 'Importador MZ', newUserEmail, newUserPass);
              setNewUserName('');
              setNewUserEmail('');
              setNewUserPass('');
            }}
            className="grid grid-cols-1 sm:grid-cols-4 gap-2.5 bg-pink-50/50 p-4 rounded-2xl border border-pink-100"
          >
            <input
              required
              value={newUserName}
              onChange={(e) => setNewUserName(e.target.value)}
              placeholder="Nome"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            />
            <input
              type="email"
              required
              value={newUserEmail}
              onChange={(e) => setNewUserEmail(e.target.value)}
              placeholder="Email"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            />
            <input
              type="password"
              required
              value={newUserPass}
              onChange={(e) => setNewUserPass(e.target.value)}
              placeholder="Senha"
              className="px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white"
            />
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#e6007a] text-white font-bold text-xs hover:bg-[#c40068] cursor-pointer"
            >
              + Criar Utilizador
            </button>
          </form>

          <div className="divide-y divide-slate-100">
            {users.map((u) => (
              <div key={u._id} className="py-3 flex flex-wrap items-center justify-between gap-3 text-xs">
                <div>
                  <div className="font-bold text-slate-900">{u.name}</div>
                  <div className="text-slate-500">{u.email}</div>
                </div>
                <div className="flex items-center gap-2">
                  <select
                    value={u.role}
                    onChange={(e) => onUpdateUserRole(u._id, e.target.value as 'admin' | 'buyer')}
                    className="px-2.5 py-1 rounded-xl border border-slate-200 bg-white font-bold text-xs"
                  >
                    <option value="buyer">Comprador</option>
                    <option value="admin">Administrador</option>
                  </select>
                  <button
                    onClick={() => onDeleteUser(u._id)}
                    className="p-1.5 rounded-lg text-slate-400 hover:text-rose-600 hover:bg-rose-50 cursor-pointer"
                    title="Apagar utilizador"
                  >
                    <Trash2 className="w-4 h-4" />
                  </button>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Modal Editar Produto Completo */}
      {editingProduct && (
        <div className="fixed inset-0 z-50 bg-slate-900/50 backdrop-blur-xs flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl max-w-2xl w-full p-6 shadow-2xl space-y-4 max-h-[90vh] overflow-y-auto">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="font-extrabold text-base text-slate-900">Editar Produto (Completo)</h3>
                <p className="text-[11px] text-slate-500">ID: {editingProduct.id}</p>
              </div>
              <button
                onClick={() => setEditingProduct(null)}
                className="p-1.5 rounded-full hover:bg-slate-100 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>

            <div className="space-y-3 text-xs">
              <div>
                <label className="font-bold text-slate-700 block mb-1">Título do Produto</label>
                <input
                  value={editTitle}
                  onChange={(e) => setEditTitle(e.target.value)}
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                />
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Categoria</label>
                  <select
                    value={editCategory}
                    onChange={(e) => setEditCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-[#e6007a]"
                  >
                    {CATEGORIES.map((c) => (
                      <option key={c.id} value={c.id}>
                        {c.name}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Subcategoria</label>
                  <input
                    value={editSubCategory}
                    onChange={(e) => setEditSubCategory(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
              </div>

              <div className="p-3 rounded-2xl bg-slate-50 border border-slate-200 space-y-2">
                <label className="font-bold text-slate-700 block">Imagem Principal</label>
                <div className="flex flex-col sm:flex-row gap-3 items-start sm:items-center">
                  {editImage && (
                    <img
                      src={editImage}
                      alt="Preview"
                      className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-white shrink-0"
                    />
                  )}
                  <div className="flex-1 w-full space-y-2">
                    <input
                      value={editImage}
                      onChange={(e) => setEditImage(e.target.value)}
                      placeholder="URL da imagem (https://...)"
                      className="w-full px-3 py-2 rounded-xl border border-slate-200 text-xs bg-white outline-none focus:border-[#e6007a]"
                    />
                    <label className="inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl border border-dashed border-[#e6007a]/50 bg-pink-50/50 text-[#e6007a] font-bold text-[11px] cursor-pointer hover:bg-pink-50">
                      <Upload className="w-3.5 h-3.5" />
                      {editUploading ? 'A enviar imagem...' : 'Carregar nova foto (Cloudinary)'}
                      <input type="file" accept="image/*" onChange={handleEditImageUpload} className="hidden" />
                    </label>
                  </div>
                </div>
              </div>

              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Preço Mín. (MTn)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editPrice}
                    onChange={(e) => setEditPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Preço Máx. (MTn)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.01"
                    value={editMaxPrice}
                    onChange={(e) => setEditMaxPrice(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">MOQ</label>
                  <input
                    type="number"
                    min="1"
                    value={editMoq}
                    onChange={(e) => setEditMoq(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Unidade</label>
                  <input
                    value={editMoqUnit}
                    onChange={(e) => setEditMoqUnit(e.target.value)}
                    placeholder="Unidade"
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Fornecedor</label>
                  <input
                    value={editSupplier}
                    onChange={(e) => setEditSupplier(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">País de Origem</label>
                  <select
                    value={editOriginCountry}
                    onChange={(e) => setEditOriginCountry(e.target.value as Product['originCountry'])}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm bg-white outline-none focus:border-[#e6007a]"
                  >
                    <option value="ZA">ZA — África do Sul</option>
                    <option value="MZ">MZ — Moçambique</option>
                    <option value="PT">PT — Portugal</option>
                    <option value="CN">CN — China</option>
                    <option value="AE">AE — Dubai (EAU)</option>
                    <option value="TR">TR — Turquia</option>
                  </select>
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Cidade de Origem</label>
                  <input
                    value={editOriginCity}
                    onChange={(e) => setEditOriginCity(e.target.value)}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Peso (kg)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.1"
                    value={editWeightKg}
                    onChange={(e) => setEditWeightKg(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
                <div>
                  <label className="font-bold text-slate-700 block mb-1">Volume (CBM)</label>
                  <input
                    type="number"
                    min="0"
                    step="0.001"
                    value={editCbm}
                    onChange={(e) => setEditCbm(Number(e.target.value))}
                    className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                  />
                </div>
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Variantes <span className="font-normal text-slate-400">(separadas por vírgula)</span>
                </label>
                <input
                  value={editVariants}
                  onChange={(e) => setEditVariants(e.target.value)}
                  placeholder="Preta, Branca, Com Acessórios"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                />
              </div>

              <div>
                <label className="font-bold text-slate-700 block mb-1">
                  Tags de Pesquisa <span className="font-normal text-slate-400">(separadas por vírgula)</span>
                </label>
                <input
                  value={editTags}
                  onChange={(e) => setEditTags(e.target.value)}
                  placeholder="escritorio, impressora, laser"
                  className="w-full px-3 py-2 rounded-xl border border-slate-200 text-sm outline-none focus:border-[#e6007a]"
                />
              </div>

              <div className="flex flex-wrap gap-3 pt-1">
                {[
                  { label: 'Verificado', checked: editVerified, set: setEditVerified },
                  { label: 'Em Promoção (SALE)', checked: editIsSale, set: setEditIsSale },
                  { label: 'Selo CE', checked: editHasCe, set: setEditHasCe },
                  { label: 'Eco / Sustentável', checked: editHasEco, set: setEditHasEco },
                  { label: 'Stock MZ / Envio Rápido', checked: editReadyMz, set: setEditReadyMz },
                ].map((flag) => (
                  <label key={flag.label} className="inline-flex items-center gap-1.5 text-xs text-slate-700 cursor-pointer">
                    <input
                      type="checkbox"
                      checked={flag.checked}
                      onChange={(e) => flag.set(e.target.checked)}
                      className="accent-[#e6007a]"
                    />
                    {flag.label}
                  </label>
                ))}
              </div>

              {editSaveMsg && (
                <div className="p-2.5 rounded-xl bg-emerald-50 text-emerald-700 font-bold text-xs">
                  {editSaveMsg}
                </div>
              )}

              <div className="flex items-center justify-end gap-2 pt-2">
                <button
                  onClick={() => setEditingProduct(null)}
                  className="px-4 py-2.5 rounded-full border border-slate-200 text-slate-700 font-bold text-xs cursor-pointer hover:bg-slate-50"
                >
                  Cancelar
                </button>
                <button
                  onClick={() => {
                    const cleanVariants = editVariants
                      .split(',')
                      .map((v) => v.trim())
                      .filter(Boolean);
                    const cleanTags = editTags
                      .split(',')
                      .map((t) => t.trim())
                      .filter(Boolean);
                    const finalMax = Math.max(editPrice, editMaxPrice || editPrice);
                    onUpdateProduct(editingProduct.id, {
                      title: editTitle,
                      category: editCategory,
                      subCategory: editSubCategory,
                      image: editImage,
                      gallery: editImage ? [editImage, ...(editingProduct.gallery || []).filter((g) => g !== editImage)] : editingProduct.gallery,
                      minPriceMzn: editPrice,
                      maxPriceMzn: finalMax,
                      priceTiers: [
                        { minQty: 1, maxQty: 4, priceMzn: finalMax },
                        { minQty: 5, maxQty: null, priceMzn: editPrice },
                      ],
                      moq: editMoq,
                      moqUnit: editMoqUnit,
                      supplierName: editSupplier,
                      originCountry: editOriginCountry,
                      originCity: editOriginCity,
                      weightKg: editWeightKg,
                      cbmPerUnit: editCbm,
                      variants: cleanVariants.length > 0 ? cleanVariants : ['Padrão'],
                      tags: cleanTags,
                      verified: editVerified,
                      isSale: editIsSale,
                      hasCeBadge: editHasCe,
                      hasEcoBadge: editHasEco,
                      readyToShipMz: editReadyMz,
                    });
                    setEditSaveMsg('Alterações guardadas no MongoDB!');
                    setTimeout(() => {
                      setEditingProduct(null);
                      setEditSaveMsg('');
                    }, 900);
                  }}
                  className="px-6 py-2.5 rounded-full bg-[#e6007a] hover:bg-[#c40068] text-white font-bold text-sm cursor-pointer"
                >
                  Guardar Alterações no MongoDB
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </section>
  );
};
