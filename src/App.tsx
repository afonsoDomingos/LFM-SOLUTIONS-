import React, { useEffect, useMemo, useState } from 'react';
import {
  ShieldCheck,
  SlidersHorizontal,
  Truck,
  Heart,
  Building2,
  Package,
  ClipboardList,
  MessageSquare,
  Sparkles,
} from 'lucide-react';
import {
  CartItem,
  ChatThread,
  CurrencyCode,
  MozambiqueLocation,
  Order,
  Product,
  RfqRequest,
} from './types';
import {
  CATEGORIES,
  MOZAMBIQUE_LOCATIONS,
  PRODUCTS,
  formatPrice,
} from './data/catalog';
import { apiUrl } from './lib/api';
import { Header } from './components/Header';
import { HeroSection } from './components/HeroSection';
import { ProductCard } from './components/ProductCard';
import { ProductModal } from './components/ProductModal';
import { CartDrawer } from './components/CartDrawer';
import {
  CurrencyModal,
  LensModal,
  LocationModal,
  LogisticsCalculatorModal,
  MessagesModal,
  OrdersModal,
  RfqModal,
  SellModal,
} from './components/ToolsModals';
import { Footer } from './components/Footer';
import { AdminUser, DashboardView } from './components/DashboardView';
import { AuthModal } from './components/AuthModal';
import { AboutView } from './components/AboutView';

