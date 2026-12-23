import { useMemo, useState } from 'react';
import { ArrowRight, CheckCircle2, KeyRound, Search } from 'lucide-react';
import { FranchiseHub, FranchiseTier, OrderRecord, UserProfile } from '../types';
import { SINGLE_FRANCHISE_SPEC, formatINR, statusDisplayLabel } from '../data/catalog';

interface FranchiseViewProps {
  hubs: FranchiseHub[];
  selectedHubId: string;
  onSelectHub: (hubId: string) => void;
  isSignedIn: boolean;
  userProfile: UserProfile | null;
  orders: OrderRecord[];
  onSignIn: () => Promise<void>;
  onGenerateDeliveryCode: (orderId: string) => Promise<string>;
  onVerifyDeliveryCode: (orderId: string, enteredCode: string) => Promise<void>;
  onSubmitApplication: (payload: {
    applicantName: string;
    phone: string;
    email: string;
    city: string;
    state: string;
    pincode: string;
    tier: FranchiseTier;
    investmentReady: number;
    notes: string;
  }) => Promise<void>;
}

export function FranchiseView({
  hubs,
  selectedHubId,
  onSelectHub,
  isSignedIn,
  userProfile,
  orders,
  onSignIn,
  onGenerateDeliveryCode,
  onVerifyDeliveryCode,
  onSubmitApplication,
}: FranchiseViewProps) {
  const [section, setSection] = useState<'directory' | 'panel'>('panel');
  const [queryText, setQueryText] = useState('');
  const [codeInputs, setCodeInputs] = useState<Record<string, string>>({});
  const [panelMsg, setPanelMsg] = useState('');
  const [panelErr, setPanelErr] = useState('');
  const [busyOrderId, setBusyOrderId] = useState<string | null>(null);

  // ROI calculator for single direct model
  const [monthlyOrders, setMonthlyOrders] = useState(50);
  const [avgOrderValue, setAvgOrderValue] = useState(45000);

  // Application form (locked to single direct tier)
  const [applicantName, setApplicantName] = useState(userProfile?.displayName || '');
  const [phone, setPhone] = useState('');
  const [email, setEmail] = useState(userProfile?.email || '');
  const [city, setCity] = useState('');
  const [stateName, setStateName] = useState('');
  const [pincode, setPincode] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');

  const filteredHubs = useMemo(() => {
    const q = queryText.trim().toLowerCase();
    return hubs.filter((h) => {
      if (!q) return true;
      return (
        h.name.toLowerCase().includes(q) ||
        h.city.toLowerCase().includes(q) ||
        h.state.toLowerCase().includes(q) ||
        h.pincode.includes(q)
      );
    });
  }, [hubs, queryText]);

  const monthlyTurnover = monthlyOrders * avgOrderValue;
  const monthlyMargin = Math.round(monthlyTurnover * (SINGLE_FRANCHISE_SPEC.marginPct / 100));
  const monthlyDeliveryShare = monthlyOrders * SINGLE_FRANCHISE_SPEC.deliveryShareRs;
  const totalMonthlyEarnings = monthlyMargin + monthlyDeliveryShare;

  const handleGenerate = async (orderId: string) => {
    setPanelErr('');
    setPanelMsg('');
    try {
      setBusyOrderId(orderId);
      const code = await onGenerateDeliveryCode(orderId);
      setPanelMsg(`Delivery code ${code} generated and now visible on the customer's Account panel.`);
    } catch (err) {
      setPanelErr(err instanceof Error ? err.message : 'Unable to generate code.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleVerify = async (orderId: string) => {
    setPanelErr('');
    setPanelMsg('');
    const entered = (codeInputs[orderId] || '').trim();
    if (!/^[0-9]{6}$/.test(entered)) {
      setPanelErr('Enter the exact 6-digit numeric delivery code from the customer panel.');
      return;
    }
    try {
      setBusyOrderId(orderId);
      await onVerifyDeliveryCode(orderId, entered);
      setCodeInputs((prev) => ({ ...prev, [orderId]: '' }));
      setPanelMsg('Code matched. Order marked Delivered & Verified.');
    } catch (err) {
      setPanelErr(err instanceof Error ? err.message : 'Code mismatch — delivery not confirmed.');
    } finally {
      setBusyOrderId(null);
    }
  };

  const handleApply = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setSuccess('');
    if (!isSignedIn) {
      setError('Please sign in with Google to submit a Direct Franchise application.');
      return;
    }
    try {
      setSubmitting(true);
      await onSubmitApplication({
        applicantName: applicantName.trim(),
        phone: phone.trim(),
        email: email.trim(),
        city: city.trim(),
        state: stateName.trim(),
        pincode: pincode.trim(),
        tier: 'direct',
        investmentReady: SINGLE_FRANCHISE_SPEC.stockDeposit,
        notes: notes.trim(),
      });
      setSuccess('Direct Franchise application submitted. Check status in your Account tab.');
      setNotes('');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to submit application.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 md:py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#e4ddd0] pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs text-[#5c564b]">
            Single Direct Franchise Model · 6-Digit Code Verified Delivery
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1c1a17]">
            Direct Franchise &amp; Handover Panel
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c564b]">
            One Direct Franchise buys straight from the company vault and hands jewellery to the customer only after generating and verifying a 6-digit delivery code.
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#f2efe9] border border-[#e4ddd0] self-start shrink-0">
          <button
            onClick={() => setSection('panel')}
            className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              section === 'panel' ? 'bg-white text-[#1c1a17] shadow-xs' : 'text-[#5c564b]'
            }`}
          >
            Delivery Code Panel
          </button>
          <button
            onClick={() => setSection('directory')}
            className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap cursor-pointer ${
              section === 'directory' ? 'bg-white text-[#1c1a17] shadow-xs' : 'text-[#5c564b]'
            }`}
          >
            Directory &amp; Apply
          </button>
        </div>
      </div>

      {section === 'panel' ? (
        <section className="space-y-8">
          {/* 3-Step Handover Explanation */}
          <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#e4ddd0] divide-y md:divide-y-0 md:divide-x divide-[#e4ddd0]">
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8c661c] font-medium">Step 1 · Generate Code</p>
              <p className="text-sm font-semibold text-[#1c1a17]">Franchise creates 6-digit code</p>
              <p className="text-xs text-[#5c564b]">
                When the parcel arrives at the outlet, click Generate Code below.
              </p>
            </div>
            <div className="p-5 space-y-1 bg-[#faf8f4]">
              <p className="text-xs text-[#8c661c] font-medium">Step 2 · User Sees Code</p>
              <p className="text-sm font-semibold text-[#1c1a17]">Visible in Customer Account</p>
              <p className="text-xs text-[#5c564b]">
                The exact 6-digit code appears inside the user&apos;s Orders panel.
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-xs text-[#8c661c] font-medium">Step 3 · Verify &amp; Deliver</p>
              <p className="text-sm font-semibold text-[#1c1a17]">Enter code to confirm handover</p>
              <p className="text-xs text-[#5c564b]">
                Delivery confirms only when the franchise enters the matching code.
              </p>
            </div>
          </div>

          {panelErr && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-2.5">
              {panelErr}
            </p>
          )}
          {panelMsg && (
            <p className="text-xs text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-4 py-2.5">
              {panelMsg}
            </p>
          )}

          {!isSignedIn ? (
            <div className="bg-white border border-[#e4ddd0] p-10 text-center space-y-4">
              <p className="font-display text-2xl text-[#1c1a17]">
                Sign in to manage franchise delivery codes
              </p>
              <button
                onClick={onSignIn}
                className="px-5 py-2.5 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] cursor-pointer"
              >
                Continue with Google
              </button>
            </div>
          ) : orders.length === 0 ? (
            <div className="bg-white border border-[#e4ddd0] p-10 text-center space-y-2">
              <p className="font-display text-2xl text-[#1c1a17]">No orders awaiting handover</p>
              <p className="text-sm text-[#5c564b]">
                Place an order from the Store tab to test generating the 6-digit delivery code, seeing it in Account, and verifying delivery here.
              </p>
            </div>
          ) : (
            <div className="space-y-4">
              {orders.map((order) => (
                <div
                  key={order.orderId}
                  className="bg-white border border-[#e4ddd0] p-6 flex flex-col lg:flex-row lg:items-center justify-between gap-6"
                >
                  <div className="space-y-1.5 min-w-0">
                    <div className="flex flex-wrap items-center gap-2 text-xs text-[#5c564b]">
                      <span className="font-mono font-semibold text-[#1c1a17]">
                        {order.orderNumber}
                      </span>
                      <span>·</span>
                      <span>{order.customerName}</span>
                      <span>·</span>
                      <span>{order.hubName}</span>
                      <span>·</span>
                      <span className="font-medium text-[#8c661c]">
                        {statusDisplayLabel(order.status)}
                      </span>
                    </div>
                    <p className="text-sm text-[#1c1a17] truncate">
                      {order.itemsSummary.join(', ')}
                    </p>
                    <p className="text-xs text-[#5c564b] font-mono tabular-nums">
                      Total {formatINR(order.totalAmount)} · Payment:{' '}
                      {order.paymentMethod === 'gateway_online'
                        ? 'Online Gateway'
                        : order.paymentMethod === 'upi_verified'
                        ? 'Dynamic UPI QR'
                        : 'Cash at Franchise'}
                      {order.paymentVerified
                        ? ` · Bank Verified${order.paymentRef ? ` (${order.paymentRef})` : ''}`
                        : order.paymentRef
                        ? ` · UTR Pending (${order.paymentRef})`
                        : ''}
                    </p>
                  </div>

                  <div className="shrink-0 flex flex-wrap items-center gap-3">
                    {order.deliveryVerified || order.status === 'delivered' ? (
                      <div className="inline-flex items-center gap-2 text-xs font-medium text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-4 py-2.5">
                        <CheckCircle2 className="w-4 h-4 text-[#8c661c]" />
                        Delivered · Code Verified
                      </div>
                    ) : order.status === 'ready_pickup' && order.deliveryCode ? (
                      <div className="flex flex-wrap items-center gap-2">
                        <input
                          type="text"
                          inputMode="numeric"
                          maxLength={6}
                          placeholder="Enter 6-digit code"
                          value={codeInputs[order.orderId] || ''}
                          onChange={(e) =>
                            setCodeInputs((prev) => ({
                              ...prev,
                              [order.orderId]: e.target.value.replace(/\D/g, '').slice(0, 6),
                            }))
                          }
                          className="w-40 px-3 py-2 text-sm font-mono tracking-widest bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                        />
                        <button
                          onClick={() => handleVerify(order.orderId)}
                          disabled={busyOrderId === order.orderId}
                          className="px-4 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                        >
                          {busyOrderId === order.orderId ? 'Verifying…' : 'Confirm Delivery'}
                        </button>
                      </div>
                    ) : (
                      <button
                        onClick={() => handleGenerate(order.orderId)}
                        disabled={busyOrderId === order.orderId}
                        className="inline-flex items-center gap-2 px-4 py-2.5 text-xs font-medium bg-[#8c661c] text-white hover:bg-[#705013] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                      >
                        <KeyRound className="w-3.5 h-3.5" />
                        {busyOrderId === order.orderId ? 'Generating…' : 'Generate Delivery Code'}
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      ) : (
        <div className="space-y-16">
          {/* Supply Flow Diagram */}
          <div className="grid grid-cols-1 md:grid-cols-3 bg-white border border-[#e4ddd0] divide-y md:divide-y-0 md:divide-x divide-[#e4ddd0]">
            <div className="p-6 space-y-2">
              <p className="text-xs text-[#8c661c] font-medium">01. Company Vault</p>
              <p className="font-display text-2xl font-semibold text-[#1c1a17]">
                Direct Hallmarked Supply
              </p>
              <p className="text-xs text-[#5c564b] leading-relaxed">
                9K–22K BIS gold and 925 silver sent in bulk stock (low transit insurance per piece) straight from the company vault.
              </p>
            </div>
            <div className="p-6 space-y-2 bg-[#faf8f4]">
              <p className="text-xs text-[#8c661c] font-medium flex items-center gap-1.5">
                <span>02. Single Direct Franchise</span>
                <ArrowRight className="w-3.5 h-3.5 hidden md:inline" />
              </p>
              <p className="font-display text-2xl font-semibold text-[#1c1a17]">
                Flat {SINGLE_FRANCHISE_SPEC.marginPct.toFixed(1)}% Margin
              </p>
              <p className="text-xs text-[#5c564b] leading-relaxed">
                Zero middlemen. Deposit {formatINR(SINGLE_FRANCHISE_SPEC.stockDeposit)} refundable stock · {SINGLE_FRANCHISE_SPEC.area}.
              </p>
            </div>
            <div className="p-6 space-y-2">
              <p className="text-xs text-[#8c661c] font-medium">03. QR Pay &amp; Code Handover</p>
              <p className="font-display text-2xl font-semibold text-[#1c1a17]">
                0% Fee UPI QR
              </p>
              <p className="text-xs text-[#5c564b] leading-relaxed">
                Customer inspects gold, pays Company Dynamic UPI QR (₹0 gateway fee), and confirms with 6-digit code ({formatINR(SINGLE_FRANCHISE_SPEC.deliveryShareRs)} share).
              </p>
            </div>
          </div>

          {/* Revenue Estimator */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 bg-white border border-[#e4ddd0] p-6 md:p-8">
            <div className="lg:col-span-6 space-y-5">
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
                  Direct Franchise Earnings Estimator
                </h2>
                <p className="text-xs text-[#5c564b]">
                  Flat {SINGLE_FRANCHISE_SPEC.marginPct.toFixed(1)}% handling margin + {formatINR(SINGLE_FRANCHISE_SPEC.deliveryShareRs)} delivery share on every order.
                </p>
              </div>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#5c564b]">Orders Delivered / Month</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1c1a17]">{monthlyOrders}</span>
                  </div>
                  <input
                    type="range"
                    min={10}
                    max={250}
                    step={5}
                    value={monthlyOrders}
                    onChange={(e) => setMonthlyOrders(Number(e.target.value))}
                    className="w-full accent-[#8c661c] cursor-pointer"
                  />
                </div>
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-[#5c564b]">Average Order Value</span>
                    <span className="font-mono font-semibold tabular-nums text-[#1c1a17]">
                      {formatINR(avgOrderValue)}
                    </span>
                  </div>
                  <input
                    type="range"
                    min={10000}
                    max={200000}
                    step={5000}
                    value={avgOrderValue}
                    onChange={(e) => setAvgOrderValue(Number(e.target.value))}
                    className="w-full accent-[#1c1a17] cursor-pointer"
                  />
                </div>
              </div>
            </div>

            <div className="lg:col-span-6 flex flex-col justify-center border-t lg:border-t-0 lg:border-l border-[#e4ddd0] pt-6 lg:pt-0 lg:pl-8 space-y-4">
              <div className="flex justify-between text-sm text-[#5c564b]">
                <span>Monthly Turnover</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(monthlyTurnover)}</span>
              </div>
              <div className="flex justify-between text-sm text-[#5c564b]">
                <span>Flat Handling Margin ({SINGLE_FRANCHISE_SPEC.marginPct.toFixed(1)}%)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(monthlyMargin)}</span>
              </div>
              <div className="flex justify-between text-sm text-[#5c564b]">
                <span>Customer Delivery Share</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(monthlyDeliveryShare)}</span>
              </div>
              <div className="flex justify-between items-baseline pt-4 border-t border-[#e4ddd0]">
                <span className="text-sm font-semibold text-[#1c1a17]">Estimated Monthly Earning</span>
                <span className="font-mono text-3xl font-semibold tabular-nums text-[#8c661c]">
                  {formatINR(totalMonthlyEarnings)}
                </span>
              </div>
            </div>
          </section>

          {/* Active Hubs Directory */}
          <section className="space-y-6">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="space-y-1">
                <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
                  Active Direct Franchises
                </h2>
                <p className="text-xs text-[#5c564b]">
                  Select your nearest Direct Franchise for checkout pickup or insured local delivery.
                </p>
              </div>
              <div className="relative">
                <Search className="w-4 h-4 text-[#5c564b] absolute left-3 top-1/2 -translate-y-1/2" />
                <input
                  type="text"
                  value={queryText}
                  onChange={(e) => setQueryText(e.target.value)}
                  placeholder="Search city or pincode"
                  className="pl-9 pr-3 py-2 text-sm bg-white border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] w-64"
                />
              </div>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {filteredHubs.map((hub) => {
                const isSelected = hub.hubId === selectedHubId;
                return (
                  <div
                    key={hub.hubId}
                    className={`bg-white border p-6 flex flex-col justify-between gap-4 ${
                      isSelected ? 'border-[#8c661c]' : 'border-[#e4ddd0]'
                    }`}
                  >
                    <div className="space-y-1.5">
                      <p className="text-xs text-[#5c564b]">
                        Direct Company Franchise · {hub.pincode}
                      </p>
                      <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
                        {hub.name}
                      </h3>
                      <p className="text-sm text-[#5c564b]">
                        {hub.city}, {hub.state}
                      </p>
                      <p className="text-xs text-[#5c564b] pt-1">
                        Hours: {hub.hours} · Flat {SINGLE_FRANCHISE_SPEC.marginPct.toFixed(1)}% margin
                      </p>
                    </div>
                    <button
                      onClick={() => onSelectHub(hub.hubId)}
                      className={`w-full py-2 px-4 text-xs font-medium transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-[#8c661c] text-white'
                          : 'border border-[#cfc5b3] text-[#1c1a17] hover:bg-[#f2efe9]'
                      }`}
                    >
                      {isSelected ? 'Selected Delivery Franchise' : 'Select as My Franchise'}
                    </button>
                  </div>
                );
              })}
            </div>
          </section>

          {/* Apply Form */}
          <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 border-t border-[#e4ddd0] pt-12">
            <div className="lg:col-span-5 space-y-3">
              <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
                Apply for a Direct Franchise
              </h2>
              <p className="text-sm leading-relaxed text-[#5c564b]">
                One standard license ({formatINR(SINGLE_FRANCHISE_SPEC.stockDeposit)} refundable stock deposit). Buy directly from the company vault and deliver to customers using 6-digit code verification.
              </p>
            </div>
            <form
              onSubmit={handleApply}
              className="lg:col-span-7 bg-white border border-[#e4ddd0] p-6 md:p-8 space-y-4"
            >
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Applicant Name</label>
                  <input
                    type="text"
                    required
                    value={applicantName}
                    onChange={(e) => setApplicantName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Phone</label>
                  <input
                    type="tel"
                    required
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91 98XXXXXXXX"
                    className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Email</label>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">License Type</label>
                  <div className="w-full px-3 py-2 text-sm bg-[#f2efe9] border border-[#e4ddd0] text-[#1c1a17]">
                    Direct Company Franchise ({formatINR(SINGLE_FRANCHISE_SPEC.stockDeposit)})
                  </div>
                </div>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">City</label>
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">State</label>
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium text-[#5c564b]">Pincode</label>
                  <input
                    type="text"
                    required
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                  />
                </div>
              </div>
              <div className="space-y-1">
                <label className="text-xs font-medium text-[#5c564b]">Shop Location / Notes</label>
                <textarea
                  rows={3}
                  maxLength={500}
                  value={notes}
                  onChange={(e) => setNotes(e.target.value)}
                  placeholder="Ground-floor shop area, local delivery reach, safe storage..."
                  className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                />
              </div>
              {error && (
                <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
                  {error}
                </p>
              )}
              {success && (
                <p className="text-xs text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-3 py-2">
                  {success}
                </p>
              )}
              <button
                type="submit"
                disabled={submitting}
                className="px-6 py-3 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] disabled:opacity-50 transition-colors cursor-pointer"
              >
                {submitting ? 'Submitting Application…' : 'Apply for Direct Franchise'}
              </button>
            </form>
          </section>
        </div>
      )}
    </div>
  );
}
