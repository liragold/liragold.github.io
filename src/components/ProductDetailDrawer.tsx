import { X } from 'lucide-react';
import { FranchiseHub, JewelleryProduct } from '../types';
import {
  computeProductPrice,
  formatINR,
  getJewellerySpecs,
  tierDisplayLabel,
} from '../data/catalog';

interface ProductDetailDrawerProps {
  product: JewelleryProduct | null;
  selectedHub: FranchiseHub | null;
  isSignedIn: boolean;
  onClose: () => void;
  onAddToBag: (product: JewelleryProduct) => void;
  onChangeHub: () => void;
}

export function ProductDetailDrawer({
  product,
  selectedHub,
  isSignedIn,
  onClose,
  onAddToBag,
  onChangeHub,
}: ProductDetailDrawerProps) {
  if (!product) return null;
  const price = computeProductPrice(product);
  const dailyCapAdded = price.dailyCapAdded;
  const specs = getJewellerySpecs(product);

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label={product.name}
    >
      <div
        className="w-full max-w-xl bg-[#faf8f4] h-full overflow-y-auto border-l border-[#e4ddd0] flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="sticky top-0 z-10 bg-[#faf8f4] border-b border-[#e4ddd0] px-6 py-4 flex items-center justify-between">
            <span className="text-xs text-[#5c564b] font-mono">{product.sku}</span>
            <button
              onClick={onClose}
              aria-label="Close product details"
              className="p-2 text-[#5c564b] hover:text-[#1c1a17] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="bg-gradient-to-b from-[#fbf7ef] via-[#f4ecdd] to-[#fbf7ef] border-b border-[#e4ddd0] px-6 py-6 space-y-4">
            <div className="text-center space-y-0.5">
              <p className="font-display text-2xl tracking-[0.28em] uppercase text-[#8c661c]">
                Lira Gold
              </p>
              <p className="text-[10px] tracking-[0.22em] uppercase text-[#6e6454]">
                BIS Hallmarked Atelier
              </p>
            </div>
            <div className="aspect-square max-w-[360px] mx-auto w-full bg-[#f2efe9] overflow-hidden border border-[#e0d6c3] shadow-xs">
              {product.image ? (
                <img
                  src={product.image}
                  alt={product.name}
                  referrerPolicy="no-referrer"
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex flex-col items-center justify-center p-8 text-center bg-gradient-to-br from-[#f2efe9] to-[#e7e0d2]">
                  <span className="font-display text-4xl text-[#8c661c]">{product.purity}</span>
                  <span className="text-xs text-[#5c564b] mt-2">{product.hallmark}</span>
                </div>
              )}
            </div>
            <div className="text-center font-mono text-xs text-[#5c4f3a] tabular-nums space-y-0.5">
              <p>P - {specs.purityCode} | GW - {specs.gw} g</p>
              <p>SW - {specs.sw} g | NW - {specs.nw} g</p>
            </div>
          </div>

          <div className="p-6 md:p-8 space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-[#5c564b]">
                {product.categoryLabel} · {product.purity} · {product.hallmark}
              </p>
              <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
                {product.name}
              </h2>
              <p className="font-mono text-2xl font-semibold tabular-nums text-[#1c1a17]">
                {formatINR(price.finalPrice)}
                <span className="text-xs font-sans font-normal text-[#5c564b] ml-2">
                  incl. 3% GST
                </span>
              </p>
            </div>

            <p className="text-sm leading-relaxed text-[#5c564b]">{product.description}</p>

            {/* Partner Plan Benefit (visible only after login) */}
            {isSignedIn && (
              <div className="bg-white border border-[#e4ddd0] p-5 space-y-3">
                <p className="text-xs font-semibold text-[#8c661c]">
                  Member Plan Benefit (2× Making Cap · Zero-Loss Pool)
                </p>
                <div className="grid grid-cols-3 gap-4 text-left">
                  <div>
                    <p className="text-xs text-[#5c564b]">Life Cap (2× Making)</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-[#1c1a17]">
                      +{formatINR(price.capAdded)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5c564b]">Daily Cap (10%)</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-[#8c661c]">
                      +{formatINR(dailyCapAdded)}
                    </p>
                  </div>
                  <div>
                    <p className="text-xs text-[#5c564b]">Making BV (100%)</p>
                    <p className="font-mono text-base font-semibold tabular-nums text-[#1c1a17]">
                      {formatINR(price.bvValue)}
                    </p>
                  </div>
                </div>
                <p className="text-[11px] text-[#5c564b] pt-1 border-t border-[#e4ddd0]">
                  {formatINR(price.dailyPoolContribution)} goes to Daily Net Making Pool (50%) · Raw gold value is untouched.
                </p>
              </div>
            )}

            {/* Price Breakdown */}
            <div className="space-y-2.5 text-sm border-t border-[#e4ddd0] pt-5">
              <div className="flex justify-between text-[#5c564b]">
                <span>Net Metal ({product.netWeightG}g × {formatINR(product.metalRatePerG)}/g)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(price.metalValue)}</span>
              </div>
              <div className="flex justify-between text-[#5c564b]">
                <span>Making Charge ({product.makingChargePct}%)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(price.makingCharge)}</span>
              </div>
              <div className="flex justify-between text-[#5c564b]">
                <span>GST (3%)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(price.gstAmount)}</span>
              </div>
              <div className="flex justify-between pt-2 border-t border-[#e4ddd0] font-semibold text-[#1c1a17]">
                <span>Total Payable</span>
                <span className="font-mono tabular-nums">{formatINR(price.finalPrice)}</span>
              </div>
            </div>

            {/* Specifications */}
            <div className="space-y-1.5 text-xs text-[#5c564b] border-t border-[#e4ddd0] pt-5">
              <p>Gross Weight: {specs.gw}g · Stone Weight: {specs.sw}g · Net Weight: {specs.nw}g</p>
              <p>Dimensions: {product.dimensions}</p>
            </div>

            {/* Selected Hub */}
            <div className="flex items-center justify-between gap-4 border-t border-[#e4ddd0] pt-5">
              <div className="min-w-0">
                <p className="text-xs text-[#5c564b]">Franchise Delivery Hub</p>
                <p className="text-sm font-medium text-[#1c1a17] truncate">
                  {selectedHub
                    ? `${selectedHub.name} (${tierDisplayLabel(selectedHub.tier)})`
                    : 'Select a hub at checkout'}
                </p>
              </div>
              <button
                onClick={onChangeHub}
                className="text-xs font-medium text-[#8c661c] hover:underline whitespace-nowrap shrink-0 cursor-pointer"
              >
                Change Hub
              </button>
            </div>
          </div>
        </div>

        <div className="sticky bottom-0 bg-[#faf8f4] border-t border-[#e4ddd0] p-6">
          <button
            onClick={() => {
              onAddToBag(product);
              onClose();
            }}
            className="w-full py-3.5 px-6 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] transition-colors cursor-pointer"
          >
            Add to Bag — {formatINR(price.finalPrice)}
          </button>
        </div>
      </div>
    </div>
  );
}