export function App() {
  const [searchQuery, setSearchQuery] = useState('');
  const [searchTab, setSearchTab] = useState<'products' | 'suppliers' | 'logistics'>('products');
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [activeView, setActiveView] = useState<'home' | 'dropshipping' | 'verified' | 'favorites' | 'panel' | 'about'>('home');
  const [isBooting, setIsBooting] = useState(true);

  // Filters
  const [selectedRegion, setSelectedRegion] = useState<string>('ALL');
  const [onlyVerified, setOnlyVerified] = useState(false);
  const [onlyLowMoq, setOnlyLowMoq] = useState(false);
  const [onlyReadyMz, setOnlyReadyMz] = useState(false);
  const [sortBy, setSortBy] = useState<'relevance' | 'price-asc' | 'price-desc' | 'sold'>('relevance');

  // User & Localization State (Real session from MongoDB + localStorage)
  const [savedUser] = useState<{ name: string; email: string; role: 'admin' | 'buyer' } | null>(() => {
    try {
      const raw = localStorage.getItem('lfm_user');
      return raw ? JSON.parse(raw) : null;
    } catch {
      return null;
    }
  });
  const [isLoggedIn, setIsLoggedIn] = useState(Boolean(savedUser));
  const [userName, setUserName] = useState(savedUser?.name || '');
  const [userEmail, setUserEmail] = useState(savedUser?.email || '');
  const [userRole, setUserRole] = useState<'admin' | 'buyer'>(savedUser?.role || 'buyer');
  const [authModalOpen, setAuthModalOpen] = useState(false);
  const [selectedLocation, setSelectedLocation] = useState<MozambiqueLocation>(MOZAMBIQUE_LOCATIONS[0]);
  const [currency, setCurrency] = useState<CurrencyCode>('MZN');

  // Commerce State (100% real data from MongoDB)
  const [products, setProducts] = useState<Product[]>(PRODUCTS);
  const [cart, setCart] = useState<CartItem[]>([]);
  const [favorites, setFavorites] = useState<string[]>([]);
  const [orders, setOrders] = useState<Order[]>([]);
  const [rfqs, setRfqs] = useState<RfqRequest[]>([]);
  const [chats, setChats] = useState<ChatThread[]>([]);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [activeThreadId, setActiveThreadId] = useState<string>('');

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('stripe_status') === 'success') {
      const orderId = params.get('order_id');
      const sessionId = params.get('session_id');
      if (orderId && sessionId) {
        fetch(apiUrl('/api/payments/stripe/confirm'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, sessionId }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.paid && data.order) {
              setOrders((prev) => [data.order, ...prev.filter((o) => o.id !== data.order.id)]);
              setCart([]);
              setOrdersModalOpen(true);
            }
          })
          .catch(() => {});
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    let active = true;
    // Render the page immediately with local catalog; do not block UI on Render free-tier cold starts
    const bootTimer = setTimeout(() => {
      if (active) setIsBooting(false);
    }, 450);

    const syncFromDb = async () => {
      try {
        const emailQuery =
          isLoggedIn && userRole !== 'admin' && userEmail
            ? `?email=${encodeURIComponent(userEmail)}`
            : '';

        const [prodRes, ordRes, rfqRes, chatRes, userRes] = await Promise.all([
          fetch(apiUrl('/api/products')),
          isLoggedIn ? fetch(apiUrl(`/api/orders${emailQuery}`)) : Promise.resolve(null),
          isLoggedIn ? fetch(apiUrl(`/api/rfqs${emailQuery}`)) : Promise.resolve(null),
          isLoggedIn ? fetch(apiUrl('/api/chats')) : Promise.resolve(null),
          isLoggedIn && userRole === 'admin' ? fetch(apiUrl('/api/users')) : Promise.resolve(null),
        ]);
        if (prodRes.ok) {
          const dbProds = await prodRes.json();
          if (Array.isArray(dbProds) && dbProds.length > 0) {
            if (active) setProducts(dbProds);
          } else {
            const seedRes = await fetch(apiUrl('/api/products/seed'), {
              method: 'POST',
              headers: { 'Content-Type': 'application/json' },
              body: JSON.stringify({ products: PRODUCTS }),
            });
            if (seedRes.ok) {
              const seeded = await seedRes.json();
              if (active && Array.isArray(seeded) && seeded.length > 0) setProducts(seeded);
            }
          }
        }
        if (ordRes && ordRes.ok) {
          const dbOrders = await ordRes.json();
          if (active && Array.isArray(dbOrders)) setOrders(dbOrders);
        }
        if (rfqRes && rfqRes.ok) {
          const dbRfqs = await rfqRes.json();
          if (active && Array.isArray(dbRfqs)) setRfqs(dbRfqs);
        }
        if (chatRes && chatRes.ok) {
          const dbChats = await chatRes.json();
          if (active && Array.isArray(dbChats)) {
            setChats(dbChats);
            if (dbChats.length > 0) setActiveThreadId(dbChats[0].id);
          }
        }
        if (userRes && userRes.ok) {
          const dbUsers = await userRes.json();
          if (active && Array.isArray(dbUsers)) setUsers(dbUsers);
        }
      } catch {
        // Fallback to local catalog if API is offline
      }
    };
    syncFromDb();
    return () => {
      active = false;
      clearTimeout(bootTimer);
    };
  }, [isLoggedIn, userEmail, userRole]);

  // Modals State
  const [selectedProduct, setSelectedProduct] = useState<Product | null>(null);
  const [cartOpen, setCartOpen] = useState(false);
  const [locationModalOpen, setLocationModalOpen] = useState(false);
  const [currencyModalOpen, setCurrencyModalOpen] = useState(false);
  const [logisticsModalOpen, setLogisticsModalOpen] = useState(false);
  const [rfqModalOpen, setRfqModalOpen] = useState(false);
  const [rfqPrefill, setRfqPrefill] = useState<string | undefined>(undefined);
  const [ordersModalOpen, setOrdersModalOpen] = useState(false);
  const [messagesModalOpen, setMessagesModalOpen] = useState(false);
  const [lensModalOpen, setLensModalOpen] = useState(false);
  const [sellModalOpen, setSellModalOpen] = useState(false);
  const [installPrompt, setInstallPrompt] = useState<Event & { prompt?: () => Promise<void> } | null>(null);
  const [showInstallBanner, setShowInstallBanner] = useState(false);

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    if (params.get('stripe_status') === 'success') {
      const orderId = params.get('order_id');
      const sessionId = params.get('session_id');
      if (orderId && sessionId) {
        fetch(apiUrl('/api/payments/stripe/confirm'), {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ orderId, sessionId }),
        })
          .then((r) => r.json())
          .then((data) => {
            if (data.paid && data.order) {
              setOrders((prev) => [data.order, ...prev.filter((o) => o.id !== data.order.id)]);
              setCart([]);
              setOrdersModalOpen(true);
            }
          })
          .catch(() => {});
      }
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  useEffect(() => {
    const handler = (e: Event) => {
      e.preventDefault();
      setInstallPrompt(e as Event & { prompt?: () => Promise<void> });
      setShowInstallBanner(true);
    };
    window.addEventListener('beforeinstallprompt', handler);
    return () => window.removeEventListener('beforeinstallprompt', handler);
  }, []);

  const filteredProducts = useMemo(() => {
    let list = [...products];

    if (activeView === 'dropshipping') {
      list = list.filter((p) => p.isDropshipping || p.moq <= 2);
    } else if (activeView === 'verified') {
      list = list.filter((p) => p.verified);
    } else if (activeView === 'favorites') {
      list = list.filter((p) => favorites.includes(p.id));
    }

    if (selectedCategory) {
      list = list.filter((p) => p.category === selectedCategory);
    }

    if (selectedRegion !== 'ALL') {
      list = list.filter((p) => p.originCountry === selectedRegion);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase();
      list = list.filter(
        (p) =>
          p.title.toLowerCase().includes(q) ||
          p.subCategory.toLowerCase().includes(q) ||
          p.supplierName.toLowerCase().includes(q) ||
          p.tags.some((t) => t.includes(q))
      );
    }

    if (onlyVerified) list = list.filter((p) => p.verified);
    if (onlyLowMoq) list = list.filter((p) => p.moq <= 2);
    if (onlyReadyMz) list = list.filter((p) => p.readyToShipMz);

    if (sortBy === 'price-asc') list.sort((a, b) => a.minPriceMzn - b.minPriceMzn);
    if (sortBy === 'price-desc') list.sort((a, b) => b.minPriceMzn - a.minPriceMzn);
    if (sortBy === 'sold') list.sort((a, b) => b.soldCount - a.soldCount);

    return list;
  }, [
    products,
    activeView,
    selectedCategory,
    selectedRegion,
    searchQuery,
    onlyVerified,
    onlyLowMoq,
    onlyReadyMz,
    sortBy,
    favorites,
  ]);

  const handleToggleFavorite = (id: string) => {
    setFavorites((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const handleAddToCart = (
    product: Product,
    quantity: number,
    variant: string,
    shippingMethod: 'sea' | 'air' | 'local'
  ) => {
    setCart((prev) => {
      const existing = prev.find(
        (i) => i.product.id === product.id && i.variant === variant
      );
      if (existing) {
        return prev.map((i) =>
          i.product.id === product.id && i.variant === variant
            ? { ...i, quantity: i.quantity + quantity, shippingMethod }
            : i
        );
      }
      return [...prev, { product, quantity, variant, shippingMethod }];
    });
  };

  const handleUpdateCartQty = (productId: string, variant: string, qty: number) => {
    setCart((prev) =>
      prev.map((i) =>
        i.product.id === productId && i.variant === variant ? { ...i, quantity: qty } : i
      )
    );
  };

  const handleRemoveCartItem = (productId: string, variant: string) => {
    setCart((prev) =>
      prev.filter((i) => !(i.product.id === productId && i.variant === variant))
    );
  };

  const handleCheckoutSuccess = (
    paymentMethod: string,
    totalMzn: number,
    createdOrder?: Order
  ) => {
    if (createdOrder) {
      setOrders((prev) => [createdOrder, ...prev]);
      setCart([]);
      return;
    }
    const newOrder: Order = {
      id: `SOL-MZ-${Math.floor(10000 + Math.random() * 89999)}`,
      date: 'Hoje',
      items: cart.map((c) => ({
        title: c.product.title,
        qty: c.quantity,
        priceMzn: c.product.minPriceMzn,
        image: c.product.image,
      })),
      totalMzn,
      status: 'Em Trânsito Marítimo',
      paymentMethod,
      trackingCode: `SOL-${Math.floor(100000 + Math.random() * 899999)}`,
      port: selectedLocation.port,
      eta: selectedLocation.seaDays,
    };
    setOrders((prev) => [newOrder, ...prev]);
    setCart([]);
    fetch(apiUrl('/api/orders'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newOrder, userEmail }),
    }).catch(() => {});
  };

  const handleContactSupplier = (product: Product) => {
    const existing = chats.find((c) => c.supplierName === product.supplierName);
    if (existing) {
      setActiveThreadId(existing.id);
    } else {
      const newThread: ChatThread = {
        id: `chat-${Date.now()}`,
        supplierName: product.supplierName,
        originCountry: product.originCountry,
        verified: product.verified,
        productTitle: product.title,
        productImage: product.image,
        unread: 0,
        messages: [
          {
            id: `m-${Date.now()}`,
            sender: 'supplier',
            text: `Olá${userName ? ` ${userName}` : ''}! Bem-vindo à ${product.supplierName}. Temos disponibilidade imediata para envio para ${selectedLocation.city} (${selectedLocation.port}). Como podemos ajudar?`,
            time: 'Agora',
          },
        ],
      };
      setChats((prev) => [newThread, ...prev]);
      setActiveThreadId(newThread.id);
    }
    setMessagesModalOpen(true);
  };

  const handleSendMessage = (threadId: string, text: string) => {
    setChats((prev) =>
      prev.map((t) =>
        t.id === threadId
          ? {
              ...t,
              unread: 0,
              messages: [
                ...t.messages,
                { id: `u-${Date.now()}`, sender: 'user', text, time: 'Agora' },
              ],
            }
          : t
      )
    );

    fetch(apiUrl(`/api/chats/${threadId}/messages`), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ sender: 'user', text, time: 'Agora' }),
    }).catch(() => {});

    setTimeout(() => {
      const replyText = `Obrigado pela sua mensagem! Podemos preparar a fatura proforma em MZN/ZAR com envio consolidado pela LFM Solutions (África do Sul → Moçambique) para ${selectedLocation.city}.`;
      setChats((prev) =>
        prev.map((t) =>
          t.id === threadId
            ? {
                ...t,
                messages: [
                  ...t.messages,
                  {
                    id: `s-${Date.now()}`,
                    sender: 'supplier',
                    text: replyText,
                    time: 'Agora',
                  },
                ],
              }
            : t
        )
      );
      fetch(apiUrl(`/api/chats/${threadId}/messages`), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ sender: 'supplier', text: replyText, time: 'Agora' }),
      }).catch(() => {});
    }, 800);
  };

  const handleCreateRfq = (
    rfq: Omit<RfqRequest, 'id' | 'status' | 'createdAt' | 'quotesCount'>
  ) => {
    const newRfq: RfqRequest = {
      ...rfq,
      id: `RFQ-2026-${Math.floor(1000 + Math.random() * 8999)}`,
      status: 'Aguardando Cotações',
      createdAt: 'Agora mesmo',
      quotesCount: 0,
    };
    setRfqs((prev) => [newRfq, ...prev]);
    fetch(apiUrl('/api/rfqs'), {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ ...newRfq, userEmail }),
    }).catch(() => {});
  };

  const handleUpdateOrder = (orderId: string, patch: Partial<Order>) => {
    setOrders((prev) => prev.map((o) => (o.id === orderId ? { ...o, ...patch } : o)));
    fetch(apiUrl(`/api/orders/${orderId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const handleDeleteOrder = (orderId: string) => {
    setOrders((prev) => prev.filter((o) => o.id !== orderId));
    fetch(apiUrl(`/api/orders/${orderId}`), { method: 'DELETE' }).catch(() => {});
  };

  const handleUpdateProduct = (productId: string, patch: Partial<Product>) => {
    setProducts((prev) => prev.map((p) => (p.id === productId ? { ...p, ...patch } : p)));
    fetch(apiUrl(`/api/products/${productId}`), {
      method: 'PUT',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(patch),
    }).catch(() => {});
  };

  const handleDeleteProduct = (productId: string) => {
    setProducts((prev) => prev.filter((p) => p.id !== productId));
    fetch(apiUrl(`/api/products/${productId}`), { method: 'DELETE' }).catch(() => {});
  };

  const handleUpdateRfqStatus = (rfqId: string, status: RfqRequest['status']) => {
    setRfqs((prev) => prev.map((r) => (r.id === rfqId ? { ...r, status } : r)));
    fetch(apiUrl(`/api/rfqs/${rfqId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ status }),
    }).catch(() => {});
  };

  const handleDeleteRfq = (rfqId: string) => {
    setRfqs((prev) => prev.filter((r) => r.id !== rfqId));
    fetch(apiUrl(`/api/rfqs/${rfqId}`), { method: 'DELETE' }).catch(() => {});
  };

  const handleCreateUser = async (name: string, email: string, password: string) => {
    try {
      const res = await fetch(apiUrl('/api/auth/register'), {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ name, email, password }),
      });
      if (res.ok) {
        const listRes = await fetch(apiUrl('/api/users'));
        if (listRes.ok) setUsers(await listRes.json());
      }
    } catch {
      // ignore
    }
  };

  const handleUpdateUserRole = (userId: string, role: 'admin' | 'buyer') => {
    setUsers((prev) => prev.map((u) => (u._id === userId ? { ...u, role } : u)));
    fetch(apiUrl(`/api/users/${userId}`), {
      method: 'PATCH',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ role }),
    }).catch(() => {});
  };

  const handleDeleteUser = (userId: string) => {
    setUsers((prev) => prev.filter((u) => u._id !== userId));
    fetch(apiUrl(`/api/users/${userId}`), { method: 'DELETE' }).catch(() => {});
  };

  const unreadMessages = chats.reduce((acc, c) => acc + c.unread, 0);

  return (
    <div className="min-h-screen flex flex-col bg-[#f4f6f9]">
      {/* Splash / Loading Spinner ao fazer refresh */}
      {isBooting && (
        <div className="fixed inset-0 z-[100] bg-white flex flex-col items-center justify-center gap-4">
          <div className="relative w-24 h-24 flex items-center justify-center">
            <div className="absolute inset-0 rounded-full border-4 border-pink-100 border-t-[#e6007a] animate-spin" />
            <img
              src="/lfm-logo.svg"
              alt="LFM Solutions"
              className="w-14 h-14 rounded-2xl object-contain"
            />
          </div>
          <span className="text-xs font-bold tracking-wide text-[#e6007a]">
            LFM Solutions · Importação & Logística
          </span>
        </div>
      )}

      <Header
        searchQuery={searchQuery}
        onSearchChange={setSearchQuery}
        searchTab={searchTab}
        onSearchTabChange={setSearchTab}
        selectedLocation={selectedLocation}
        onOpenLocationModal={() => setLocationModalOpen(true)}
        currency={currency}
        onOpenCurrencyModal={() => setCurrencyModalOpen(true)}
        cart={cart}
        onOpenCart={() => setCartOpen(true)}
        unreadMessages={unreadMessages}
        onOpenMessages={() => setMessagesModalOpen(true)}
        onOpenOrders={() => setOrdersModalOpen(true)}
        onOpenRfq={() => {
          setRfqPrefill(undefined);
          setRfqModalOpen(true);
        }}
        onOpenLens={() => setLensModalOpen(true)}
        onOpenLogisticsCalc={() => setLogisticsModalOpen(true)}
        onOpenSellModal={() => setSellModalOpen(true)}
        onSelectCategory={setSelectedCategory}
        activeView={activeView}
        onChangeView={setActiveView}
        favoritesCount={favorites.length}
        userName={userName}
        userRole={userRole}
        isLoggedIn={isLoggedIn}
        onToggleAuth={() => {
          localStorage.removeItem('lfm_user');
          setIsLoggedIn(false);
          setUserName('');
          setUserEmail('');
          setUserRole('buyer');
          setOrders([]);
          setRfqs([]);
          setUsers([]);
        }}
        onOpenAuthModal={() => setAuthModalOpen(true)}
      />

      <main className="flex-1">
        {activeView === 'about' ? (
          <AboutView
            onOpenRfq={() => setRfqModalOpen(true)}
            onOpenLogistics={() => setLogisticsModalOpen(true)}
            onBackToCatalog={() => setActiveView('home')}
          />
        ) : activeView === 'panel' ? (
          <DashboardView
            userName={userName}
            userRole={userRole}
            isLoggedIn={isLoggedIn}
            selectedLocation={selectedLocation}
            currency={currency}
            orders={orders}
            rfqs={rfqs}
            products={products}
            users={users}
            favoritesCount={favorites.length}
            chatsCount={chats.length}
            onBackToCatalog={() => setActiveView('home')}
            onOpenRfq={() => setRfqModalOpen(true)}
            onOpenLogistics={() => setLogisticsModalOpen(true)}
            onOpenSell={() => setSellModalOpen(true)}
            onOpenMessages={() => setMessagesModalOpen(true)}
            onOpenFavorites={() => setActiveView('favorites')}
            onSelectProduct={setSelectedProduct}
            onUpdateOrder={handleUpdateOrder}
            onDeleteOrder={handleDeleteOrder}
            onUpdateProduct={handleUpdateProduct}
            onDeleteProduct={handleDeleteProduct}
            onUpdateRfqStatus={handleUpdateRfqStatus}
            onDeleteRfq={handleDeleteRfq}
            onCreateUser={handleCreateUser}
            onUpdateUserRole={handleUpdateUserRole}
            onDeleteUser={handleDeleteUser}
          />
        ) : (
          <>
            {/* Homepage Hero */}
            {activeView === 'home' && !searchQuery && !selectedCategory && (
              <HeroSection
                selectedCategory={selectedCategory}
                onSelectCategory={setSelectedCategory}
                onQuickSearch={(term) => setSearchQuery(term)}
                selectedLocation={selectedLocation}
                onOpenLogisticsCalc={() => setLogisticsModalOpen(true)}
                onOpenRfq={() => setRfqModalOpen(true)}
              />
            )}

            {/* Sub-page Banner for Dropshipping / Verified / Favorites */}
            {activeView !== 'home' && (
              <section className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-4">
                <div className="bg-gradient-to-r from-[#1f1f1f] to-[#e6007a] rounded-2xl p-5 text-white flex flex-wrap items-center justify-between gap-4">
                  <div>
                    <h1 className="text-lg sm:text-xl font-extrabold flex items-center gap-2">
                      {activeView === 'dropshipping' && <><Truck className="w-5 h-5" /> Dropshipping & Baixo MOQ para Moçambique</>}
                      {activeView === 'verified' && <><ShieldCheck className="w-5 h-5" /> Fabricantes Verificados & Auditados</>}
                      {activeView === 'favorites' && <><Heart className="w-5 h-5" /> Meus Produtos Favoritos</>}
                    </h1>
                    <p className="text-xs text-pink-100 mt-1">
                      {activeView === 'dropshipping' && 'Encomende a partir de 1 unidade com envio direto para os seus clientes em Moçambique.'}
                      {activeView === 'verified' && 'Fábricas inspecionadas com capacidade de produção comprovada e Garantia Comercial.'}
                      {activeView === 'favorites' && 'Produtos guardados para comparação de preços e solicitação de cotação.'}
                    </p>
                  </div>
                  <button
                    onClick={() => setActiveView('home')}
                    className="px-4 py-2 rounded-full bg-white text-[#e6007a] font-bold text-xs hover:bg-pink-50 cursor-pointer"
                  >
                    Ver todos os produtos
                  </button>
                </div>
              </section>
            )}

            {/* Filter & Sort Bar */}
            <section className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-5 pb-3">
              <div className="bg-white rounded-2xl border border-slate-200/80 px-4 py-3 flex flex-wrap items-center justify-between gap-3">
                <div className="flex flex-wrap items-center gap-2">
                  <span className="text-xs font-bold text-slate-700 flex items-center gap-1.5 mr-1">
                    <SlidersHorizontal className="w-3.5 h-3.5 text-[#e6007a]" /> Filtros:
                  </span>

                  <button
                    onClick={() => setOnlyVerified(!onlyVerified)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      onlyVerified
                        ? 'bg-[#e6007a] text-white border-[#e6007a]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#e6007a]'
                    }`}
                  >
                    ✓ Fabricantes Verificados
                  </button>

                  <button
                    onClick={() => setOnlyLowMoq(!onlyLowMoq)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      onlyLowMoq
                        ? 'bg-[#e6007a] text-white border-[#e6007a]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#e6007a]'
                    }`}
                  >
                    MOQ Baixo (1-2 un)
                  </button>

                  <button
                    onClick={() => setOnlyReadyMz(!onlyReadyMz)}
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border transition cursor-pointer ${
                      onlyReadyMz
                        ? 'bg-[#e6007a] text-white border-[#e6007a]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#e6007a]'
                    }`}
                  >
                    Stock MZ / Envio Rápido
                  </button>

                  <select
                    value={selectedRegion}
                    onChange={(e) => setSelectedRegion(e.target.value)}
                    aria-label="Filtrar por região de origem"
                    className={`px-3 py-1.5 rounded-full text-xs font-semibold border outline-none transition cursor-pointer ${
                      selectedRegion !== 'ALL'
                        ? 'bg-[#e6007a] text-white border-[#e6007a]'
                        : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-[#e6007a]'
                    }`}
                  >
                    <option value="ALL" className="bg-white text-slate-800">🌍 Todas as Regiões</option>
                    <option value="CN" className="bg-white text-slate-800">🇨🇳 China (CN)</option>
                    <option value="ZA" className="bg-white text-slate-800">🇿🇦 África do Sul / RSA (ZA)</option>
                    <option value="PT" className="bg-white text-slate-800">🇵🇹 Portugal (PT)</option>
                    <option value="AE" className="bg-white text-slate-800">🇦🇪 Dubai / EAU (AE)</option>
                    <option value="MZ" className="bg-white text-slate-800">🇲🇿 Moçambique (MZ)</option>
                    <option value="TR" className="bg-white text-slate-800">🇹🇷 Turquia (TR)</option>
                  </select>

                  {(selectedCategory || selectedRegion !== 'ALL' || searchQuery || onlyVerified || onlyLowMoq || onlyReadyMz) && (
                    <button
                      onClick={() => {
                        setSelectedCategory(null);
                        setSelectedRegion('ALL');
                        setSearchQuery('');
                        setOnlyVerified(false);
                        setOnlyLowMoq(false);
                        setOnlyReadyMz(false);
                      }}
                      className="text-xs font-semibold text-rose-600 hover:underline ml-1 cursor-pointer"
                    >
                      Limpar filtros
                    </button>
                  )}
                </div>

                <div className="flex items-center gap-3 text-xs">
                  <span className="text-slate-500">
                    <strong className="text-slate-900">{filteredProducts.length}</strong> produtos encontrados
                  </span>
                  <select
                    value={sortBy}
                    onChange={(e) => setSortBy(e.target.value as typeof sortBy)}
                    className="px-3 py-1.5 rounded-xl border border-slate-200 bg-white font-semibold text-slate-700 outline-none focus:border-[#e6007a]"
                  >
                    <option value="relevance">Ordenar: Relevância</option>
                    <option value="sold">Mais Vendidos</option>
                    <option value="price-asc">Menor Preço (MTn)</option>
                    <option value="price-desc">Maior Preço (MTn)</option>
                  </select>
                </div>
              </div>
            </section>

            {/* 6-Column Alibaba-Style Product Grid (Matching Screenshot 1) */}
            <section className="max-w-[1440px] mx-auto px-4 lg:px-6 pb-8">
              {filteredProducts.length === 0 ? (
                <div className="bg-white rounded-3xl border border-slate-200 p-12 text-center">
                  <Sparkles className="w-10 h-10 text-[#e6007a] mx-auto mb-3" />
                  <h3 className="font-extrabold text-lg text-slate-900">
                    Nenhum produto corresponde exatamente à sua busca
                  </h3>
                  <p className="text-xs text-slate-500 mt-1 mb-5">
                    Pode enviar uma Solicitação de Cotação (RFQ) e a nossa equipa na África do Sul e em Maputo encontra para si.
                  </p>
                  <button
                    onClick={() => {
                      setRfqPrefill(searchQuery);
                      setRfqModalOpen(true);
                    }}
                    className="px-6 py-2.5 rounded-full bg-[#e6007a] text-white font-bold text-xs hover:bg-[#c40068] cursor-pointer"
                  >
                    Solicitar Cotação Personalizada (RFQ)
                  </button>
                </div>
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 xl:grid-cols-6 gap-3.5">
                  {filteredProducts.map((product) => (
                    <ProductCard
                      key={product.id}
                      product={product}
                      currency={currency}
                      isFavorite={favorites.includes(product.id)}
                      onToggleFavorite={handleToggleFavorite}
                      onSelectProduct={setSelectedProduct}
                      onVisualSearch={(p) => setSearchQuery(p.tags[0])}
                    />
                  ))}
                </div>
              )}
            </section>
          </>
        )}
      </main>

      <Footer
        onOpenRfq={() => setRfqModalOpen(true)}
        onOpenLogistics={() => setLogisticsModalOpen(true)}
        onOpenSell={() => setSellModalOpen(true)}
      />

      {/* Modals & Drawers */}
      <ProductModal
        product={selectedProduct}
        onClose={() => setSelectedProduct(null)}
        currency={currency}
        selectedLocation={selectedLocation}
        onAddToCart={handleAddToCart}
        onContactSupplier={handleContactSupplier}
        onRequestSample={(p) => {
          setRfqPrefill(`Amostra: ${p.title}`);
          setRfqModalOpen(true);
        }}
      />

      <CartDrawer
        open={cartOpen}
        onClose={() => setCartOpen(false)}
        cart={cart}
        currency={currency}
        selectedLocation={selectedLocation}
        userEmail={userEmail}
        onUpdateQty={handleUpdateCartQty}
        onRemoveItem={handleRemoveCartItem}
        onCheckoutSuccess={handleCheckoutSuccess}
      />

      <LocationModal
        open={locationModalOpen}
        onClose={() => setLocationModalOpen(false)}
        selected={selectedLocation}
        onSelect={setSelectedLocation}
      />

      <CurrencyModal
        open={currencyModalOpen}
        onClose={() => setCurrencyModalOpen(false)}
        currency={currency}
        onSelect={setCurrency}
      />

      <LogisticsCalculatorModal
        open={logisticsModalOpen}
        onClose={() => setLogisticsModalOpen(false)}
        selectedLocation={selectedLocation}
        currency={currency}
      />

      <RfqModal
        open={rfqModalOpen}
        onClose={() => setRfqModalOpen(false)}
        rfqs={rfqs}
        onCreateRfq={handleCreateRfq}
        selectedLocation={selectedLocation}
        prefillProduct={rfqPrefill}
      />

      <OrdersModal
        open={ordersModalOpen}
        onClose={() => setOrdersModalOpen(false)}
        orders={orders}
        currency={currency}
      />

      <MessagesModal
        open={messagesModalOpen}
        onClose={() => setMessagesModalOpen(false)}
        threads={chats}
        activeThreadId={activeThreadId}
        onSelectThread={(id) => {
          setActiveThreadId(id);
          setChats((prev) => prev.map((c) => (c.id === id ? { ...c, unread: 0 } : c)));
        }}
        onSendMessage={handleSendMessage}
      />

      <LensModal
        open={lensModalOpen}
        onClose={() => setLensModalOpen(false)}
        onSearchTerm={(term) => setSearchQuery(term)}
      />

      <SellModal
        open={sellModalOpen}
        onClose={() => setSellModalOpen(false)}
        onProductCreated={(newProd) => setProducts((prev) => [newProd, ...prev])}
      />

      <AuthModal
        open={authModalOpen}
        onClose={() => setAuthModalOpen(false)}
        onAuthSuccess={(user) => {
          localStorage.setItem('lfm_user', JSON.stringify(user));
          setIsLoggedIn(true);
          setUserName(user.name);
          setUserEmail(user.email);
          setUserRole(user.role);
          if (user.role === 'admin') {
            setActiveView('panel');
          }
        }}
      />

      {/* PWA Install App Prompt */}
      {showInstallBanner && installPrompt && (
        <div className="fixed bottom-4 right-4 z-40 bg-white border border-pink-200 shadow-2xl rounded-2xl p-4 max-w-xs flex items-center gap-3">
          <img
            src="/lfm-logo.svg"
            alt="LFM Solutions"
            className="w-10 h-10 rounded-xl object-contain shrink-0"
          />
          <div className="flex-1 min-w-0">
            <div className="text-xs font-extrabold text-slate-900">Instalar App LFM Solutions</div>
            <div className="text-[11px] text-slate-500">Acesso rápido no seu telemóvel</div>
          </div>
          <div className="flex flex-col gap-1">
            <button
              onClick={async () => {
                await installPrompt.prompt?.();
                setShowInstallBanner(false);
              }}
              className="px-3 py-1 rounded-full bg-[#e6007a] text-white text-[11px] font-bold cursor-pointer"
            >
              Instalar
            </button>
            <button
              onClick={() => setShowInstallBanner(false)}
              className="text-[10px] text-slate-400 hover:text-slate-600 cursor-pointer"
            >
              Agora não
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

export default App;
