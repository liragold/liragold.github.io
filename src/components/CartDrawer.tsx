import { useState } from 'react';
import { Minus, Plus, Trash2, X, CheckCircle2 } from 'lucide-react';
import { CartItem, FranchiseHub, OrderRecord, UserProfile } from '../types';
import {
  computeProductPrice,
  DAILY_CAP_PCT,
  formatINR,
  tierDisplayLabel,
} from '../data/catalog';

interface CartDrawerProps {
  open: boolean;
  items: CartItem[];
  hubs: FranchiseHub[];
  selectedHubId: string;
  onSelectHub: (hubId: string) => void;
  onClose: () => void;
  onUpdateQty: (productId: string, delta: number) => void;
  onRemoveItem: (productId: string) => void;
  isSignedIn: boolean;
  userProfile: UserProfile | null;
  onSignIn: () => Promise<void>;
  onPlaceOrder: (payload: {
    customerName: string;
    phone: string;
    address: string;
    city: string;
    pincode: string;
    hubId: string;
    paymentMethod: 'cod_hub' | 'upi_verified' | 'gateway_online';
    sponsorCode: string;
    placementLeg: 'left' | 'right';
    paymentRef?: string;
  }) => Promise<OrderRecord>;
  onViewOrders: () => void;
}

export function CartDrawer({
  open,
  items,
  hubs,
  selectedHubId,
  onSelectHub,
  onClose,
  onUpdateQty,
  onRemoveItem,
  isSignedIn,
  userProfile,
  onSignIn,
  onPlaceOrder,
  onViewOrders,
}: CartDrawerProps) {
  const [step, setStep] = useState<'bag' | 'checkout' | 'confirmed'>('bag');
  const [customerName, setCustomerName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState('');
  const [address, setAddress] = useState('');
  const [city, setCity] = useState('');
  const [pincode, setPincode] = useState('');
  const [paymentMethod, setPaymentMethod] = useState<'cod_hub' | 'upi_verified' | 'gateway_online'>('upi_verified');
  const [paymentRef, setPaymentRef] = useState('');
  const [sponsorCode, setSponsorCode] = useState(userProfile?.sponsorCode || '');
  const [placementLeg, setPlacementLeg] = useState<'left' | 'right'>(userProfile?.placementLeg || 'left');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [confirmedOrder, setConfirmedOrder] = useState<OrderRecord | null>(null);

  if (!open) return null;

  const totals = items.reduce(
    (acc, item) => {
      const p = computeProductPrice(item.product);
      acc.subtotal += p.preTaxPrice * item.quantity;
      acc.making += p.makingCharge * item.quantity;
      acc.capAdded += p.capAdded * item.quantity;
      acc.dailyCap += p.dailyCapAdded * item.quantity;
      acc.gst += p.gstAmount * item.quantity;
      acc.bv += p.bvValue * item.quantity;
      return acc;
    },
    { subtotal: 0, making: 0, capAdded: 0, dailyCap: 0, gst: 0, bv: 0 }
  );

  const deliveryFee = totals.subtotal >= 25000 || items.length === 0 ? 0 : 250;
  const grandTotal = totals.subtotal + totals.gst + deliveryFee;
  const activeHub = hubs.find((h) => h.hubId === selectedHubId) || hubs[0];

  const handleCheckoutSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    if (!isSignedIn) {
      setError('Please sign in with Google to confirm your order and activate your capping limit.');
      return;
    }
    const cleanName = customerName.trim();
    const cleanPhone = phone.trim();
    const cleanAddress = address.trim();
    const cleanCity = city.trim();
    const cleanPin = pincode.trim();

    if (cleanName.length < 2 || cleanPhone.length < 6 || cleanAddress.length < 4 || cleanCity.length < 2 || cleanPin.length < 4) {
      setError('Please fill in valid name, phone, address, city, and pincode.');
      return;
    }
    if (!activeHub) {
      setError('Please select a franchise delivery hub.');
      return;
    }

    try {
      setSubmitting(true);
      const order = await onPlaceOrder({
        customerName: cleanName,
        phone: cleanPhone,
        address: cleanAddress,
        city: cleanCity,
        pincode: cleanPin,
        hubId: activeHub.hubId,
        paymentMethod,
        sponsorCode: sponsorCode.trim().toUpperCase(),
        placementLeg,
        paymentRef: paymentRef.trim().toUpperCase(),
      });
      setPaymentRef('');
      setConfirmedOrder(order);
      setStep('confirmed');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to place order right now.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex justify-end bg-black/45"
      onClick={onClose}
      role="dialog"
      aria-modal="true"
      aria-label="Shopping Bag"
    >
      <div
        className="w-full max-w-lg bg-[#faf8f4] h-full overflow-y-auto border-l border-[#e4ddd0] flex flex-col justify-between"
        onClick={(e) => e.stopPropagation()}
      >
        <div>
          <div className="sticky top-0 z-10 bg-[#faf8f4] border-b border-[#e4ddd0] px-6 py-4 flex items-center justify-between">
            <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
              {step === 'bag' ? 'Shopping Bag' : step === 'checkout' ? 'Franchise Checkout' : 'Order Confirmed'}
            </h2>
            <button
              onClick={onClose}
              aria-label="Close bag"
              className="p-2 text-[#5c564b] hover:text-[#1c1a17] cursor-pointer"
            >
              <X className="w-5 h-5" />
            </button>
          </div>

          <div className="p-6 space-y-6">
            {step === 'confirmed' && confirmedOrder ? (
              <div className="bg-white border border-[#e4ddd0] p-6 space-y-5">
                <div className="flex items-start gap-3">
                  <CheckCircle2 className="w-6 h-6 text-[#8c661c] shrink-0 mt-0.5" />
                  <div>
                    <p className="font-mono text-xs text-[#8c661c]">
                      Order {confirmedOrder.orderNumber} Confirmed — Preparing at Vault
                    </p>
                    <h3 className="font-display text-2xl font-semibold text-[#1c1a17] mt-1">
                      Thank you, {confirmedOrder.customerName}
                    </h3>
                  </div>
                </div>
                <div className="text-sm text-[#5c564b] space-y-2 border-t border-[#e4ddd0] pt-4">
                  <div className="flex justify-between">
                    <span>Assigned Hub</span>
                    <span className="text-[#1c1a17] font-medium">{confirmedOrder.hubName}</span>
                  </div>
                  <div className="flex justify-between">
                    <span>Lifetime Cap Activated</span>
                    <span className="font-mono tabular-nums text-[#1c1a17] font-semibold">
                      +{formatINR(confirmedOrder.capAdded)}
                    </span>
                  </div>
                  <div className="flex justify-between">
                    <span>Daily Cap Added (10%)</span>
                    <span className="font-mono tabular-nums text-[#8c661c] font-semibold">
                      +{formatINR(Math.round(confirmedOrder.capAdded * DAILY_CAP_PCT))}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#e4ddd0] text-[#1c1a17] font-semibold">
                    <span>Order Total</span>
                    <span className="font-mono tabular-nums">{formatINR(confirmedOrder.totalAmount)}</span>
                  </div>
                </div>
                <div className="flex gap-3 pt-2">
                  <button
                    onClick={() => {
                      setStep('bag');
                      onClose();
                      onViewOrders();
                    }}
                    className="flex-1 py-3 px-4 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] cursor-pointer"
                  >
                    View My Orders
                  </button>
                  <button
                    onClick={() => {
                      setStep('bag');
                      onClose();
                    }}
                    className="py-3 px-4 border border-[#cfc5b3] text-sm font-medium text-[#1c1a17] hover:bg-[#f2efe9] cursor-pointer"
                  >
                    Continue
                  </button>
                </div>
              </div>
            ) : items.length === 0 ? (
              <div className="py-16 text-center space-y-3">
                <p className="font-display text-2xl text-[#1c1a17]">Your bag is empty</p>
                <p className="text-sm text-[#5c564b]">
                  Select any BIS-hallmarked gold or 925 sterling silver piece to begin your jewellery order.
                </p>
              </div>
            ) : step === 'bag' ? (
              <div className="space-y-6">
                <ul className="divide-y divide-[#e4ddd0] border-y border-[#e4ddd0] bg-white">
                  {items.map(({ product, quantity }) => {
                    const price = computeProductPrice(product);
                    return (
                      <li key={product.id} className="p-4 flex gap-4">
                        <div className="w-20 h-16 bg-[#f2efe9] shrink-0 overflow-hidden border border-[#e4ddd0]">
                          {product.image ? (
                            <img
                              src={product.image}
                              alt={product.name}
                              referrerPolicy="no-referrer"
                              className="w-full h-full object-cover"
                            />
                          ) : (
                            <div className="w-full h-full flex items-center justify-center text-xs font-mono text-[#8c661c]">
                              {product.purity}
                            </div>
                          )}
                        </div>
                        <div className="flex-1 min-w-0 space-y-1">
                          <div className="flex items-start justify-between gap-2">
                            <p className="text-sm font-semibold text-[#1c1a17] truncate">
                              {product.name}
                            </p>
                            <button
                              onClick={() => onRemoveItem(product.id)}
                              aria-label={`Remove ${product.name}`}
                              className="text-[#5c564b] hover:text-[#1c1a17] cursor-pointer"
                            >
                              <Trash2 className="w-4 h-4" />
                            </button>
                          </div>
                          <p className="text-xs text-[#5c564b]">
                            {product.purity} · {product.netWeightG}g Net
                            {isSignedIn ? ` · BV ${formatINR(price.bvValue)}` : ''}
                          </p>
                          <div className="flex items-center justify-between pt-2">
                            <div className="inline-flex items-center border border-[#e4ddd0]">
                              <button
                                onClick={() => onUpdateQty(product.id, -1)}
                                aria-label="Decrease quantity"
                                className="p-1.5 text-[#1c1a17] hover:bg-[#f2efe9] cursor-pointer"
                              >
                                <Minus className="w-3.5 h-3.5" />
                              </button>
                              <span className="px-3 text-xs font-mono tabular-nums">
                                {quantity}
                              </span>
                              <button
                                onClick={() => onUpdateQty(product.id, 1)}
                                aria-label="Increase quantity"
                                className="p-1.5 text-[#1c1a17] hover:bg-[#f2efe9] cursor-pointer"
                              >
                                <Plus className="w-3.5 h-3.5" />
                              </button>
                            </div>
                            <span className="font-mono text-sm font-semibold tabular-nums">
                              {formatINR(price.finalPrice * quantity)}
                            </span>
                          </div>
                        </div>
                      </li>
                    );
                  })}
                </ul>

                <div className="bg-white border border-[#e4ddd0] p-4 space-y-2 text-sm">
                  <div className="flex justify-between text-[#5c564b]">
                    <span>Pre-tax Subtotal (incl. {formatINR(totals.making)} Making)</span>
                    <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(totals.subtotal)}</span>
                  </div>
                  {isSignedIn && (
                    <div className="flex justify-between text-[#5c564b]">
                      <span>Making-Only BV (100% of Making)</span>
                      <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(totals.bv)}</span>
                    </div>
                  )}
                  <div className="flex justify-between text-[#5c564b]">
                    <span>GST (3%)</span>
                    <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(totals.gst)}</span>
                  </div>
                  <div className="flex justify-between text-[#5c564b]">
                    <span>Studio / Vault Delivery</span>
                    <span className="font-mono tabular-nums text-[#1c1a17]">
                      {deliveryFee === 0 ? 'Free' : formatINR(deliveryFee)}
                    </span>
                  </div>
                  <div className="flex justify-between pt-2 border-t border-[#e4ddd0] font-semibold text-[#1c1a17]">
                    <span>Total Payable</span>
                    <span className="font-mono tabular-nums">{formatINR(grandTotal)}</span>
                  </div>
                  {isSignedIn && (
                    <p className="text-xs text-[#8c661c] pt-1">
                      Activates {formatINR(totals.capAdded)} Lifetime Cap (2× Making) · {formatINR(totals.dailyCap)} Daily Cap (10%) · {formatINR(totals.bv)} Making BV.
                    </p>
                  )}
                </div>
              </div>
            ) : (
              <form id="checkout-form" onSubmit={handleCheckoutSubmit} className="space-y-4">
                {!isSignedIn && (
                  <div className="bg-[#f5efe2] border border-[#e4ddd0] p-4 flex items-center justify-between gap-4">
                    <p className="text-xs text-[#1c1a17]">
                      Sign in with Google to confirm your order and track delivery.
                    </p>
                    <button
                      type="button"
                      onClick={onSignIn}
                      className="px-3.5 py-2 text-xs font-medium bg-[#1c1a17] text-white whitespace-nowrap shrink-0 cursor-pointer"
                    >
                      Sign In
                    </button>
                  </div>
                )}

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Franchise Delivery Hub</label>
                  <select
                    value={activeHub?.hubId || ''}
                    onChange={(e) => onSelectHub(e.target.value)}
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] text-[#1c1a17] focus:outline-none focus:border-[#8c661c]"
                  >
                    {hubs.map((h) => (
                      <option key={h.hubId} value={h.hubId}>
                        {h.name} — {h.city} ({tierDisplayLabel(h.tier)})
                      </option>
                    ))}
                  </select>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#5c564b]">Full Name</label>
                    <input
                      type="text"
                      required
                      value={customerName}
                      onChange={(e) => setCustomerName(e.target.value)}
                      placeholder="Your full name"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#5c564b]">Mobile Number</label>
                    <input
                      type="tel"
                      required
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91 98XXXXXXXX"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Delivery / Billing Address</label>
                  <input
                    type="text"
                    required
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="House / Street / Landmark"
                    className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#5c564b]">City</label>
                    <input
                      type="text"
                      required
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      placeholder="Jaipur"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium text-[#5c564b]">Pincode</label>
                    <input
                      type="text"
                      required
                      value={pincode}
                      onChange={(e) => setPincode(e.target.value)}
                      placeholder="302001"
                      className="w-full px-3 py-2.5 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                    />
                  </div>
                </div>

                {isSignedIn && (
                  <div className="space-y-2 pt-2 border-t border-[#e4ddd0]">
                    <div className="space-y-1">
                      <label className="text-xs font-medium text-[#5c564b]">Sponsor ID (Optional — 5% Direct Bonus)</label>
                      <input
                        type="text"
                        value={sponsorCode}
                        onChange={(e) => setSponsorCode(e.target.value)}
                        placeholder="SK-XXXX"
                        className="w-full px-3 py-2.5 text-sm font-mono bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                      />
                    </div>
                    <p className="text-xs text-[#5c564b]">
                      Team Matching Placement: <strong className="text-[#1c1a17]">Automatic (Top-to-Bottom, Left-to-Right)</strong> so every member receives equal spillover.
                    </p>
                  </div>
                )}

                <div className="space-y-2 pt-2 border-t border-[#e4ddd0]">
                  <label className="text-xs font-medium text-[#5c564b]">Payment Option (Inspect Gold First)</label>
                  <div className="space-y-2">
                    <button
                      type="button"
                      onClick={() => setPaymentMethod('upi_verified')}
                      className={`w-full p-3 text-left text-xs border cursor-pointer ${
                        paymentMethod === 'upi_verified'
                          ? 'border-[#8c661c] bg-[#f5efe2]'
                          : 'border-[#e4ddd0] bg-white text-[#5c564b]'
                      }`}
                    >
                      <span className="font-semibold text-[#1c1a17]">Company Dynamic UPI QR — 0% Fee (Recommended)</span>
                      <span className="block text-[11px] text-[#5c564b] mt-0.5">
                        Inspect BIS hallmark at franchise counter, then pay straight to Company Bank QR (₹0 gateway charge). For orders &gt;₹1,00,000 use 2 UPI splits or NEFT/IMPS.
                      </span>
                    </button>
                    <div className="grid grid-cols-2 gap-2">
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('gateway_online')}
                        className={`p-3 text-left text-xs border cursor-pointer ${
                          paymentMethod === 'gateway_online'
                            ? 'border-[#1c1a17] bg-white font-semibold'
                            : 'border-[#e4ddd0] bg-[#faf8f4] text-[#5c564b]'
                        }`}
                      >
                        Online Gateway (Card/NetBank)
                      </button>
                      <button
                        type="button"
                        onClick={() => setPaymentMethod('cod_hub')}
                        className={`p-3 text-left text-xs border cursor-pointer ${
                          paymentMethod === 'cod_hub'
                            ? 'border-[#1c1a17] bg-white font-semibold'
                            : 'border-[#e4ddd0] bg-[#faf8f4] text-[#5c564b]'
                        }`}
                      >
                        Cash at Hub (&lt;₹2L limit)
                      </button>
                    </div>
                  </div>
                  {paymentMethod !== 'cod_hub' && (
                    <div className="space-y-1 pt-2">
                      <label className="text-xs font-medium text-[#5c564b]">
                        UTR / RRN Number (Optional now — or submit later in Account)
                      </label>
                      <input
                        type="text"
                        value={paymentRef}
                        onChange={(e) => setPaymentRef(e.target.value.toUpperCase().replace(/[^A-Z0-9-]/g, '').slice(0, 32))}
                        placeholder="IMPS 12-digit RRN or NEFT/RTGS UTR"
                        className="w-full px-3 py-2 text-xs font-mono bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                      />
                      <p className="text-[11px] text-[#5c564b]">
                        Duplicate UTRs are automatically blocked. Admin verifies against Company Bank statement before handover.
                      </p>
                    </div>
                  )}
                </div>

                {error && (
                  <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                    {error}
                  </p>
                )}
              </form>
            )}
          </div>
        </div>

        {items.length > 0 && step !== 'confirmed' && (
          <div className="sticky bottom-0 bg-[#faf8f4] border-t border-[#e4ddd0] p-6 space-y-3">
            {step === 'bag' ? (
              <button
                onClick={() => {
                  if (userProfile?.displayName && !customerName) {
                    setCustomerName(userProfile.displayName);
                  }
                  setStep('checkout');
                }}
                className="w-full py-3.5 px-6 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] transition-colors cursor-pointer"
              >
                Proceed to Franchise Checkout — {formatINR(grandTotal)}
              </button>
            ) : (
              <div className="flex gap-3">
                <button
                  type="button"
                  onClick={() => setStep('bag')}
                  className="py-3.5 px-4 border border-[#cfc5b3] text-sm font-medium text-[#1c1a17] hover:bg-[#f2efe9] cursor-pointer"
                >
                  Back
                </button>
                <button
                  type="submit"
                  form="checkout-form"
                  disabled={submitting}
                  className="flex-1 py-3.5 px-6 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] disabled:opacity-50 transition-colors cursor-pointer"
                >
                  {submitting ? 'Confirming Order…' : `Confirm Order — ${formatINR(grandTotal)}`}
                </button>
              </div>
            )}
          </div>
        )}
      </div>
    </div>
  );
}
