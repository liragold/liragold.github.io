import { useMemo, useState } from 'react';
import { ArrowRight } from 'lucide-react';
import { JewelleryProduct, MetalCategory, StoreCategoryFilter } from '../types';
import {
  METAL_RATES,
  PRODUCTS,
  STORE_CATEGORY_FILTERS,
  computeProductPrice,
  formatINR,
  getJewellerySpecs,
  matchesStoreCategory,
} from '../data/catalog';

interface StoreViewProps {
  onOpenProduct: (product: JewelleryProduct) => void;
  onAddToBag: (product: JewelleryProduct) => void;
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
  onNavigateFranchise,
}: StoreViewProps) {
  const [category, setCategory] = useState<MetalCategory>('all');
  const [styleFilter, setStyleFilter] = useState<StoreCategoryFilter>('all');
  const heroProduct = PRODUCTS[0];

  const filteredProducts = useMemo(() => {
    return PRODUCTS.filter((p) => {
      const metalOk = category === 'all' || p.category === category;
      const styleOk = matchesStoreCategory(p, styleFilter);
      return metalOk && styleOk;
    });
  }, [category, styleFilter]);

  const categoryCounts = useMemo(() => {
    const counts: Record<StoreCategoryFilter, number> = {
      all: PRODUCTS.length,
      korean: 0,
      ring_men: 0,
      ring_women: 0,
      chain_men: 0,
      chain_women: 0,
      bracelet_kangan: 0,
      earring_nosepin: 0,
      silver_payal: 0,
      silver_essentials: 0,
    };
    for (const item of STORE_CATEGORY_FILTERS) {
      if (item.key === 'all') continue;
      counts[item.key] = PRODUCTS.filter((p) => matchesStoreCategory(p, item.key)).length;
    }
    return counts;
  }, []);

  return (
    <div className="space-y-20 pb-20">
      {/* Section 1: Campaign Hero (pure luxury jewellery e-commerce) */}
      <section className="max-w-[1200px] mx-auto px-6 pt-10 md:pt-14">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-stretch">
          <div className="lg:col-span-6 flex flex-col justify-between py-2 lg:py-6 gap-8">
            <div className="space-y-5">
              <p className="text-xs text-[#5c564b] tracking-wide">
                9K–22K BIS Hallmarked Gold · 925 Sterling Silver · Insured Vault Delivery
              </p>
              <h1 className="font-display text-[clamp(2.5rem,4.4vw,4rem)] font-semibold leading-[1.06] text-[#1c1a17]">
                Timeless Gold &amp; Silver Crafted for Lasting Value
              </h1>
              <p className="text-[15px] leading-relaxed text-[#5c564b] max-w-lg">
                Explore hallmarked bridal heritage sets, everyday essentials, and our minimalist Korean-style gold collection—priced transparently with exact net weight, flat 29% making charge, and 3% GST.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-4">
              <a
                href="#collection"
                onClick={() => setStyleFilter('all')}
                className="px-6 py-3 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] transition-colors whitespace-nowrap"
              >
                Shop Collection
              </a>
              <button
                onClick={() => {
                  setCategory('all');
                  setStyleFilter('korean');
                  document.getElementById('collection')?.scrollIntoView({ behavior: 'smooth' });
                }}
                className="inline-flex items-center gap-2 px-5 py-3 text-sm font-medium text-[#1c1a17] border border-[#cfc5b3] hover:bg-[#f2efe9] transition-colors whitespace-nowrap cursor-pointer"
              >
                Explore Korean Edit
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

        {/* Full-width 4-col purity & service trust strip */}
        <div className="grid grid-cols-2 lg:grid-cols-4 border-y border-[#e4ddd0] divide-y lg:divide-y-0 lg:divide-x divide-[#e4ddd0] mt-10 bg-white">
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Reference Metal Rates (per g)</p>
            <p className="font-mono text-xs font-semibold tabular-nums text-[#1c1a17]">
              9K {formatINR(METAL_RATES.gold9k)} · 18K {formatINR(METAL_RATES.gold18k)} · 22K {formatINR(METAL_RATES.gold22k)} · 925 {formatINR(METAL_RATES.silver925)}
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Purity Certification</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#8c661c]">
              100% BIS HUID Hallmarked
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Transparent Billing</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#1c1a17]">
              Flat 29% Making · 3% GST
            </p>
          </div>
          <div className="p-5 space-y-1">
            <p className="text-xs text-[#5c564b]">Verified Handover</p>
            <p className="font-mono text-sm font-semibold tabular-nums text-[#1c1a17]">
              0% UPI QR · 6-Digit Code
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

        {/* Category / Style Tabs (Korean Style, Ring Male/Female, Chain Male/Female, etc.) */}
        <div className="flex items-center gap-1 border-b border-[#e4ddd0] overflow-x-auto pb-px">
          {STORE_CATEGORY_FILTERS.map((tab) => {
            const active = styleFilter === tab.key;
            return (
              <button
                key={tab.key}
                onClick={() => setStyleFilter(tab.key)}
                className={`px-3.5 py-2.5 text-xs font-medium whitespace-nowrap shrink-0 border-b-2 transition-colors cursor-pointer ${
                  active
                    ? 'border-[#8c661c] text-[#1c1a17] bg-white'
                    : 'border-transparent text-[#5c564b] hover:text-[#1c1a17]'
                }`}
              >
                {tab.label} ({categoryCounts[tab.key]})
              </button>
            );
          })}
        </div>

        {filteredProducts.length === 0 ? (
          <div className="bg-white border border-[#e4ddd0] p-12 text-center space-y-3">
            <p className="text-sm text-[#5c564b]">
              No jewellery items match the selected metal and category combination.
            </p>
            <button
              onClick={() => {
                setCategory('all');
                setStyleFilter('all');
              }}
              className="px-4 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] cursor-pointer"
            >
              Reset Filters
            </button>
          </div>
        ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
          {filteredProducts.map((product) => {
            const price = computeProductPrice(product);
            const specs = getJewellerySpecs(product);
            return (
              <article
                key={product.id}
                className="flex flex-col bg-white border border-[#e4ddd0] transition-transform duration-200 ease-settle hover:-translate-y-0.5"
              >
                <div
                  className="bg-gradient-to-b from-[#fbf7ef] via-[#f6efe2] to-[#fbf7ef] px-4 pt-3 pb-3 border-b border-[#e4ddd0] cursor-pointer space-y-2.5 group"
                  onClick={() => onOpenProduct(product)}
                >
                  <p className="text-center font-display text-[13px] tracking-[0.26em] uppercase text-[#8c661c]">
                    Lira Gold
                  </p>
                  <div className="aspect-[4/3] w-full bg-[#f2efe9] overflow-hidden border border-[#e7dfd0]">
                    {product.image ? (
                      <img
                        src={product.image}
                        alt={product.name}
                        referrerPolicy="no-referrer"
                        className="w-full h-full object-cover transition-transform duration-500 ease-settle group-hover:scale-[1.03]"
                      />
                    ) : (
                      <AtelierMotif motif={product.motif} />
                    )}
                  </div>
                  <p className="text-center font-mono text-[10px] tracking-[0.04em] text-[#5c564b] tabular-nums whitespace-nowrap overflow-hidden text-ellipsis">
                    P-{specs.purityCode} | GW-{specs.gw}g | SW-{specs.sw}g | NW-{specs.nw}g
                  </p>
                </div>
                <div className="p-5 flex flex-col flex-1 justify-between gap-4">
                  <div className="space-y-1.5">
                    <p className="text-xs text-[#5c564b]">
                      {product.categoryLabel}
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
                      {product.hallmark} · Flat {product.makingChargePct}% Making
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
        )}
      </section>

      {/* Section 3: Craftsmanship Promise & Showroom Delivery */}
      <section className="max-w-[1200px] mx-auto px-6">
        <div className="grid grid-cols-1 lg:grid-cols-2 border border-[#e4ddd0] bg-white divide-y lg:divide-y-0 lg:divide-x divide-[#e4ddd0]">
          <div className="p-8 md:p-10 space-y-5 flex flex-col justify-between">
            <div className="space-y-3">
              <p className="text-xs text-[#8c661c] font-medium">Assayed Purity · Full Price Breakup</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1c1a17]">
                Hallmarked Jewellery With Complete Weight Transparency
              </h2>
              <p className="text-sm leading-relaxed text-[#5c564b]">
                Every gold ornament is BIS HUID hallmarked and every silver piece is 925 assayed. Net weight, metal rate, flat 29% making charge, and 3% GST are clearly itemized before you place your order.
              </p>
            </div>
            <a
              href="#collection"
              onClick={() => {
                setCategory('all');
                setStyleFilter('all');
              }}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors cursor-pointer"
            >
              Shop Full Collection
              <ArrowRight className="w-4 h-4" />
            </a>
          </div>

          <div className="p-8 md:p-10 space-y-5 flex flex-col justify-between bg-[#faf8f4]">
            <div className="space-y-3">
              <p className="text-xs text-[#8c661c] font-medium">Authorized Studios &amp; Pickup Hubs</p>
              <h2 className="font-display text-3xl md:text-4xl font-semibold text-[#1c1a17]">
                Inspect Purity &amp; Weight Before Handover
              </h2>
              <p className="text-sm leading-relaxed text-[#5c564b]">
                Collect your sealed jewellery parcel from your nearest authorized Lira Gold pickup studio or verify delivery with your private 6-digit handover code—zero payment gateway fee on direct UPI QR.
              </p>
            </div>
            <button
              onClick={onNavigateFranchise}
              className="self-start inline-flex items-center gap-2 px-5 py-2.5 text-sm font-medium border border-[#cfc5b3] text-[#1c1a17] bg-white hover:bg-[#f2efe9] transition-colors cursor-pointer"
            >
              Browse Pickup Hubs
              <ArrowRight className="w-4 h-4" />
            </button>
          </div>
        </div>
      </section>
    </div>
  );
}
