import React, { useState, useRef, useEffect } from 'react';
import {
  Search,
  Camera,
  Globe,
  ShoppingCart,
  MessageSquare,
  ClipboardList,
  User,
  Menu,
  ChevronDown,
  Sparkles,
  ArrowRight,
  CheckCircle2,
  Heart,
  Package,
  LogOut,
  Settings,
  Truck,
  Building2,
  ShieldCheck,
  X,
} from 'lucide-react';
import {
  CartItem,
  Category,
  CurrencyCode,
  MozambiqueLocation,
} from '../types';
import {
  CATEGORIES,
  CURRENCY_RATES,
  TRENDING_SEARCHES,
  formatPrice,
} from '../data/catalog';

interface HeaderProps {
  searchQuery: string;
  onSearchChange: (q: string) => void;
  searchTab: 'products' | 'suppliers' | 'logistics';
  onSearchTabChange: (tab: 'products' | 'suppliers' | 'logistics') => void;
  selectedLocation: MozambiqueLocation;
  onOpenLocationModal: () => void;
  currency: CurrencyCode;
  onOpenCurrencyModal: () => void;
  cart: CartItem[];
  onOpenCart: () => void;
  unreadMessages: number;
  onOpenMessages: () => void;
  onOpenOrders: () => void;
  onOpenRfq: () => void;
  onOpenLens: () => void;
  onOpenLogisticsCalc: () => void;
  onOpenSellModal: () => void;
  onSelectCategory: (catId: string | null) => void;
  activeView: string;
  onChangeView: (view: 'home' | 'dropshipping' | 'verified' | 'favorites' | 'panel' | 'about') => void;
  favoritesCount: number;
  userName: string;
  userRole: 'admin' | 'buyer';
  isLoggedIn: boolean;
  onToggleAuth: () => void;
  onOpenAuthModal: () => void;
}

