import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { JewelleryProduct, MetalCategory } from '../types';
import {
  METAL_RATES,
  PRODUCTS,
  computeProductPrice,
  formatINR,
} from '../data/catalog';

interface StoreViewProps {
  onOpenProduct: (product: JewelleryProduct) => void;
  onAddToBag: (product: JewelleryProduct) => void;
  onNavigatePlan: () => void;
  onNavigateFranchise: () => void;
}

function AtelierMotif({ motif }: { motif?: string }) {
  return (
    <div className="w-full h-full bg-gradient-to-br from-[#f5f1e8] via-[#eee8da] to-[#e4dac5] flex flex-col items-center justify-center p-6 text-center">
      <svg
        width="64"
        height="64"
        viewBox="0 0 64 64"
        fill="none"
        className="text-[#8c661c] opacity-80"
        aria-hidden="true"
      >
        {(motif === 'ring' || !motif) && (
          <>
            <circle cx="32" cy="36" r="16" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="32" cy="36" r="11" stroke="currentColor" strokeWidth="1" />
            <path d="M27 16L32 10L37 16L32 21L27 16Z" stroke="currentColor" strokeWidth="1.5" />
          </>
        )}
        {motif === 'chain' && (
          <>
            <ellipse cx="22" cy="32" rx="10" ry="6" transform="rotate(-30 22 32)" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="32" cy="32" rx="10" ry="6" transform="rotate(30 32 32)" stroke="currentColor" strokeWidth="1.5" />
            <ellipse cx="42" cy="32" rx="10" ry="6" transform="rotate(-30 42 32)" stroke="currentColor" strokeWidth="1.5" />
          </>
        )}
        {motif === 'bangle' && (
          <>
            <circle cx="28" cy="32" r="15" stroke="currentColor" strokeWidth="2" />
            <circle cx="36" cy="32" r="15" stroke="currentColor" strokeWidth="1.2" opacity="0.7" />
          </>
        )}
        {motif === 'bracelet' && (
          <>
            <ellipse cx="32" cy="32" rx="20" ry="11" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="18" cy="28" r="2.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="32" cy="43" r="2.5" stroke="currentColor" strokeWidth="1.2" />
            <circle cx="46" cy="28" r="2.5" stroke="currentColor" strokeWidth="1.2" />
          </>
        )}
        {motif === 'watch' && (
          <>
            <rect x="26" y="10" width="12" height="10" stroke="currentColor" strokeWidth="1.3" />
            <rect x="26" y="44" width="12" height="10" stroke="currentColor" strokeWidth="1.3" />
            <circle cx="32" cy="32" r="13" stroke="currentColor" strokeWidth="1.6" />
            <path d="M32 24V32L37 35" stroke="currentColor" strokeWidth="1.4" />
          </>
        )}
        {motif === 'coin' && (
          <>
            <circle cx="32" cy="32" r="20" stroke="currentColor" strokeWidth="1.5" />
            <circle cx="32" cy="32" r="15" stroke="currentColor" strokeWidth="1" strokeDasharray="2 2" />
            <path d="M32 20L36 30L32 42L28 30L32 20Z" stroke="currentColor" strokeWidth="1.4" />
          </>
        )}
      </svg>
      <p className="font-display text-lg text-[#1c1a17] mt-3">Atelier Archive Piece</p>
    </div>
  );
}

