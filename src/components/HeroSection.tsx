import React from 'react';
import {
  ChevronRight,
  ShieldCheck,
  Ship,
  Smartphone,
  Sun,
  Shirt,
  Factory,
  Speaker,
  Home,
  Sparkles,
  Hammer,
  Car,
  CreditCard,
  FileCheck2,
} from 'lucide-react';
import { CATEGORIES } from '../data/catalog';
import { MozambiqueLocation } from '../types';

interface HeroSectionProps {
  selectedCategory: string | null;
  onSelectCategory: (catId: string | null) => void;
  onQuickSearch: (term: string) => void;
  selectedLocation: MozambiqueLocation;
  onOpenLogisticsCalc: () => void;
  onOpenRfq: () => void;
}

const iconMap: Record<string, React.ReactNode> = {
  Smartphone: <Smartphone className="w-4 h-4" />,
  Sun: <Sun className="w-4 h-4" />,
  Shirt: <Shirt className="w-4 h-4" />,
  Factory: <Factory className="w-4 h-4" />,
  Speaker: <Speaker className="w-4 h-4" />,
  Home: <Home className="w-4 h-4" />,
  Sparkles: <Sparkles className="w-4 h-4" />,
  Hammer: <Hammer className="w-4 h-4" />,
  Car: <Car className="w-4 h-4" />,
};

