import React from 'react';
import { Heart, ScanSearch, Check, ShieldCheck } from 'lucide-react';
import { CurrencyCode, Product } from '../types';
import { formatPrice } from '../data/catalog';

interface ProductCardProps {
  product: Product;
  currency: CurrencyCode;
  isFavorite: boolean;
  onToggleFavorite: (id: string) => void;
  onSelectProduct: (product: Product) => void;
  onVisualSearch: (product: Product) => void;
}

export const ProductCard: React.FC<ProductCardProps> = ({
  product,
  currency,
  isFavorite,
  onToggleFavorite,
  onSelectProduct,
  onVisualSearch,
}) => {
  return (
    <div
      onClick={() => onSelectProduct(product)}
      className="bg-white rounded-2xl border border-slate-200/80 overflow-hidden hover:shadow-lg hover:border-[#059669]/40 transition group cursor-pointer flex flex-col justify-between"
    >
      <div>
        {/* Image Container */}
        <div className="relative aspect-square bg-slate-100 overflow-hidden">
          <img
            src={product.image}
            alt={product.title}
            loading="lazy"
            className="w-full h-full object-cover group-hover:scale-105 transition duration-300"
          />

          {/* Top-left Ready in MZ badge */}
          {product.readyToShipMz && (
            <span className="absolute top-2.5 left-2.5 bg-[#059669] text-white text-[10px] font-bold px-2 py-0.5 rounded-md shadow-sm">
              Stock MZ / Envio Rápido
            </span>
          )}

          {/* Favorite Heart */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onToggleFavorite(product.id);
            }}
            aria-label="Favoritar produto"
            className={`absolute top-2.5 right-2.5 w-8 h-8 rounded-full flex items-center justify-center transition shadow-sm cursor-pointer ${
              isFavorite
                ? 'bg-rose-500 text-white'
                : 'bg-white/90 text-slate-500 hover:text-rose-500'
            }`}
          >
            <Heart className={`w-4 h-4 ${isFavorite ? 'fill-current' : ''}`} />
          </button>

          {/* Bottom-left Lens Visual Search Button (Matching Screenshot 1 & 4) */}
          <button
            onClick={(e) => {
              e.stopPropagation();
              onVisualSearch(product);
            }}
            title="Buscar produtos similares (Solutions Lens)"
            className="absolute bottom-2.5 left-2.5 w-8 h-8 rounded-full bg-white/95 hover:bg-[#059669] hover:text-white text-slate-700 flex items-center justify-center shadow-md transition cursor-pointer"
          >
            <ScanSearch className="w-4 h-4" />
          </button>
        </div>

        {/* Card Body */}
        <div className="p-3">
          {/* Badges row (SALE, CE, Eco) */}
          {(product.isSale || product.hasCeBadge || product.hasEcoBadge) && (
            <div className="flex items-center gap-1.5 mb-1.5">
              {product.isSale && (
                <span className="bg-rose-600 text-white text-[10px] font-extrabold px-1.5 py-0.5 rounded">
                  SALE
                </span>
              )}
              {product.hasEcoBadge && (
                <span className="bg-emerald-50 text-emerald-700 border border-emerald-200 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  ECO
                </span>
              )}
              {product.hasCeBadge && (
                <span className="bg-slate-100 text-slate-700 text-[10px] font-bold px-1.5 py-0.5 rounded">
                  CE
                </span>
              )}
            </div>
          )}

          {/* Product Title */}
          <h3 className="text-xs sm:text-[13px] font-medium text-slate-800 line-clamp-2 leading-snug min-h-[2.3rem] group-hover:text-[#059669] transition">
            {product.title}
          </h3>

          {/* Repurchase Rate (Matching Screenshot 4) */}
          <div className="flex items-center gap-1 text-[11px] text-slate-500 mt-1.5">
            <Check className="w-3 h-3 text-[#059669]" />
            <span>Taxa de recompra: {product.repurchaseRate}%</span>
          </div>

          {/* Price Range in MZN */}
          <div className="mt-1.5 text-sm sm:text-[15px] font-extrabold text-slate-900 leading-tight">
            {formatPrice(product.minPriceMzn, currency)}
            {product.maxPriceMzn > product.minPriceMzn && (
              <span className="text-xs font-bold text-slate-700">
                {' '}
                - {formatPrice(product.maxPriceMzn, currency)}
              </span>
            )}
          </div>

          {/* MOQ & Sold Count */}
          <div className="text-[11px] text-slate-500 mt-1">
            MOQ: {product.moq} {product.moqUnit} · {product.soldCount} vendidos
          </div>
        </div>
      </div>

      {/* Supplier Footer */}
      <div className="px-3 pb-3 pt-1.5 border-t border-slate-100 flex items-center justify-between text-[11px] text-slate-500">
        <div className="flex items-center gap-1.5">
          {product.verified && (
            <span className="inline-flex items-center gap-0.5 font-extrabold text-[#059669]">
              <ShieldCheck className="w-3.5 h-3.5" />
              Verified
            </span>
          )}
          <span>· {product.supplierYears} anos</span>
        </div>
        <span className="font-semibold text-slate-600">{product.originCountry}</span>
      </div>
    </div>
  );
};