export function StoreView({
  onOpenProduct,
  onAddToBag,
  onNavigatePlan,
  onNavigateFranchise,
}: StoreViewProps) {
  const [category, setCategory] = useState<MetalCategory>('all');
  const heroProduct = PRODUCTS[0];

  const filteredProducts = useMemo(() => {
    if (category === 'all') return PRODUCTS;
    return PRODUCTS.filter((p) => p.category === category);
  }, [category]);

  return (
    <div className="space-y-20 pb-20">
      {/* Section 1: Campaign Hero (balanced 2-col items-stretch) */}
      <section className="max-w-[1200px] mx-auto px-6 pt-10 md:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-6 gap-8">
            <div className="space-y-5">
              <p className="text-xs text-[#5c564b] tracking-wide">
                9K to 22K Hallmarked Gold · 925 Sterling Silver · 0% Gateway Dynamic UPI QR
              </p>
              <h1 className="font-display text-[clamp(2.5rem,4.4vw,4rem)] font-semibold leading-[1.06] text-[#1c1a17]">
                Timeless Gold &amp; Silver Crafted for Lasting Value
              </h1>
              <p className="text-[15px] leading-relaxed text-[#5c564b] max-w-lg">
                Shop 9K–22K BIS-hallmarked gold and 925 sterling silver with Flat 29% making, zero payment gateway fee via Company Dynamic UPI QR, and 6-digit code franchise delivery. Every order activates a 2× Making Lifetime Cap funded purely from a zero-loss 50% Net Making Daily Pool.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                className="px-6 py-3 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] transition-colors whitespace-nowrap"
              >
                Explore Collection
              </a>
              <button
                onClick={onNavigatePlan}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1c1a17] border border-[#cfc5b3] hover:bg-[#f2efe9] transition-colors whitespace-nowrap cursor-pointer"
              >
                View Direct &amp; Team Matching Plan
                <ArrowRight className="w-4 h-4" />
              </button>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div
              className="aspect-[4/3] lg:aspect-auto lg:h-full min-h-[340px] bg-[#f2efe9] border border-[#e4ddd0] overflow-hidden relative cursor-pointer group"
              onClick={() => onOpenProduct(heroProduct)}
            >
              <img
                src={heroProduct.image}
                alt={heroProduct.name}
                referrerPolicy="no-referrer"
                className="w-full h-full object-cover transition-transform duration-500 ease-settle group-hover:scale-[1.02]"
              />
              <div className="absolute inset-x-0 bottom-0 bg-gradient-to-t from-black/75 via-black/30 to-transparent p-6 flex items-end justify-between gap-4">
                <div>
                  <p className="text-xs text-[#e9dfcb]">{heroProduct.purity} · {heroProduct.netWeightG}g Net</p>
                  <p className="font-display text-2xl font-semibold text-white">
                    {heroProduct.name}
                  </p>
                </div>
                <span className="font-mono text-sm text-white tabular-nums whitespace-nowrap shrink-0">
                  {formatINR(computeProductPrice(heroProduct).finalPrice)}
                </span>
              </div>
            </div>
          </div>
        </div>

        {/* Full-width 4-col rates & plan strip below hero */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#e4ddd0] divide-y lg:divide-y-0 lg:divide-x divide-[#e4ddd0] mt-10 bg-white">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Reference Metal Rates (per g)</p>
            <p className="font-mono text-xs font-semibold tabular-nums text-[#1c1a17]">
              9K {formatINR(METAL_RATES.gold9k)} · 18K {formatINR(METAL_RATES.gold18k)} · 22K {formatINR(METAL_RATES.gold22k)} · 925 {formatINR(METAL_RATES.silver925)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Lifetime Cap (Finalized)</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#8c661c]">
              2× Making Charge
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Daily Cap &amp; Making BV</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#1c1a17]">
              10% Daily · 100% Making BV
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Zero-Loss Pool &amp; Payment</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#1c1a17]">
              50% Net Making · 0% UPI QR
            </p>
          </div>
        </div>
      </section>

      {/* Section 2: Featured Collection Grid */}
      <section id="collection" className="max-w-[1200px] mx-auto px-6 space-y-8 scroll-mt-24">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4 border-b border-[#e4ddd0] pb-6">
          <div className="space-y-1">
            <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1c1a17]">
              Curated Gold &amp; Silver Collection
            </h2>
            <p className="text-sm text-[#5c564b]">
              Transparent net weight, making charges, and 3% GST shown before checkout.
            </p>
          </div>
          <div className="flex items-center gap-1 p-1 bg-[#f2efe9] border border-[#e4ddd0] self-start">
            {(
              [
                ['all', 'All'],
                ['gold_9_18k', '9K–18K Gold'],
                ['gold_22k', '22K Gold'],
                ['silver_925', '925 Silver'],
              ] as [MetalCategory, string][]
            ).map(([key, label]) => (
              <button
                key={key}
                onClick={() => setCategory(key)}
                className={`px-3 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
                  category === key
                    ? 'bg-white text-[#1c1a17] shadow-xs'
                    : 'text-[#5c564b] hover:text-[#1c1a17]'
                }`}
              >
                {label}
              </button>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {filteredProducts.map((product) => {
            const price = computeProductPrice(product);
            return (
              <article
                key={product.id}
                className="flex flex-col bg-white border border-[#e4ddd0] transition-transform duration-200 ease-settle hover:-translate-y-0.5"
              >
                <div
                  className="aspect-[4/3] w-full bg-[#f2efe9] overflow-hidden cursor-pointer border-b border-[#e4ddd0]"
                  onClick={() => onOpenProduct(product)}
                >
                  {product.image ? (
                    <img
                      src={product.image}
                      alt={product.name}
                      referrerPolicy="no-referrer"
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <AtelierMotif motif={product.motif} />
                  )}
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#5c564b]">
                      {product.categoryLabel} · {product.netWeightG}g Net
                      {product.gender ? ` · ${product.gender}` : ''}
                      {product.tag ? ` · ${product.tag}` : ''}
                    </p>
                    <button
                      onClick={() => onOpenProduct(product)}
                      className="text-left block w-full cursor-pointer"
                    >
                      <h3 className="text-[17px] font-semibold text-[#1c1a17] hover:text-[#8c661c] transition-colors">
                        {product.name}
                      </h3>
                    </button>
                    <p className="text-xs text-[#8c661c]">
                      Activates {formatINR(price.capAdded)} Cap (2× Making)
                    </p>
                  </div>
                  <div className="flex items-center justify-between pt-3 border-t border-[#e4ddd0]">
                    <span className="font-mono text-[15px] font-semibold tabular-nums text-[#1c1a17]">
                      {formatINR(price.finalPrice)}
                    </span>
                    <button
                      onClick={() => onAddToBag(product)}
                      className="px-3.5 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors whitespace-nowrap cursor-pointer"
                    >
                      Add to Bag
                    </button>
                  </div>
                </div>
              </article>
            );
          })}
        </div>
      </section>

      {/* Section 3: Partner Plan & Franchise Architecture Summary */}
      <section className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[#e4ddd0] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#e4ddd0]">
          <div className="p-8 md:p-10 space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-xs text-[#8c661c] font-medium">2× Making Cap · 50% Net Making Pool</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1c1a17]">
                Zero-Loss Plan Funded Only From Net Making Margin
              </h2>
              <p className="text-sm leading-relaxed text-[#5c564b]">
                Raw gold value is never touched. Every Flat 29% making charge unlocks 100% Making BV and a 2× Making Lifetime Cap (10% daily cap), paid strictly out of a 50% Net Making Daily Pool (20% Direct + 80% 20-Level Weighted Team Matching).
              </p>
            </div>
            <button
              onClick={onNavigatePlan}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors cursor-pointer"
            >
              Open Full Plan &amp; Calculator
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>

          <div className="p-8 md:p-10 space-y-5 flex flex-col justify-between bg-[#faf8f4]">
            <div className="space-y-3">
              <p className="text-xs text-[#8c661c] font-medium">Single Direct Franchise Model</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1c1a17]">
                Company to Franchise to Customer — Zero Middlemen
              </h2>
              <p className="text-sm leading-relaxed text-[#5c564b]">
                One simple franchise model receives BIS hallmarked stock directly from the company vault and delivers straight to customers, keeping costs controlled with a flat 2.0% commission, ₹150 delivery share, and 50% BV pairing.
              </p>
            </div>
            <button
              onClick={onNavigateFranchise}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#cfc5b3] text-[#1c1a17] bg-white hover:bg-[#f2efe9] transition-colors cursor-pointer"
            >
              Browse Hubs &amp; Apply
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