export const HeroSection: React.FC<HeroSectionProps> = ({
  selectedCategory,
  onSelectCategory,
  onQuickSearch,
  selectedLocation,
  onOpenLogisticsCalc,
  onOpenRfq,
}) => {
  return (
    <section className="max-w-[1440px] mx-auto px-4 lg:px-6 pt-4 pb-2">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-3.5">
        {/* Left Category Sidebar (Matching Screenshot 1) */}
        <aside className="lg:col-span-3 bg-white rounded-2xl border border-slate-200/80 p-3 shadow-sm">
          <div className="flex items-center justify-between px-2.5 py-1.5 mb-1">
            <span className="text-sm font-bold text-[#064e3b]">Categorias para você</span>
            {selectedCategory && (
              <button
                onClick={() => onSelectCategory(null)}
                className="text-xs text-[#059669] hover:underline cursor-pointer"
              >
                Ver todas
              </button>
            )}
          </div>
          <ul className="space-y-0.5">
            {CATEGORIES.map((cat) => {
              const active = selectedCategory === cat.id;
              return (
                <li key={cat.id}>
                  <button
                    onClick={() => onSelectCategory(active ? null : cat.id)}
                    className={`w-full flex items-center justify-between px-2.5 py-2 rounded-xl text-xs sm:text-sm transition cursor-pointer ${
                      active
                        ? 'bg-[#059669] text-white font-semibold'
                        : 'text-slate-700 hover:bg-emerald-50 hover:text-[#059669]'
                    }`}
                  >
                    <span className="flex items-center gap-2.5 truncate">
                      <span className={active ? 'text-white' : 'text-[#059669]'}>
                        {iconMap[cat.iconName]}
                      </span>
                      <span className="truncate">{cat.name}</span>
                    </span>
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 opacity-60" />
                  </button>
                </li>
              );
            })}
          </ul>
        </aside>

        {/* Middle 3 "Mais buscados" Cards (Matching Screenshot 1 & 5) */}
        <div className="lg:col-span-6 grid grid-cols-1 sm:grid-cols-3 gap-3.5">
          <div
            onClick={() => onQuickSearch('Painéis Solares')}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:shadow-md hover:border-[#059669]/40 transition cursor-pointer group"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                Mais buscados
              </span>
              <h3 className="font-bold text-base text-slate-900 mt-0.5">Energia Solar 5kVA</h3>
              <p className="text-xs text-slate-500 mt-0.5">Inversores & Baterias</p>
            </div>
            <div className="mt-4 h-36 rounded-xl overflow-hidden bg-emerald-50">
              <img
                src="https://images.unsplash.com/photo-1509391366360-2e959784a276?auto=format&fit=crop&w=400&q=80"
                alt="Energia Solar"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
          </div>

          <div
            onClick={() => onQuickSearch('Drone')}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:shadow-md hover:border-[#059669]/40 transition cursor-pointer group"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                Mais buscados
              </span>
              <h3 className="font-bold text-base text-slate-900 mt-0.5">Drones & Tech</h3>
              <p className="text-xs text-slate-500 mt-0.5">Câmaras 4K & Acessórios</p>
            </div>
            <div className="mt-4 h-36 rounded-xl overflow-hidden bg-emerald-50">
              <img
                src="https://images.unsplash.com/photo-1507582020474-9a35b7d455d9?auto=format&fit=crop&w=400&q=80"
                alt="Drones"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
          </div>

          <div
            onClick={() => onQuickSearch('Portátil')}
            className="bg-white rounded-2xl border border-slate-200/80 p-4 flex flex-col justify-between hover:shadow-md hover:border-[#059669]/40 transition cursor-pointer group"
          >
            <div>
              <span className="text-[11px] font-bold uppercase tracking-wider text-[#059669]">
                Mais buscados
              </span>
              <h3 className="font-bold text-base text-slate-900 mt-0.5">Portáteis & Gráfica</h3>
              <p className="text-xs text-slate-500 mt-0.5">L8050 & Laptops PT</p>
            </div>
            <div className="mt-4 h-36 rounded-xl overflow-hidden bg-emerald-50">
              <img
                src="https://images.unsplash.com/photo-1496181133206-80ce9b88a853?auto=format&fit=crop&w=400&q=80"
                alt="Portáteis"
                className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
              />
            </div>
          </div>
        </div>

        {/* Right Promo Banner (LFM Solutions Logistics MZ) */}
        <div className="lg:col-span-3 bg-gradient-to-br from-[#064e3b] via-[#047857] to-[#0066ff] rounded-2xl p-5 text-white flex flex-col justify-between shadow-md relative overflow-hidden">
          <div className="absolute -right-8 -top-8 w-32 h-32 rounded-full bg-white/10 blur-xl" />
          <div>
            <span className="inline-flex items-center gap-1.5 bg-white/15 text-emerald-100 text-[11px] font-semibold px-2.5 py-1 rounded-full">
              <Ship className="w-3.5 h-3.5" /> Rota Direta {selectedLocation.port}
            </span>
            <h2 className="text-lg font-extrabold mt-3 leading-snug">
              Importação Segura & Desembaraço Aduaneiro em Moçambique
            </h2>
            <p className="text-xs text-emerald-100/90 mt-2 leading-relaxed">
              Compre em Meticais (MTn) via M-Pesa, e-Mola ou Transferência Bancária. Nós cuidamos do frete e da alfândega.
            </p>
          </div>
          <div className="mt-4 space-y-2">
            <button
              onClick={onOpenLogisticsCalc}
              className="w-full py-2.5 px-4 rounded-full bg-white text-[#059669] font-bold text-xs hover:bg-emerald-50 transition cursor-pointer"
            >
              Calcular Frete para {selectedLocation.city}
            </button>
            <button
              onClick={onOpenRfq}
              className="w-full py-2 px-4 rounded-full bg-white/15 hover:bg-white/25 text-white font-semibold text-xs transition cursor-pointer"
            >
              Pedir Cotação Personalizada (RFQ)
            </button>
          </div>
        </div>
      </div>

      {/* Trust & Mozambique Services Strip */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 mt-3.5">
        <div className="bg-white rounded-xl border border-slate-200/70 px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Garantia Comercial</div>
            <div className="text-[11px] text-slate-500">Proteção do pagamento até entrega</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/70 px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <CreditCard className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Pagamentos Locais MZ</div>
            <div className="text-[11px] text-slate-500">M-Pesa, e-Mola, BIM, BCI & Standard</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/70 px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <Ship className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Frete Consolidado</div>
            <div className="text-[11px] text-slate-500">Contentores p/ Maputo, Beira e Nacala</div>
          </div>
        </div>

        <div className="bg-white rounded-xl border border-slate-200/70 px-4 py-3 flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-emerald-50 text-[#059669] flex items-center justify-center shrink-0">
            <FileCheck2 className="w-5 h-5" />
          </div>
          <div>
            <div className="text-xs font-bold text-slate-900">Desembaraço Aduaneiro</div>
            <div className="text-[11px] text-slate-500">Tratamos de toda documentação AT</div>
          </div>
        </div>
      </div>
    </section>
  );
};