export const Header: React.FC<HeaderProps> = ({
  searchQuery,
  onSearchChange,
  searchTab,
  onSearchTabChange,
  selectedLocation,
  onOpenLocationModal,
  currency,
  onOpenCurrencyModal,
  cart,
  onOpenCart,
  unreadMessages,
  onOpenMessages,
  onOpenOrders,
  onOpenRfq,
  onOpenLens,
  onOpenLogisticsCalc,
  onOpenSellModal,
  onSelectCategory,
  activeView,
  onChangeView,
  favoritesCount,
  userName,
  userRole,
  isLoggedIn,
  onToggleAuth,
  onOpenAuthModal,
}) => {
  const [searchFocused, setSearchFocused] = useState(false);
  const [showCartPopover, setShowCartPopover] = useState(false);
  const [showUserMenu, setShowUserMenu] = useState(false);
  const [showVerifiedMega, setShowVerifiedMega] = useState(false);
  const [showCategoriesMega, setShowCategoriesMega] = useState(false);
  const [showAboutMega, setShowAboutMega] = useState(false);
  const [promoVisible, setPromoVisible] = useState(true);

  const searchRef = useRef<HTMLDivElement>(null);
  const userMenuRef = useRef<HTMLDivElement>(null);
  const cartRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const handleClickOutside = (e: MouseEvent) => {
      if (searchRef.current && !searchRef.current.contains(e.target as Node)) {
        setSearchFocused(false);
      }
      if (userMenuRef.current && !userMenuRef.current.contains(e.target as Node)) {
        setShowUserMenu(false);
      }
      if (cartRef.current && !cartRef.current.contains(e.target as Node)) {
        setShowCartPopover(false);
      }
    };
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, []);

  const totalCartItems = cart.reduce((acc, item) => acc + item.quantity, 0);
  const totalCartMzn = cart.reduce(
    (acc, item) => acc + item.product.minPriceMzn * item.quantity,
    0
  );

  return (
    <header
      onMouseLeave={() => {
        setShowCategoriesMega(false);
        setShowVerifiedMega(false);
        setShowAboutMega(false);
      }}
      className="sticky top-0 z-40 bg-white shadow-sm"
    >
      {/* Top Promo Banner (Blue Theme) */}
      {promoVisible && (
        <div className="bg-gradient-to-r from-[#065f46] via-[#059669] to-[#10b981] text-white text-xs sm:text-sm py-2 px-4 relative">
          <div className="max-w-[1440px] mx-auto flex items-center justify-center gap-3 pr-8">
            <span className="font-semibold tracking-wide">
              Prepare-se para 2027: importações rápidas e seguras direto da África do Sul → {selectedLocation.city} ({selectedLocation.port})
            </span>
            <button
              onClick={() => {
                onChangeView('home');
                onSelectCategory(null);
              }}
              className="hidden sm:inline-flex items-center gap-1 bg-white/15 hover:bg-white/25 text-white px-3 py-0.5 rounded-full text-xs font-medium transition cursor-pointer"
            >
              Aproveite agora <ArrowRight className="w-3.5 h-3.5" />
            </button>
          </div>
          <button
            onClick={() => setPromoVisible(false)}
            aria-label="Fechar banner"
            className="absolute right-3 top-1/2 -translate-y-1/2 text-white/70 hover:text-white cursor-pointer"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      {/* Main Header Row */}
      <div className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-3 pb-2">
        <div className="flex items-center justify-between gap-4">
          {/* Brand Logo */}
          <button
            onClick={() => {
              onChangeView('home');
              onSelectCategory(null);
            }}
            className="flex items-center gap-2.5 shrink-0 cursor-pointer group text-left"
          >
            <img
              src="/lfm-logo.svg"
              alt="LFM Solutions"
              className="w-10 h-10 rounded-xl object-contain shadow-sm group-hover:scale-105 transition shrink-0 bg-white"
            />
            <div className="leading-tight">
              <div className="text-lg sm:text-xl font-extrabold tracking-tight text-[#059669]">
                LFM <span className="text-[#064e3b]">Solutions</span>
              </div>
              <div className="text-[10px] font-semibold uppercase tracking-wider text-slate-500">
                África do Sul → Moçambique
              </div>
            </div>
          </button>

          {/* Right Utility Icons (Matching Screenshots 2 & 3) */}
          <div className="flex items-center gap-2 sm:gap-5 text-xs sm:text-sm text-slate-700">
            {/* Delivery Location MZ */}
            <button
              onClick={onOpenLocationModal}
              className="hidden md:flex flex-col items-start hover:text-[#059669] transition cursor-pointer"
            >
              <span className="text-[11px] text-slate-500 leading-none">Local de entrega:</span>
              <span className="flex items-center gap-1.5 font-semibold mt-0.5">
                <span className="inline-block w-4 h-3 rounded-[2px] overflow-hidden border border-slate-200 relative bg-[#007168]">
                  <span className="absolute inset-x-0 top-1/3 h-1/3 bg-[#111827] border-y border-white" />
                  <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[#fce100]" />
                  <span className="absolute left-0 top-0 bottom-0 w-2 bg-[#d21034]" />
                </span>
                MZ · {selectedLocation.city}
              </span>
            </button>

            {/* Language & Currency */}
            <button
              onClick={onOpenCurrencyModal}
              className="hidden sm:flex items-center gap-1.5 hover:text-[#059669] font-medium transition cursor-pointer px-2 py-1.5 rounded-lg hover:bg-emerald-50"
            >
              <Globe className="w-4 h-4 text-slate-600" />
              <span>Português-{currency}</span>
            </button>

            {/* Cart Popover (Matching Screenshot 3) */}
            <div className="relative" ref={cartRef}>
              <button
                onClick={() => setShowCartPopover(!showCartPopover)}
                onMouseEnter={() => setShowCartPopover(true)}
                className="relative p-2 rounded-full hover:bg-emerald-50 hover:text-[#059669] transition cursor-pointer"
                aria-label="Carrinho de compras"
              >
                <ShoppingCart className="w-5 h-5" />
                {totalCartItems > 0 && (
                  <span className="absolute -top-0.5 -right-0.5 bg-[#059669] text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                    {totalCartItems}
                  </span>
                )}
              </button>

              {showCartPopover && (
                <div
                  onMouseLeave={() => setShowCartPopover(false)}
                  className="absolute right-0 mt-2 w-80 bg-white rounded-2xl shadow-2xl border border-slate-100 p-5 z-50"
                >
                  <div className="flex items-center justify-between mb-3">
                    <h3 className="font-bold text-base text-slate-900">Carrinho de compras</h3>
                    {totalCartItems > 0 && (
                      <span className="text-xs font-semibold text-[#059669]">
                        {totalCartItems} {totalCartItems === 1 ? 'item' : 'itens'}
                      </span>
                    )}
                  </div>

                  {cart.length === 0 ? (
                    <div className="py-5 flex flex-col items-center text-center">
                      <div className="w-20 h-20 rounded-2xl bg-emerald-50 flex items-center justify-center mb-3">
                        <Package className="w-10 h-10 text-[#059669]" />
                      </div>
                      <p className="font-semibold text-slate-800 mb-4">
                        Seu carrinho está vazio
                      </p>
                      <button
                        onClick={() => {
                          setShowCartPopover(false);
                          onOpenCart();
                        }}
                        className="w-full py-2.5 px-4 rounded-full border border-slate-800 text-slate-900 font-semibold text-sm hover:bg-slate-50 transition cursor-pointer"
                      >
                        Ir para o carrinho
                      </button>
                    </div>
                  ) : (
                    <div>
                      <div className="max-h-56 overflow-y-auto space-y-3 divide-y divide-slate-100">
                        {cart.map((item) => (
                          <div key={`${item.product.id}-${item.variant}`} className="flex gap-3 pt-2 first:pt-0">
                            <img
                              src={item.product.image}
                              alt={item.product.title}
                              className="w-12 h-12 rounded-lg object-cover border border-slate-100 shrink-0"
                            />
                            <div className="min-w-0 flex-1">
                              <p className="text-xs font-medium text-slate-800 line-clamp-1">
                                {item.product.title}
                              </p>
                              <p className="text-[11px] text-slate-500">{item.variant}</p>
                              <p className="text-xs font-bold text-[#059669] mt-0.5">
                                {item.quantity}x · {formatPrice(item.product.minPriceMzn, currency)}
                              </p>
                            </div>
                          </div>
                        ))}
                      </div>
                      <div className="border-t border-slate-100 mt-3 pt-3">
                        <div className="flex justify-between text-sm font-bold mb-3">
                          <span>Subtotal estimado:</span>
                          <span className="text-[#059669]">{formatPrice(totalCartMzn, currency)}</span>
                        </div>
                        <button
                          onClick={() => {
                            setShowCartPopover(false);
                            onOpenCart();
                          }}
                          className="w-full py-2.5 px-4 rounded-full bg-[#059669] hover:bg-[#047857] text-white font-semibold text-sm transition cursor-pointer"
                        >
                          Ir para o carrinho e pagar
                        </button>
                      </div>
                    </div>
                  )}
                </div>
              )}
            </div>

            {/* Messages */}
            <button
              onClick={onOpenMessages}
              className="relative p-2 rounded-full hover:bg-emerald-50 hover:text-[#059669] transition cursor-pointer"
              aria-label="Mensagens"
            >
              <MessageSquare className="w-5 h-5" />
              {unreadMessages > 0 && (
                <span className="absolute -top-0.5 -right-0.5 bg-rose-500 text-white text-[10px] font-bold min-w-[18px] h-[18px] rounded-full flex items-center justify-center px-1">
                  {unreadMessages}
                </span>
              )}
            </button>

            {/* Orders & RFQ */}
            <button
              onClick={onOpenOrders}
              className="p-2 rounded-full hover:bg-emerald-50 hover:text-[#059669] transition cursor-pointer"
              aria-label="Pedidos"
            >
              <ClipboardList className="w-5 h-5" />
            </button>

            {/* User Account Dropdown (Matching Screenshot 2 - Hover + Click) */}
            <div
              className="relative"
              ref={userMenuRef}
              onMouseEnter={() => setShowUserMenu(true)}
              onMouseLeave={() => setShowUserMenu(false)}
            >
              <button
                onClick={() => setShowUserMenu(!showUserMenu)}
                className="flex items-center gap-1.5 p-2 rounded-full hover:bg-emerald-50 hover:text-[#059669] transition cursor-pointer"
                aria-label="Conta de utilizador"
              >
                <User className="w-5 h-5" />
                <span className="hidden lg:inline text-xs font-semibold text-slate-800">
                  {isLoggedIn ? userName : 'Entrar'}
                </span>
              </button>

              {showUserMenu && (
                <div className="absolute right-0 mt-2 w-72 bg-white rounded-2xl shadow-2xl border border-slate-100 py-3 z-50">
                  <div className="px-5 py-2.5 border-b border-slate-100">
                    {isLoggedIn ? (
                      <div className="flex items-center justify-between">
                        <div>
                          <p className="font-bold text-base text-slate-900">Oi, {userName}</p>
                          <p className="text-xs text-[#059669] font-medium">
                            {userRole === 'admin' ? 'Administrador Geral' : 'Conta Importador Verificado MZ'}
                          </p>
                        </div>
                        <span className="px-2 py-0.5 rounded-full bg-emerald-50 text-[#059669] text-[10px] font-bold uppercase">
                          {userRole === 'admin' ? 'ADMIN' : 'VIP'}
                        </span>
                      </div>
                    ) : (
                      <button
                        onClick={() => {
                          onOpenAuthModal();
                          setShowUserMenu(false);
                        }}
                        className="w-full py-2 rounded-full bg-[#059669] text-white font-semibold text-sm hover:bg-[#047857] transition cursor-pointer"
                      >
                        Entrar / Criar Conta
                      </button>
                    )}
                  </div>

                  <div className="py-1.5 text-sm text-slate-700">
                    <button
                      onClick={() => {
                        onChangeView('panel');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center gap-3 cursor-pointer"
                    >
                      <Building2 className="w-4 h-4 text-slate-400" /> Meu Painel LFM Solutions
                    </button>
                    <button
                      onClick={() => {
                        onOpenOrders();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center gap-3 cursor-pointer"
                    >
                      <Package className="w-4 h-4 text-slate-400" /> Pedidos & Rastreio
                    </button>
                    <button
                      onClick={() => {
                        onOpenMessages();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <MessageSquare className="w-4 h-4 text-slate-400" /> Mensagens
                      </span>
                      {unreadMessages > 0 && (
                        <span className="bg-rose-500 text-white text-[10px] font-bold px-1.5 py-0.5 rounded-full">
                          {unreadMessages}
                        </span>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        onOpenRfq();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center gap-3 cursor-pointer"
                    >
                      <ClipboardList className="w-4 h-4 text-slate-400" /> Solicitação de Cotação (RFQ)
                    </button>
                    <button
                      onClick={() => {
                        onChangeView('dropshipping');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center gap-3 cursor-pointer"
                    >
                      <Truck className="w-4 h-4 text-slate-400" /> Dropshipping MZ
                    </button>
                    <button
                      onClick={() => {
                        onChangeView('favorites');
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center justify-between cursor-pointer"
                    >
                      <span className="flex items-center gap-3">
                        <Heart className="w-4 h-4 text-slate-400" /> Favoritos
                      </span>
                      {favoritesCount > 0 && (
                        <span className="text-xs font-semibold text-[#059669]">{favoritesCount}</span>
                      )}
                    </button>
                    <button
                      onClick={() => {
                        onOpenLocationModal();
                        setShowUserMenu(false);
                      }}
                      className="w-full px-5 py-2.5 text-left hover:bg-emerald-50 hover:text-[#059669] flex items-center gap-3 cursor-pointer"
                    >
                      <Settings className="w-4 h-4 text-slate-400" /> Conta & Endereço MZ
                    </button>
                  </div>

                  {isLoggedIn && (
                    <div className="border-t border-slate-100 pt-1.5 mt-1">
                      <button
                        onClick={() => {
                          onOpenAuthModal();
                          setShowUserMenu(false);
                        }}
                        className="w-full px-5 py-2 text-left text-xs font-semibold text-[#059669] hover:bg-emerald-50 flex items-center gap-3 cursor-pointer"
                      >
                        <User className="w-4 h-4" /> Trocar de Conta / Admin
                      </button>
                      <button
                        onClick={() => {
                          onToggleAuth();
                          setShowUserMenu(false);
                        }}
                        className="w-full px-5 py-2.5 text-left text-sm text-rose-600 hover:bg-rose-50 flex items-center gap-3 cursor-pointer"
                      >
                        <LogOut className="w-4 h-4" /> Sair
                      </button>
                    </div>
                  )}
                </div>
              )}
            </div>
          </div>
        </div>

        {/* Mobile Quick Location & Currency Bar */}
        <div className="flex md:hidden items-center justify-between gap-2 mt-2 pt-2 border-t border-slate-100 text-[11px]">
          <button
            onClick={onOpenLocationModal}
            className="flex items-center gap-1.5 font-semibold text-slate-700 hover:text-[#059669] cursor-pointer"
          >
            <span className="inline-block w-3.5 h-2.5 rounded-[2px] overflow-hidden border border-slate-200 relative bg-[#007168]">
              <span className="absolute inset-x-0 top-1/3 h-1/3 bg-[#111827] border-y border-white" />
              <span className="absolute inset-x-0 bottom-0 h-1/3 bg-[#fce100]" />
              <span className="absolute left-0 top-0 bottom-0 w-1.5 bg-[#d21034]" />
            </span>
            <span>Entrega: {selectedLocation.city}</span>
          </button>
          <button
            onClick={onOpenCurrencyModal}
            className="flex items-center gap-1 font-semibold text-[#059669] cursor-pointer"
          >
            <Globe className="w-3.5 h-3.5" />
            <span>Português-{currency}</span>
          </button>
        </div>

        {/* Sub-Navigation Bar (Aligned, uniform font & size) */}
        <div className="flex items-center justify-between gap-4 mt-2.5 pt-2 border-t border-slate-100 text-xs sm:text-sm font-medium">
          <div className="flex items-center gap-6 overflow-x-auto no-scrollbar">
            {/* Todas as categorias (Hover + Click) */}
            <button
              onMouseEnter={() => {
                setShowCategoriesMega(true);
                setShowVerifiedMega(false);
                setShowAboutMega(false);
              }}
              onClick={() => {
                setShowCategoriesMega(!showCategoriesMega);
                setShowVerifiedMega(false);
                setShowAboutMega(false);
              }}
              className="inline-flex items-center gap-1.5 h-8 border-b-2 border-transparent text-slate-700 hover:text-[#059669] whitespace-nowrap transition cursor-pointer"
            >
              <Menu className="w-4 h-4 shrink-0" />
              <span>Todas as categorias</span>
            </button>

            {/* Fabricantes verificados (Hover + Click) */}
            <button
              onMouseEnter={() => {
                setShowVerifiedMega(true);
                setShowCategoriesMega(false);
                setShowAboutMega(false);
              }}
              onClick={() => {
                setShowVerifiedMega(!showVerifiedMega);
                setShowCategoriesMega(false);
                setShowAboutMega(false);
              }}
              className={`inline-flex items-center h-8 whitespace-nowrap border-b-2 transition cursor-pointer ${
                activeView === 'verified' || showVerifiedMega
                  ? 'text-[#059669] border-[#059669]'
                  : 'text-slate-700 border-transparent hover:text-[#059669]'
              }`}
            >
              Fabricantes verificados
            </button>

            {/* Dropshipping */}
            <button
              onMouseEnter={() => {
                setShowCategoriesMega(false);
                setShowVerifiedMega(false);
                setShowAboutMega(false);
              }}
              onClick={() => {
                setShowVerifiedMega(false);
                setShowCategoriesMega(false);
                setShowAboutMega(false);
                onChangeView('dropshipping');
              }}
              className={`inline-flex items-center h-8 whitespace-nowrap border-b-2 transition cursor-pointer ${
                activeView === 'dropshipping'
                  ? 'text-[#059669] border-[#059669]'
                  : 'text-slate-700 border-transparent hover:text-[#059669]'
              }`}
            >
              Dropshipping
            </button>

            {/* Calculadora de Frete MZ */}
            <button
              onMouseEnter={() => {
                setShowCategoriesMega(false);
                setShowVerifiedMega(false);
                setShowAboutMega(false);
              }}
              onClick={() => {
                setShowVerifiedMega(false);
                onOpenLogisticsCalc();
              }}
              className="inline-flex items-center gap-1.5 h-8 border-b-2 border-transparent text-slate-700 hover:text-[#059669] whitespace-nowrap transition cursor-pointer"
            >
              <Truck className="w-4 h-4 text-[#059669] shrink-0" />
              <span>Simulador Frete & Alfândega MZ</span>
            </button>

            {/* Sobre Nós (Hover Mega-Panel + Click) */}
            <button
              onMouseEnter={() => {
                setShowAboutMega(true);
                setShowCategoriesMega(false);
                setShowVerifiedMega(false);
              }}
              onClick={() => {
                setShowVerifiedMega(false);
                setShowCategoriesMega(false);
                setShowAboutMega(false);
                onChangeView('about');
              }}
              className={`inline-flex items-center h-8 whitespace-nowrap border-b-2 transition cursor-pointer ${
                activeView === 'about' || showAboutMega
                  ? 'text-[#059669] border-[#059669]'
                  : 'text-slate-700 border-transparent hover:text-[#059669]'
              }`}
            >
              Sobre Nós
            </button>
          </div>

          {/* Right Links */}
          <div className="hidden lg:flex items-center gap-6 shrink-0">
            <button
              onClick={() => onChangeView('panel')}
              className={`inline-flex items-center h-8 border-b-2 whitespace-nowrap transition cursor-pointer ${
                activeView === 'panel'
                  ? 'text-[#059669] border-[#059669]'
                  : 'text-slate-700 border-transparent hover:text-[#059669]'
              }`}
            >
              Dashboard
            </button>
            <button
              onClick={onOpenRfq}
              className="inline-flex items-center h-8 border-b-2 border-transparent text-slate-700 hover:text-[#059669] whitespace-nowrap transition cursor-pointer"
            >
              Solicitar Cotação (RFQ)
            </button>
            <button
              onClick={onOpenSellModal}
              className="inline-flex items-center h-8 border-b-2 border-transparent text-slate-700 hover:text-[#059669] whitespace-nowrap transition cursor-pointer"
            >
              Venda na plataforma
            </button>
          </div>
        </div>

        {/* Search Bar Row (Blue Border - Matching Screenshot 4) */}
        <div className="mt-3 mb-1 max-w-4xl mx-auto relative" ref={searchRef}>
          <div className="flex items-center gap-4 text-xs font-semibold mb-1.5 pl-4">
            <button
              onClick={() => onSearchTabChange('products')}
              className={`cursor-pointer transition ${
                searchTab === 'products' ? 'text-[#059669] underline underline-offset-4' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Produtos
            </button>
            <button
              onClick={() => onSearchTabChange('suppliers')}
              className={`cursor-pointer transition ${
                searchTab === 'suppliers' ? 'text-[#059669] underline underline-offset-4' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Fabricantes
            </button>
            <button
              onClick={() => {
                onSearchTabChange('logistics');
                onOpenLogisticsCalc();
              }}
              className={`cursor-pointer transition ${
                searchTab === 'logistics' ? 'text-[#059669] underline underline-offset-4' : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              Logística & Contentores
            </button>
          </div>

          <div
            className={`flex items-center bg-white rounded-full border-2 transition-shadow ${
              searchFocused ? 'border-[#059669] shadow-lg ring-4 ring-emerald-500/10' : 'border-[#059669]'
            } p-1 pl-4`}
          >
            <input
              type="text"
              value={searchQuery}
              onFocus={() => setSearchFocused(true)}
              onChange={(e) => onSearchChange(e.target.value)}
              placeholder="sapatos masculinos, painéis solares, impressora L8050..."
              className="flex-1 text-sm text-slate-900 placeholder:text-slate-400 outline-none bg-transparent min-w-0"
            />

            {searchQuery && (
              <button
                onClick={() => onSearchChange('')}
                className="p-1.5 text-slate-400 hover:text-slate-700 cursor-pointer"
                aria-label="Limpar busca"
              >
                <X className="w-4 h-4" />
              </button>
            )}

            <button
              onClick={() => {
                setSearchFocused(false);
                onOpenLens();
              }}
              className="hidden sm:flex items-center gap-1.5 px-3 py-1.5 text-xs font-medium text-slate-600 hover:text-[#059669] border-l border-slate-200 cursor-pointer"
            >
              <Camera className="w-4 h-4" />
              <span>Buscar com imagem</span>
            </button>

            <button
              onClick={() => setSearchFocused(false)}
              className="flex items-center gap-1.5 bg-gradient-to-r from-[#059669] to-[#10b981] hover:from-[#047857] hover:to-[#059669] text-white font-semibold text-sm px-5 sm:px-7 py-2 rounded-full transition cursor-pointer shrink-0"
            >
              <Search className="w-4 h-4" />
              <span>Buscar</span>
            </button>
          </div>

          {/* Search Focused Dropdown (Matching Screenshot 4) */}
          {searchFocused && (
            <div className="absolute left-0 right-0 mt-2 bg-white rounded-2xl shadow-2xl border border-slate-100 p-5 z-50">
              <div className="flex items-center justify-between mb-3">
                <div className="flex items-center gap-2 text-sm font-semibold text-[#059669]">
                  <Sparkles className="w-4 h-4" />
                  <span>Navegue por requisitos complexos com a Deep Search</span>
                </div>
                <span className="text-xs text-slate-400 underline cursor-pointer">Termos de uso</span>
              </div>

              <div className="flex flex-wrap gap-2 mb-4">
                {TRENDING_SEARCHES.map((term) => (
                  <button
                    key={term}
                    onClick={() => {
                      onSearchChange(term);
                      setSearchFocused(false);
                    }}
                    className="flex items-center gap-1.5 px-3.5 py-2 rounded-xl border border-slate-200 hover:border-[#059669] hover:bg-emerald-50/50 text-xs sm:text-sm text-slate-700 transition cursor-pointer"
                  >
                    <Search className="w-3.5 h-3.5 text-[#059669]" />
                    <span>{term}</span>
                  </button>
                ))}
              </div>

              <div className="bg-emerald-50/70 rounded-xl p-3.5 flex items-center justify-between gap-4 border border-emerald-100">
                <div>
                  <div className="flex items-center gap-2 font-bold text-sm text-slate-900">
                    <Camera className="w-4 h-4 text-[#059669]" />
                    <span>Pesquise com o LFM Lens</span>
                  </div>
                  <p className="text-xs text-slate-600 mt-0.5">
                    Encontre produtos similares: envie uma foto ou captura de tela para pesquisar e comparar preços em MTn.
                  </p>
                </div>
                <button
                  onClick={() => {
                    setSearchFocused(false);
                    onOpenLens();
                  }}
                  className="shrink-0 text-xs font-semibold text-[#059669] hover:underline cursor-pointer"
                >
                  Testar LFM Lens →
                </button>
              </div>
            </div>
          )}
        </div>
      </div>

      {/* Mega Dropdown: Todas as Categorias */}
      {showCategoriesMega && (
        <div className="border-t border-slate-200 bg-white shadow-xl">
          <div className="max-w-[1440px] mx-auto px-6 py-5 grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-4">
            {CATEGORIES.map((cat: Category) => (
              <div key={cat.id} className="p-3 rounded-xl hover:bg-emerald-50/60 transition">
                <button
                  onClick={() => {
                    onSelectCategory(cat.id);
                    onChangeView('home');
                    setShowCategoriesMega(false);
                  }}
                  className="font-bold text-sm text-[#064e3b] hover:text-[#059669] mb-1.5 block text-left cursor-pointer"
                >
                  {cat.name}
                </button>
                <ul className="space-y-1">
                  {cat.subCategories.map((sub) => (
                    <li key={sub}>
                      <button
                        onClick={() => {
                          onSearchChange(sub.split(' ')[0]);
                          onChangeView('home');
                          setShowCategoriesMega(false);
                        }}
                        className="text-xs text-slate-600 hover:text-[#059669] text-left cursor-pointer"
                      >
                        {sub}
                      </button>
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Mega Dropdown: Fabricantes Verificados (Matching Screenshot 5) */}
      {showVerifiedMega && (
        <div className="border-t border-slate-200 bg-white shadow-2xl">
          <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-5">
            {/* Left Blue Gradient Card */}
            <div className="lg:col-span-4 bg-gradient-to-br from-[#d1fae5] via-[#ecfdf5] to-[#a7f3d0] rounded-2xl p-6 flex flex-col justify-between">
              <div>
                <h3 className="text-xl font-extrabold text-[#064e3b] leading-snug">
                  Seu acesso direto a fábricas verificadas
                </h3>
                <div className="grid grid-cols-3 gap-3 mt-5">
                  <div>
                    <div className="text-xl font-extrabold text-[#064e3b]">+34 mil</div>
                    <div className="text-[11px] text-slate-600 leading-tight">Fabricantes verificados</div>
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-[#064e3b]">+5 mil</div>
                    <div className="text-[11px] text-slate-600 leading-tight">Indústrias presentes</div>
                  </div>
                  <div>
                    <div className="text-xl font-extrabold text-[#064e3b]">78</div>
                    <div className="text-[11px] text-slate-600 leading-tight">Serviços especializados</div>
                  </div>
                </div>
              </div>
              <button
                onClick={() => {
                  onChangeView('verified');
                  setShowVerifiedMega(false);
                }}
                className="mt-6 w-fit bg-[#064e3b] hover:bg-[#059669] text-white font-semibold text-xs px-5 py-2.5 rounded-full transition cursor-pointer"
              >
                Explorar agora
              </button>
            </div>

            {/* 3 Visual Cards */}
            <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3">
              <div
                onClick={() => {
                  onChangeView('verified');
                  setShowVerifiedMega(false);
                }}
                className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#059669] to-[#064e3b] text-white p-4 flex flex-col justify-end min-h-[180px] cursor-pointer group"
              >
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                  <Search className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm leading-snug">Busca inteligente por fábricas</p>
                <span className="mt-2 inline-flex w-7 h-7 rounded-full bg-white text-[#059669] items-center justify-center group-hover:translate-x-1 transition">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>

              <div
                onClick={() => {
                  onChangeView('verified');
                  setShowVerifiedMega(false);
                }}
                className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#047857] to-[#0f172a] text-white p-4 flex flex-col justify-end min-h-[180px] cursor-pointer group"
              >
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                  <CheckCircle2 className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm leading-snug">Ranking dos melhores fabricantes</p>
                <span className="mt-2 inline-flex w-7 h-7 rounded-full bg-white text-[#059669] items-center justify-center group-hover:translate-x-1 transition">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>

              <div
                onClick={() => {
                  onOpenRfq();
                  setShowVerifiedMega(false);
                }}
                className="relative rounded-2xl overflow-hidden bg-gradient-to-b from-[#0d9488] to-[#064e3b] text-white p-4 flex flex-col justify-end min-h-[180px] cursor-pointer group"
              >
                <div className="absolute top-4 right-4 w-10 h-10 rounded-full bg-white/15 flex items-center justify-center">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <p className="font-bold text-sm leading-snug">Amostras direto da fábrica</p>
                <span className="mt-2 inline-flex w-7 h-7 rounded-full bg-white text-[#059669] items-center justify-center group-hover:translate-x-1 transition">
                  <ArrowRight className="w-4 h-4" />
                </span>
              </div>
            </div>

            {/* Outros Destaques */}
            <div className="lg:col-span-2 bg-slate-50 rounded-2xl p-4 flex flex-col justify-between">
              <div>
                <h4 className="font-bold text-sm text-slate-900 mb-3">Outros destaques</h4>
                <ul className="space-y-2.5 text-xs text-slate-700">
                  <li>
                    <button onClick={() => { onOpenRfq(); setShowVerifiedMega(false); }} className="hover:text-[#059669] cursor-pointer">
                      Central de amostras
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { onOpenRfq(); setShowVerifiedMega(false); }} className="hover:text-[#059669] cursor-pointer">
                      Personalização rápida (OEM)
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { onOpenLogisticsCalc(); setShowVerifiedMega(false); }} className="hover:text-[#059669] cursor-pointer">
                      Consolidação África do Sul → MZ
                    </button>
                  </li>
                  <li>
                    <button onClick={() => { onChangeView('verified'); setShowVerifiedMega(false); }} className="hover:text-[#059669] cursor-pointer">
                      Feiras comerciais (Canton Fair)
                    </button>
                  </li>
                </ul>
              </div>
              <button
                onClick={() => setShowVerifiedMega(false)}
                className="text-[11px] text-slate-400 hover:text-slate-600 text-left mt-4 cursor-pointer"
              >
                Fechar painel
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Mega Dropdown: Sobre a LFM Solutions */}
      {showAboutMega && (
        <div className="border-t border-slate-200 bg-white shadow-2xl">
          <div className="max-w-[1440px] mx-auto px-6 py-6 grid grid-cols-1 lg:grid-cols-12 gap-6 items-start">
            {/* 3 Visual Story Cards */}
            <div className="lg:col-span-8 grid grid-cols-1 sm:grid-cols-3 gap-5">
              <div
                onClick={() => {
                  onChangeView('about');
                  setShowAboutMega(false);
                }}
                className="group cursor-pointer"
              >
                <div className="h-32 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1578575437130-527eed3abbec?auto=format&fit=crop&w=500&q=80"
                    alt="Por que escolher a LFM Solutions"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <h4 className="font-bold text-sm text-slate-900 group-hover:text-[#059669] transition">
                  Por que escolher a LFM Solutions
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Importadores em Moçambique compram direto da África do Sul com gestão completa até à entrega.
                </p>
              </div>

              <div
                onClick={() => {
                  onChangeView('about');
                  setShowAboutMega(false);
                }}
                className="group cursor-pointer"
              >
                <div className="h-32 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1556742049-0cfed4f6a45d?auto=format&fit=crop&w=500&q=80"
                    alt="Proteção do pedido"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <h4 className="font-bold text-sm text-slate-900 group-hover:text-[#059669] transition">
                  Proteção do pedido
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Pagamentos seguros via M-Pesa, e-Mola, BIM/BCI ou Stripe, entrega garantida e proteção pós-venda.
                </p>
              </div>

              <div
                onClick={() => {
                  onOpenLogisticsCalc();
                  setShowAboutMega(false);
                }}
                className="group cursor-pointer"
              >
                <div className="h-32 rounded-2xl overflow-hidden bg-slate-100 mb-3">
                  <img
                    src="https://images.unsplash.com/photo-1494412574643-ff11b0a5c1c3?auto=format&fit=crop&w=500&q=80"
                    alt="Logística África do Sul para Moçambique"
                    className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
                  />
                </div>
                <h4 className="font-bold text-sm text-slate-900 group-hover:text-[#059669] transition">
                  Consolidação & Alfândega MZ
                </h4>
                <p className="text-xs text-slate-500 mt-1 leading-relaxed">
                  Contentores para Maputo, Beira e Nacala, frete aéreo express e desembaraço aduaneiro incluído.
                </p>
              </div>
            </div>

            {/* Right Column: Baixe o aplicativo + QR + Badges */}
            <div className="lg:col-span-4 lg:border-l lg:border-slate-200 lg:pl-6 space-y-3">
              <h4 className="font-extrabold text-sm text-slate-900">
                Baixe o aplicativo da LFM Solutions
              </h4>
              <p className="text-xs text-slate-500 leading-relaxed">
                Descubra produtos, fale com fornecedores, gerencie pedidos e efetue pagamentos em qualquer hora e lugar.
              </p>

              <div className="flex items-center gap-4 pt-1">
                {/* Crisp QR Code SVG */}
                <div className="w-20 h-20 p-1.5 rounded-xl border border-slate-200 bg-white shrink-0">
                  <svg viewBox="0 0 36 36" className="w-full h-full text-slate-900" fill="currentColor">
                    <path d="M2 2h10v10H2V2zm2 2v6h6V4H4zm2 2h2v2H6V6zm18-4h10v10H24V2zm2 2v6h6V4h-6zm2 2h2v2h-2V6zM2 24h10v10H2V24zm2 2v6h6v-6H4zm2 2h2v2H6v-2zm10-22h2v4h-2V6zm4 0h2v2h-2V6zm-4 6h4v2h-4v-2zm2 4h2v2h-2v-2zm-4 2h2v4h-2v-4zm6 0h4v2h-4v-2zm-10 2h2v2h-2v-2zm2 2h4v2h-4v-2zm12 0h2v4h-2v-4zm4 0h4v2h-4v-2zm-2 4h2v4h-2v-4zm4 2h4v2h-4v-2zm-12 2h2v4h-2v-4zm4 0h4v2h-4v-2zm-8 4h2v4h-2v-4zm10 0h2v4h-2v-4zm4 2h4v2h-4v-2z" />
                  </svg>
                </div>

                <div className="flex flex-col gap-2">
                  <button
                    onClick={() => {
                      onChangeView('about');
                      setShowAboutMega(false);
                    }}
                    className="bg-black hover:bg-slate-900 text-white rounded-lg px-3 py-1.5 flex items-center gap-2 cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 shrink-0">
                      <path fill="#4285F4" d="M3.61 1.814L13.793 12 3.61 22.186a1.75 1.75 0 0 1-.41-1.13V2.944c0-.43.153-.83.41-1.13z" />
                      <path fill="#34A853" d="M17.248 8.545L13.793 12l3.455 3.455 3.902-2.218c.688-.391.688-1.083 0-1.474l-3.902-2.218z" />
                      <path fill="#FBBC05" d="M3.61 22.186L13.793 12l3.455 3.455-12.567 7.145c-.433.246-.834.162-1.071-.414z" />
                      <path fill="#EA4335" d="M17.248 8.545L4.681 1.4c-.433-.246-.834-.162-1.071.414L13.793 12l3.455-3.455z" />
                    </svg>
                    <div className="text-left leading-none">
                      <div className="text-[8px] text-slate-300 uppercase">Get it on</div>
                      <div className="text-xs font-bold">Google Play</div>
                    </div>
                  </button>

                  <button
                    onClick={() => {
                      onChangeView('about');
                      setShowAboutMega(false);
                    }}
                    className="bg-black hover:bg-slate-900 text-white rounded-lg px-3 py-1.5 flex items-center gap-2 cursor-pointer"
                  >
                    <svg viewBox="0 0 24 24" className="w-4 h-4 fill-current shrink-0">
                      <path d="M18.71 19.5c-.83 1.24-1.71 2.45-3.05 2.47-1.34.03-1.77-.79-3.29-.79-1.53 0-2 .77-3.27.82-1.31.05-2.3-1.32-3.14-2.53C4.25 17 2.94 12.45 4.7 9.39c.87-1.52 2.43-2.48 4.12-2.51 1.28-.02 2.5.87 3.29.87.78 0 2.26-1.07 3.81-.91.65.03 2.47.26 3.64 1.98-.09.06-2.17 1.28-2.15 3.81.03 3.02 2.65 4.03 2.68 4.04-.03.07-.42 1.44-1.38 2.83M15.97 6.33c.64-.78 1.08-1.86.96-2.94-.93.04-2.06.62-2.72 1.4-.58.68-1.1 1.78-.96 2.84 1.04.08 2.08-.52 2.72-1.3" />
                    </svg>
                    <div className="text-left leading-none">
                      <div className="text-[8px] text-slate-300">Download on the</div>
                      <div className="text-xs font-bold">App Store</div>
                    </div>
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
    </header>
  );
};
