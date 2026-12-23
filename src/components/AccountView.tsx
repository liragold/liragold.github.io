import { FormEvent, useEffect, useMemo, useState } from 'react';
import { Check, Copy, Download, ShieldCheck, UserCheck } from 'lucide-react';
import {
  FranchiseApplication,
  KycRecord,
  KycStatus,
  OrderRecord,
  OrderStatus,
  UserProfile,
} from '../types';
import {
  FLAT_MAKING_PCT,
  FRANCHISE_DELIVERY_RS,
  FRANCHISE_MARGIN_PCT,
  KARIGAR_COST_PCT,
  NET_MAKING_POOL_PCT,
  PACKING_BULK_TRANSIT_RS,
  formatINR,
  statusDisplayLabel,
  tierDisplayLabel,
} from '../data/catalog';
import { ADMIN_EMAIL } from '../lib/firebase';

type AccountSubTab = 'orders' | 'users_kyc' | 'reports' | 'applications' | 'my_kyc';

interface AccountViewProps {
  isSignedIn: boolean;
  isAdmin: boolean;
  userProfile: UserProfile | null;
  userKyc: KycRecord | null;
  allUsers: UserProfile[];
  allKycRecords: KycRecord[];
  orders: OrderRecord[];
  applications: FranchiseApplication[];
  onSignIn: () => Promise<void>;
  onAdminSignIn: () => Promise<void>;
  onSignOut: () => Promise<void>;
  onSeedHubs: () => Promise<void>;
  onSubmitKyc: (payload: {
    fullName: string;
    phone: string;
    panNumber: string;
    aadhaarLast4: string;
    bankAccount: string;
    ifscCode: string;
    upiId: string;
    city: string;
  }) => Promise<void>;
  onVerifyKyc: (uid: string, status: KycStatus, adminNote: string) => Promise<void>;
  onSubmitPaymentRef: (orderId: string, utr: string) => Promise<void>;
  onVerifyPaymentRef: (orderId: string) => Promise<void>;
  onUpdateOrderStatus: (orderId: string, status: OrderStatus) => Promise<void>;
  onUpdateApplicationStatus: (appId: string, status: 'reviewing' | 'approved' | 'rejected') => Promise<void>;
}

function escapeCsvCell(value: unknown): string {
  const raw = value === null || value === undefined ? '' : String(value);
  const safe = /^[=+\-@\t\r]/.test(raw) ? `'${raw}` : raw;
  return `"${safe.replace(/"/g, '""')}"`;
}

function downloadCsv(filename: string, headers: string[], rows: unknown[][]): void {
  const lines = [
    headers.map(escapeCsvCell).join(','),
    ...rows.map((row) => row.map(escapeCsvCell).join(',')),
  ];
  const blob = new Blob([lines.join('\r\n')], { type: 'text/csv;charset=utf-8;' });
  const url = URL.createObjectURL(blob);
  const link = document.createElement('a');
  link.href = url;
  link.setAttribute('download', filename);
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

function estimateOrderMakingSplit(order: OrderRecord) {
  const metalApprox = order.subtotal / (1 + FLAT_MAKING_PCT / 100);
  const makingApprox = Math.max(0, order.subtotal - metalApprox);
  const karigarCost = metalApprox * KARIGAR_COST_PCT;
  const franchiseCost = metalApprox * FRANCHISE_MARGIN_PCT + FRANCHISE_DELIVERY_RS;
  const netMaking = Math.max(
    0,
    makingApprox - karigarCost - franchiseCost - PACKING_BULK_TRANSIT_RS
  );
  const dailyPoolShare = netMaking * NET_MAKING_POOL_PCT;
  const companyProfit = netMaking - dailyPoolShare;
  return {
    metalApprox: Math.round(metalApprox),
    makingApprox: Math.round(makingApprox),
    netMaking: Math.round(netMaking),
    dailyPoolShare: Math.round(dailyPoolShare),
    companyProfit: Math.round(companyProfit),
  };
}

function kycStatusLabel(status?: KycStatus): string {
  if (status === 'verified') return 'Verified';
  if (status === 'pending') return 'Pending Review';
  if (status === 'rejected') return 'Rejected';
  return 'Not Submitted';
}

export function AccountView({
  isSignedIn,
  isAdmin,
  userProfile,
  userKyc,
  allUsers,
  allKycRecords,
  orders,
  applications,
  onSignIn,
  onAdminSignIn,
  onSignOut,
  onSeedHubs,
  onSubmitKyc,
  onVerifyKyc,
  onSubmitPaymentRef,
  onVerifyPaymentRef,
  onUpdateOrderStatus,
  onUpdateApplicationStatus,
}: AccountViewProps) {
  const [subTab, setSubTab] = useState<AccountSubTab>('orders');
  const [copied, setCopied] = useState(false);
  const [adminMsg, setAdminMsg] = useState('');
  const [utrInputs, setUtrInputs] = useState<Record<string, string>>({});
  const [utrBusyId, setUtrBusyId] = useState<string | null>(null);
  const [utrError, setUtrError] = useState('');

  // KYC Submission form state
  const [kycFullName, setKycFullName] = useState('');
  const [kycPhone, setKycPhone] = useState('');
  const [kycCity, setKycCity] = useState('');
  const [kycPan, setKycPan] = useState('');
  const [kycAadhaar4, setKycAadhaar4] = useState('');
  const [kycBankAccount, setKycBankAccount] = useState('');
  const [kycIfsc, setKycIfsc] = useState('');
  const [kycUpi, setKycUpi] = useState('');
  const [kycBusy, setKycBusy] = useState(false);
  const [kycError, setKycError] = useState('');
  const [kycSuccess, setKycSuccess] = useState('');

  // Admin KYC verification controls
  const [adminNotes, setAdminNotes] = useState<Record<string, string>>({});
  const [kycVerifyBusyUid, setKycVerifyBusyUid] = useState<string | null>(null);
  const [verifyError, setVerifyError] = useState('');

  useEffect(() => {
    if (userKyc) {
      setKycFullName(userKyc.fullName || '');
      setKycPhone(userKyc.phone || '');
      setKycCity(userKyc.city || '');
      setKycPan(userKyc.panNumber || '');
      setKycAadhaar4(userKyc.aadhaarLast4 || '');
      setKycBankAccount(userKyc.bankAccount || '');
      setKycIfsc(userKyc.ifscCode || '');
      setKycUpi(userKyc.upiId || '');
    } else if (userProfile) {
      setKycFullName((prev) => prev || userProfile.displayName || '');
    }
  }, [userKyc, userProfile]);

  useEffect(() => {
    if (!isAdmin && (subTab === 'users_kyc' || subTab === 'reports')) {
      setSubTab('orders');
    }
  }, [isAdmin, subTab]);

  const kycByUid = useMemo(() => {
    const map = new Map<string, KycRecord>();
    for (const k of allKycRecords) {
      map.set(k.uid, k);
    }
    return map;
  }, [allKycRecords]);

  const userDirectory = useMemo(() => {
    const combined = new Map<string, { user: UserProfile | null; kyc: KycRecord | null }>();
    for (const u of allUsers) {
      combined.set(u.uid, { user: u, kyc: kycByUid.get(u.uid) || null });
    }
    for (const k of allKycRecords) {
      if (!combined.has(k.uid)) {
        combined.set(k.uid, { user: null, kyc: k });
      }
    }
    return Array.from(combined.entries()).map(([uid, entry]) => ({ uid, ...entry }));
  }, [allUsers, allKycRecords, kycByUid]);

  const reportSummary = useMemo(() => {
    const activeOrders = orders.filter((o) => o.status !== 'cancelled');
    const totalPreTax = activeOrders.reduce((s, o) => s + o.subtotal, 0);
    const totalGst = activeOrders.reduce((s, o) => s + o.gstAmount, 0);
    const totalInclGst = activeOrders.reduce((s, o) => s + o.totalAmount, 0);
    const verifiedPayOrders = activeOrders.filter((o) => o.paymentVerified);
    const pendingUtrOrders = activeOrders.filter((o) => !o.paymentVerified && Boolean(o.paymentRef));
    const verifiedPayTotal = verifiedPayOrders.reduce((s, o) => s + o.totalAmount, 0);
    const pendingUtrTotal = pendingUtrOrders.reduce((s, o) => s + o.totalAmount, 0);
    const totalCapIssued = activeOrders.reduce((s, o) => s + o.capAdded, 0);
    const totalEstimatedPool = activeOrders.reduce(
      (s, o) => s + estimateOrderMakingSplit(o).dailyPoolShare,
      0
    );
    const totalCompanyProfit = activeOrders.reduce(
      (s, o) => s + estimateOrderMakingSplit(o).companyProfit,
      0
    );
    const totalUsersCount = userDirectory.length;
    const verifiedKycCount = allKycRecords.filter((k) => k.status === 'verified').length;
    const pendingKycCount = allKycRecords.filter((k) => k.status === 'pending').length;
    const rejectedKycCount = allKycRecords.filter((k) => k.status === 'rejected').length;
    const notSubmittedCount = Math.max(0, totalUsersCount - allKycRecords.length);

    return {
      orderCount: activeOrders.length,
      cancelledCount: orders.length - activeOrders.length,
      totalPreTax,
      totalGst,
      totalInclGst,
      verifiedPayCount: verifiedPayOrders.length,
      verifiedPayTotal,
      pendingUtrCount: pendingUtrOrders.length,
      pendingUtrTotal,
      totalCapIssued,
      totalEstimatedPool,
      totalCompanyProfit,
      totalUsersCount,
      verifiedKycCount,
      pendingKycCount,
      rejectedKycCount,
      notSubmittedCount,
    };
  }, [orders, allKycRecords, userDirectory]);

  if (!isSignedIn || !userProfile) {
    return (
      <div className="max-w-[1200px] mx-auto px-6 py-16 md:py-24">
        <div className="max-w-3xl mx-auto space-y-8">
          <div className="text-center space-y-3">
            <p className="text-xs tracking-wide text-[#8c661c] uppercase font-medium">
              Lira Gold Access Portal
            </p>
            <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1c1a17]">
              Sign In to Your Account
            </h1>
            <p className="text-sm text-[#5c564b] max-w-xl mx-auto leading-relaxed">
              Choose your login portal below to track hallmarked jewellery orders, complete KYC verification, review partner payouts, or manage compliance reports.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-6">
            <div className="bg-white border border-[#e4ddd0] p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-10 h-10 bg-[#f5efe2] border border-[#e4ddd0] flex items-center justify-center text-[#8c661c]">
                  <UserCheck className="w-5 h-5" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
                  User Login
                </h2>
                <p className="text-xs text-[#5c564b] leading-relaxed">
                  For customers and partners. Access your jewellery orders, UTR payment verification, 6-digit handover codes, 2× Making Cap ledger, franchise applications, and private KYC form.
                </p>
              </div>
              <button
                onClick={onSignIn}
                className="w-full px-6 py-3 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] transition-colors cursor-pointer"
              >
                Continue as User (Google)
              </button>
            </div>

            <div className="bg-[#faf8f4] border border-[#cfc5b3] p-8 flex flex-col justify-between gap-6">
              <div className="space-y-3">
                <div className="w-10 h-10 bg-[#1c1a17] flex items-center justify-center text-[#e4d2a8]">
                  <ShieldCheck className="w-5 h-5" />
                </div>
                <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
                  Admin Login
                </h2>
                <p className="text-xs text-[#5c564b] leading-relaxed">
                  Restricted strictly to authorized administrator{' '}
                  <span className="font-mono text-[#1c1a17] font-medium">{ADMIN_EMAIL}</span>.
                  Non-admin accounts are automatically signed out and blocked from verification queues and reports.
                </p>
              </div>
              <button
                onClick={onAdminSignIn}
                className="w-full px-6 py-3 border border-[#1c1a17] bg-white text-[#1c1a17] text-sm font-medium hover:bg-[#f2efe9] transition-colors cursor-pointer"
              >
                Admin Login (Google)
              </button>
            </div>
          </div>
        </div>
      </div>
    );
  }

  const copyPartnerId = async () => {
    try {
      await navigator.clipboard.writeText(userProfile.partnerId);
      setCopied(true);
      setTimeout(() => setCopied(false), 1800);
    } catch {
      setCopied(false);
    }
  };

  const handleKycSubmit = async (e: FormEvent) => {
    e.preventDefault();
    setKycError('');
    setKycSuccess('');

    const pan = kycPan.trim().toUpperCase();
    const aadhaar4 = kycAadhaar4.replace(/\D/g, '').slice(0, 4);
    const ifsc = kycIfsc.trim().toUpperCase();

    if (kycFullName.trim().length < 2) {
      setKycError('Enter your full legal name as printed on PAN.');
      return;
    }
    if (kycPhone.trim().length < 6) {
      setKycError('Enter a valid mobile number.');
      return;
    }
    if (kycCity.trim().length < 2) {
      setKycError('Enter your city.');
      return;
    }
    if (!/^[A-Z]{5}[0-9]{4}[A-Z]{1}$/.test(pan)) {
      setKycError('Enter a valid 10-character PAN number (example: ABCDE1234F).');
      return;
    }
    if (!/^[0-9]{4}$/.test(aadhaar4)) {
      setKycError('Enter only the last 4 digits of your Aadhaar number.');
      return;
    }
    if (ifsc && !/^[A-Z]{4}0[A-Z0-9]{6}$/.test(ifsc)) {
      setKycError('Enter a valid 11-character IFSC code (example: HDFC0001234).');
      return;
    }

    setKycBusy(true);
    try {
      await onSubmitKyc({
        fullName: kycFullName,
        phone: kycPhone,
        panNumber: pan,
        aadhaarLast4: aadhaar4,
        bankAccount: kycBankAccount,
        ifscCode: ifsc,
        upiId: kycUpi,
        city: kycCity,
      });
      setKycSuccess('KYC details submitted. Admin verification status will appear above.');
    } catch (err) {
      setKycError(err instanceof Error ? err.message : 'Unable to submit KYC details.');
    } finally {
      setKycBusy(false);
    }
  };

  const handleExportOrdersCsv = () => {
    const headers = [
      'Order Number',
      'Customer',
      'Phone',
      'City',
      'Hub',
      'Pre-Tax Subtotal (INR)',
      'Est. Metal Value (INR)',
      'Est. Making 29% (INR)',
      'Est. Net Making Pool 50% (INR)',
      'Est. Company Profit 50% (INR)',
      'GST 3% (INR)',
      'Delivery Fee (INR)',
      'Total (INR)',
      'Cap Added 2x Making (INR)',
      'UTR Reference',
      'Payment Verified',
      'Delivery Code',
      'Delivery Verified',
      'Order Status',
    ];
    const rows = orders.map((o) => {
      const split = estimateOrderMakingSplit(o);
      return [
        o.orderNumber,
        o.customerName,
        o.phone,
        o.city,
        o.hubName,
        o.subtotal,
        split.metalApprox,
        split.makingApprox,
        split.dailyPoolShare,
        split.companyProfit,
        o.gstAmount,
        o.deliveryFee,
        o.totalAmount,
        o.capAdded,
        o.paymentRef || '',
        o.paymentVerified ? 'Yes' : 'No',
        o.deliveryCode || '',
        o.deliveryVerified ? 'Yes' : 'No',
        statusDisplayLabel(o.status),
      ];
    });
    downloadCsv('orders_report.csv', headers, rows);
  };

  const handleExportUsersKycCsv = () => {
    const headers = [
      'Partner ID',
      'Name',
      'Email',
      'Phone',
      'City',
      'Self Buy Total (INR)',
      'Lifetime Cap 2x Making (INR)',
      'Total Earned (INR)',
      'KYC Status',
      'PAN Number',
      'Aadhaar Last 4',
      'Bank Account',
      'IFSC Code',
      'UPI ID',
      'Admin Note',
    ];
    const rows = userDirectory.map(({ user, kyc }) => [
      user?.partnerId || kyc?.partnerId || '',
      kyc?.fullName || user?.displayName || '',
      user?.email || kyc?.email || '',
      kyc?.phone || '',
      kyc?.city || '',
      user?.selfBuyTotal ?? 0,
      user?.lifetimeCap ?? 0,
      user?.totalEarned ?? 0,
      kycStatusLabel(kyc?.status),
      kyc?.panNumber || '',
      kyc?.aadhaarLast4 || '',
      kyc?.bankAccount || '',
      kyc?.ifscCode || '',
      kyc?.upiId || '',
      kyc?.adminNote || '',
    ]);
    downloadCsv('users_kyc_report.csv', headers, rows);
  };

  const tabs: { key: AccountSubTab; label: string; count?: number }[] = isAdmin
    ? [
        { key: 'orders', label: 'Orders', count: orders.length },
        { key: 'users_kyc', label: 'Users & KYC', count: userDirectory.length },
        { key: 'reports', label: 'Reports' },
        { key: 'applications', label: 'Franchise Apps', count: applications.length },
        { key: 'my_kyc', label: 'My KYC' },
      ]
    : [
        { key: 'orders', label: 'Orders', count: orders.length },
        { key: 'my_kyc', label: 'My KYC' },
        { key: 'applications', label: 'Franchise Apps', count: applications.length },
      ];

  const isKycLocked = userKyc?.status === 'verified';

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 md:py-16 space-y-10">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-6 border-b border-[#e4ddd0] pb-8">
        <div className="space-y-2">
          <p className="text-xs text-[#5c564b]">
            Member Account · {userProfile.email}
            {isAdmin ? ' · Administrator' : ' · Partner'}
            {' · '}KYC: <span className="text-[#1c1a17] font-medium">{kycStatusLabel(userKyc?.status)}</span>
          </p>
          <h1 className="font-display text-4xl font-semibold text-[#1c1a17]">
            {userProfile.displayName}
          </h1>
          <div className="flex items-center gap-3 text-sm pt-1">
            <span className="text-[#5c564b]">Partner ID:</span>
            <span className="font-mono font-semibold text-[#8c661c]">
              {userProfile.partnerId}
            </span>
            <button
              onClick={copyPartnerId}
              className="inline-flex items-center gap-1 text-xs text-[#5c564b] hover:text-[#1c1a17] cursor-pointer"
            >
              {copied ? <Check className="w-3.5 h-3.5" /> : <Copy className="w-3.5 h-3.5" />}
              {copied ? 'Copied' : 'Copy'}
            </button>
          </div>
        </div>
        <div className="flex items-center gap-3">
          {isAdmin && (
            <button
              onClick={async () => {
                await onSeedHubs();
                setAdminMsg('Default franchise hubs synchronized to Firestore.');
              }}
              className="px-4 py-2 text-xs font-medium border border-[#8c661c] text-[#8c661c] hover:bg-[#f5efe2] cursor-pointer"
            >
              Sync Default Hubs
            </button>
          )}
          <button
            onClick={onSignOut}
            className="px-4 py-2 text-xs font-medium border border-[#cfc5b3] text-[#1c1a17] hover:bg-[#f2efe9] cursor-pointer"
          >
            Sign Out
          </button>
        </div>
      </div>

      {/* Sub-navigation bar */}
      <div className="flex flex-wrap items-center gap-1 border-b border-[#e4ddd0] overflow-x-auto">
        {tabs.map((tab) => {
          const active = subTab === tab.key;
          return (
            <button
              key={tab.key}
              onClick={() => setSubTab(tab.key)}
              className={`px-4 py-2.5 text-xs font-medium whitespace-nowrap transition-colors border-b-2 cursor-pointer ${
                active
                  ? 'border-[#8c661c] text-[#1c1a17] bg-white'
                  : 'border-transparent text-[#5c564b] hover:text-[#1c1a17]'
              }`}
            >
              {tab.label}
              {typeof tab.count === 'number' ? ` (${tab.count})` : ''}
            </button>
          );
        })}
      </div>

      {adminMsg && (
        <p className="text-xs text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-4 py-2.5">
          {adminMsg}
        </p>
      )}

      {utrError && (
        <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-2.5">
          {utrError}
        </p>
      )}

      {/* ORDERS TAB */}
      {subTab === 'orders' && (
        <section className="space-y-4">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
              {isAdmin ? 'All Customer & Partner Orders' : 'My Jewellery Orders'}
            </h2>
            <p className="text-xs text-[#5c564b]">
              For IMPS / NEFT / RTGS or Dynamic UPI QR payments, submit your UTR/RRN below. Duplicate UTRs are blocked and verified against Company Bank statement.
            </p>
          </div>
          <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                  <th className="py-3 px-4">Order</th>
                  <th className="py-3 px-4">Items</th>
                  <th className="py-3 px-4">Payment / UTR</th>
                  <th className="py-3 px-4">Delivery Code</th>
                  <th className="py-3 px-4 text-right">Cap (2× Mkg)</th>
                  <th className="py-3 px-4 text-right">Total</th>
                  <th className="py-3 px-4">Status</th>
                  {isAdmin && <th className="py-3 px-4 text-right">Update</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4ddd0]">
                {orders.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 8 : 7} className="py-8 px-4 text-center text-xs text-[#5c564b]">
                      No orders placed yet.
                    </td>
                  </tr>
                ) : (
                  orders.map((order) => (
                    <tr key={order.orderId} className="hover:bg-[#faf8f4]">
                      <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1c1a17]">
                        {order.orderNumber}
                        <span className="block font-sans font-normal text-[10px] text-[#5c564b]">
                          {order.hubName}
                        </span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5c564b] max-w-[180px] truncate">
                        {order.itemsSummary.join(', ')}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {order.paymentVerified ? (
                          <span className="font-mono text-[#1c1a17] font-semibold">
                            Verified
                            {order.paymentRef ? (
                              <span className="block text-[10px] text-[#5c564b] font-normal">
                                {order.paymentRef}
                              </span>
                            ) : null}
                          </span>
                        ) : order.paymentRef ? (
                          <div className="space-y-1">
                            <span className="font-mono text-[#8c661c] font-medium block">
                              {order.paymentRef}
                            </span>
                            {isAdmin ? (
                              <button
                                onClick={async () => {
                                  setUtrError('');
                                  setUtrBusyId(order.orderId);
                                  try {
                                    await onVerifyPaymentRef(order.orderId);
                                  } catch (err) {
                                    setUtrError(err instanceof Error ? err.message : 'Unable to verify payment.');
                                  } finally {
                                    setUtrBusyId(null);
                                  }
                                }}
                                disabled={utrBusyId === order.orderId}
                                className="text-[11px] font-medium text-[#1c1a17] border border-[#8c661c] px-2 py-0.5 hover:bg-[#f5efe2] cursor-pointer"
                              >
                                {utrBusyId === order.orderId ? 'Verifying…' : 'Verify Bank Credit'}
                              </button>
                            ) : (
                              <span className="text-[10px] text-[#5c564b]">Pending bank check</span>
                            )}
                          </div>
                        ) : (
                          <div className="flex items-center gap-1.5">
                            <input
                              type="text"
                              placeholder="Enter UTR/RRN"
                              value={utrInputs[order.orderId] || ''}
                              onChange={(e) =>
                                setUtrInputs((prev) => ({
                                  ...prev,
                                  [order.orderId]: e.target.value
                                    .toUpperCase()
                                    .replace(/[^A-Z0-9-]/g, '')
                                    .slice(0, 32),
                                }))
                              }
                              className="w-28 px-2 py-1 text-[11px] font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                            />
                            <button
                              onClick={async () => {
                                setUtrError('');
                                setUtrBusyId(order.orderId);
                                try {
                                  await onSubmitPaymentRef(order.orderId, utrInputs[order.orderId] || '');
                                  setUtrInputs((prev) => ({ ...prev, [order.orderId]: '' }));
                                } catch (err) {
                                  setUtrError(err instanceof Error ? err.message : 'Invalid or duplicate UTR.');
                                } finally {
                                  setUtrBusyId(null);
                                }
                              }}
                              disabled={utrBusyId === order.orderId}
                              className="px-2 py-1 text-[11px] font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                            >
                              Submit
                            </button>
                          </div>
                        )}
                      </td>
                      <td className="py-3 px-4 text-xs">
                        {order.deliveryVerified ? (
                          <span className="font-mono text-[#5c564b]">Verified</span>
                        ) : order.deliveryCode ? (
                          <span className="font-mono font-semibold tracking-wider text-[#8c661c]">
                            {order.deliveryCode}
                            <span className="block font-sans font-normal text-[10px] text-[#5c564b]">
                              Share at handover
                            </span>
                          </span>
                        ) : (
                          <span className="text-[#5c564b]">Awaiting franchise</span>
                        )}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#8c661c]">
                        +{formatINR(order.capAdded)}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums font-semibold">
                        {formatINR(order.totalAmount)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#1c1a17]">
                        {statusDisplayLabel(order.status)}
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-right">
                          <select
                            value={order.status}
                            onChange={(e) =>
                              onUpdateOrderStatus(order.orderId, e.target.value as OrderStatus)
                            }
                            className="text-xs px-2 py-1 border border-[#cfc5b3] bg-white"
                          >
                            <option value="confirmed">Confirmed</option>
                            <option value="preparing">Preparing</option>
                            <option value="ready_pickup">Ready at Franchise</option>
                            <option value="delivered">Delivered</option>
                            <option value="cancelled">Cancelled</option>
                          </select>
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* MY KYC TAB */}
      {subTab === 'my_kyc' && (
        <section className="max-w-3xl space-y-6">
          <div className="space-y-1">
            <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
              Partner KYC &amp; Payout Verification
            </h2>
            <p className="text-xs text-[#5c564b]">
              Required for TDS compliance and verified bank/UPI payouts. For privacy protection, we store only the last 4 digits of your Aadhaar card.
            </p>
          </div>

          {/* Status Banner */}
          <div
            className={`border px-5 py-4 space-y-1 ${
              userKyc?.status === 'verified'
                ? 'bg-[#f5efe2] border-[#8c661c] text-[#1c1a17]'
                : userKyc?.status === 'rejected'
                ? 'bg-red-50 border-red-200 text-red-900'
                : 'bg-white border-[#e4ddd0] text-[#1c1a17]'
            }`}
          >
            <p className="text-xs font-medium">
              KYC Status: <span className="font-semibold">{kycStatusLabel(userKyc?.status)}</span>
              {userKyc?.status === 'verified' ? ' · Profile locked for payout safety' : ''}
            </p>
            {userKyc?.adminNote && (
              <p className="text-xs text-[#5c564b]">
                Admin Note: <span className="text-[#1c1a17]">{userKyc.adminNote}</span>
              </p>
            )}
            {!userKyc && (
              <p className="text-xs text-[#5c564b]">
                Submit your PAN, Aadhaar last 4 digits, and bank/UPI payout details below for Admin verification.
              </p>
            )}
          </div>

          {kycError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-2.5">
              {kycError}
            </p>
          )}
          {kycSuccess && (
            <p className="text-xs text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-4 py-2.5">
              {kycSuccess}
            </p>
          )}

          <form onSubmit={handleKycSubmit} className="bg-white border border-[#e4ddd0] p-6 md:p-8 space-y-5">
            <div className="grid sm:grid-cols-2 gap-5">
              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">Full Legal Name (as on PAN) *</span>
                <input
                  type="text"
                  required
                  disabled={isKycLocked}
                  value={kycFullName}
                  onChange={(e) => setKycFullName(e.target.value)}
                  placeholder="Rajesh Sharma"
                  className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">Mobile Number *</span>
                <input
                  type="tel"
                  required
                  disabled={isKycLocked}
                  value={kycPhone}
                  onChange={(e) => setKycPhone(e.target.value.slice(0, 20))}
                  placeholder="+91 9876543210"
                  className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">PAN Number (10 chars) *</span>
                <input
                  type="text"
                  required
                  disabled={isKycLocked}
                  value={kycPan}
                  onChange={(e) =>
                    setKycPan(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 10))
                  }
                  placeholder="ABCDE1234F"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">Aadhaar (Last 4 digits only for privacy) *</span>
                <input
                  type="text"
                  required
                  disabled={isKycLocked}
                  inputMode="numeric"
                  value={kycAadhaar4}
                  onChange={(e) => setKycAadhaar4(e.target.value.replace(/\D/g, '').slice(0, 4))}
                  placeholder="4829"
                  className="w-full px-3 py-2 text-sm font-mono tracking-widest bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">City *</span>
                <input
                  type="text"
                  required
                  disabled={isKycLocked}
                  value={kycCity}
                  onChange={(e) => setKycCity(e.target.value.slice(0, 80))}
                  placeholder="Jaipur"
                  className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">UPI ID (optional)</span>
                <input
                  type="text"
                  disabled={isKycLocked}
                  value={kycUpi}
                  onChange={(e) => setKycUpi(e.target.value.slice(0, 80))}
                  placeholder="name@okaxis"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">Bank Account Number (optional)</span>
                <input
                  type="text"
                  disabled={isKycLocked}
                  value={kycBankAccount}
                  onChange={(e) => setKycBankAccount(e.target.value.replace(/[^0-9A-Za-z]/g, '').slice(0, 24))}
                  placeholder="50100XXXXXXXXX"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>

              <label className="space-y-1.5 block">
                <span className="text-xs font-medium text-[#5c564b]">IFSC Code (optional)</span>
                <input
                  type="text"
                  disabled={isKycLocked}
                  value={kycIfsc}
                  onChange={(e) =>
                    setKycIfsc(e.target.value.toUpperCase().replace(/[^A-Z0-9]/g, '').slice(0, 11))
                  }
                  placeholder="HDFC0001234"
                  className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c] disabled:opacity-60"
                />
              </label>
            </div>

            {!isKycLocked && (
              <div className="pt-2 flex items-center justify-between gap-4 border-t border-[#e4ddd0]">
                <p className="text-[11px] text-[#5c564b]">
                  Never enter your full 12-digit Aadhaar number. Only last 4 digits are accepted.
                </p>
                <button
                  type="submit"
                  disabled={kycBusy}
                  className="px-6 py-2.5 bg-[#1c1a17] text-white text-xs font-medium hover:bg-[#35312b] disabled:opacity-50 whitespace-nowrap cursor-pointer"
                >
                  {kycBusy
                    ? 'Submitting…'
                    : userKyc?.status === 'rejected'
                    ? 'Resubmit KYC'
                    : userKyc
                    ? 'Update KYC'
                    : 'Submit KYC'}
                </button>
              </div>
            )}
          </form>
        </section>
      )}

      {/* ADMIN: USERS & KYC VERIFICATION TAB */}
      {isAdmin && subTab === 'users_kyc' && (
        <section className="space-y-5">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
                Users &amp; KYC Verification Queue
              </h2>
              <p className="text-xs text-[#5c564b] tabular-nums">
                Total Users: {reportSummary.totalUsersCount} · Verified KYC: {reportSummary.verifiedKycCount} · Pending KYC: {reportSummary.pendingKycCount} · Rejected: {reportSummary.rejectedKycCount} · Not Submitted: {reportSummary.notSubmittedCount}
              </p>
            </div>
            <button
              onClick={handleExportUsersKycCsv}
              className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#cfc5b3] bg-white text-[#1c1a17] hover:bg-[#f2efe9] whitespace-nowrap cursor-pointer"
            >
              <Download className="w-3.5 h-3.5" />
              Export Users &amp; KYC CSV
            </button>
          </div>

          {verifyError && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-4 py-2.5">
              {verifyError}
            </p>
          )}

          <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                  <th className="py-3 px-4">Partner / User</th>
                  <th className="py-3 px-4 text-right">Self Buy / 2× Cap</th>
                  <th className="py-3 px-4">PAN · Aadhaar</th>
                  <th className="py-3 px-4">Payout Info</th>
                  <th className="py-3 px-4">KYC Status</th>
                  <th className="py-3 px-4">Admin Note &amp; Action</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4ddd0]">
                {userDirectory.length === 0 ? (
                  <tr>
                    <td colSpan={6} className="py-8 px-4 text-center text-xs text-[#5c564b]">
                      No registered users found yet.
                    </td>
                  </tr>
                ) : (
                  userDirectory.map(({ uid, user, kyc }) => {
                    const noteVal = adminNotes[uid] ?? kyc?.adminNote ?? '';
                    const isBusy = kycVerifyBusyUid === uid;
                    return (
                      <tr key={uid} className="hover:bg-[#faf8f4] align-top">
                        <td className="py-3 px-4 text-xs">
                          <span className="font-medium text-[#1c1a17] block">
                            {kyc?.fullName || user?.displayName || 'Member'}
                          </span>
                          <span className="font-mono text-[11px] text-[#8c661c] block">
                            {user?.partnerId || kyc?.partnerId || '—'}
                          </span>
                          <span className="text-[11px] text-[#5c564b] block">
                            {user?.email || kyc?.email || '—'}
                          </span>
                          {kyc?.phone && (
                            <span className="text-[11px] text-[#5c564b] block">
                              {kyc.phone}{kyc.city ? ` · ${kyc.city}` : ''}
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                          <span className="block text-[#1c1a17]">{formatINR(user?.selfBuyTotal ?? 0)}</span>
                          <span className="block text-[11px] text-[#8c661c]">
                            Cap: {formatINR(user?.lifetimeCap ?? 0)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs font-mono">
                          {kyc ? (
                            <>
                              <span className="block text-[#1c1a17]">{kyc.panNumber}</span>
                              <span className="block text-[11px] text-[#5c564b]">
                                XXXX-XXXX-{kyc.aadhaarLast4}
                              </span>
                            </>
                          ) : (
                            <span className="font-sans text-[#5c564b]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs font-mono">
                          {kyc && (kyc.bankAccount || kyc.upiId) ? (
                            <>
                              {kyc.bankAccount && (
                                <span className="block text-[#1c1a17]">
                                  A/C: {kyc.bankAccount}
                                </span>
                              )}
                              {kyc.ifscCode && (
                                <span className="block text-[11px] text-[#5c564b]">
                                  IFSC: {kyc.ifscCode}
                                </span>
                              )}
                              {kyc.upiId && (
                                <span className="block text-[11px] text-[#5c564b]">
                                  UPI: {kyc.upiId}
                                </span>
                              )}
                            </>
                          ) : (
                            <span className="font-sans text-[#5c564b]">—</span>
                          )}
                        </td>
                        <td className="py-3 px-4 text-xs">
                          <span
                            className={`font-medium ${
                              kyc?.status === 'verified'
                                ? 'text-[#8c661c]'
                                : kyc?.status === 'rejected'
                                ? 'text-red-700'
                                : 'text-[#1c1a17]'
                            }`}
                          >
                            {kycStatusLabel(kyc?.status)}
                          </span>
                        </td>
                        <td className="py-3 px-4 text-xs min-w-[230px]">
                          {kyc ? (
                            <div className="space-y-2">
                              <input
                                type="text"
                                placeholder="Optional review note"
                                value={noteVal}
                                onChange={(e) =>
                                  setAdminNotes((prev) => ({ ...prev, [uid]: e.target.value.slice(0, 240) }))
                                }
                                className="w-full px-2.5 py-1.5 text-[11px] bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
                              />
                              <div className="flex items-center gap-2">
                                <button
                                  disabled={isBusy}
                                  onClick={async () => {
                                    setVerifyError('');
                                    setKycVerifyBusyUid(uid);
                                    try {
                                      await onVerifyKyc(uid, 'verified', noteVal);
                                    } catch (err) {
                                      setVerifyError(err instanceof Error ? err.message : 'Unable to verify KYC.');
                                    } finally {
                                      setKycVerifyBusyUid(null);
                                    }
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] disabled:opacity-50 cursor-pointer"
                                >
                                  {isBusy ? 'Saving…' : 'Verify'}
                                </button>
                                <button
                                  disabled={isBusy}
                                  onClick={async () => {
                                    setVerifyError('');
                                    setKycVerifyBusyUid(uid);
                                    try {
                                      await onVerifyKyc(uid, 'rejected', noteVal);
                                    } catch (err) {
                                      setVerifyError(err instanceof Error ? err.message : 'Unable to reject KYC.');
                                    } finally {
                                      setKycVerifyBusyUid(null);
                                    }
                                  }}
                                  className="px-2.5 py-1 text-[11px] font-medium border border-[#cfc5b3] text-[#1c1a17] hover:bg-[#f2efe9] disabled:opacity-50 cursor-pointer"
                                >
                                  Reject
                                </button>
                              </div>
                            </div>
                          ) : (
                            <span className="text-[#5c564b]">Awaiting user KYC submission</span>
                          )}
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}

      {/* ADMIN: BUSINESS & COMPLIANCE REPORTS TAB */}
      {isAdmin && subTab === 'reports' && (
        <section className="space-y-8">
          <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
            <div className="space-y-1">
              <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
                Business &amp; Compliance Reports
              </h2>
              <p className="text-xs text-[#5c564b]">
                Live totals excluding cancelled orders ({reportSummary.orderCount} active · {reportSummary.cancelledCount} cancelled). Pool split estimated from flat {FLAT_MAKING_PCT}% making charge.
              </p>
            </div>
            <div className="flex flex-wrap items-center gap-2">
              <button
                onClick={handleExportOrdersCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Orders CSV
              </button>
              <button
                onClick={handleExportUsersKycCsv}
                className="inline-flex items-center gap-1.5 px-3.5 py-2 text-xs font-medium border border-[#cfc5b3] bg-white text-[#1c1a17] hover:bg-[#f2efe9] whitespace-nowrap cursor-pointer"
              >
                <Download className="w-3.5 h-3.5" />
                Download Users &amp; KYC CSV
              </button>
            </div>
          </div>

          {/* 4-column KPI strip */}
          <div className="grid sm:grid-cols-2 lg:grid-cols-4 border border-[#e4ddd0] bg-white divide-y sm:divide-y-0 sm:divide-x divide-[#e4ddd0]">
            <div className="p-5 space-y-1">
              <p className="text-[11px] font-medium text-[#5c564b]">Total Sales (Pre-Tax)</p>
              <p className="font-mono text-2xl font-semibold text-[#1c1a17] tabular-nums">
                {formatINR(reportSummary.totalPreTax)}
              </p>
              <p className="text-[11px] text-[#5c564b] tabular-nums">
                Incl. GST: {formatINR(reportSummary.totalInclGst)} · GST {formatINR(reportSummary.totalGst)}
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-[11px] font-medium text-[#5c564b]">Bank Verified vs Pending UTR</p>
              <p className="font-mono text-2xl font-semibold text-[#1c1a17] tabular-nums">
                {formatINR(reportSummary.verifiedPayTotal)}
              </p>
              <p className="text-[11px] text-[#5c564b] tabular-nums">
                {reportSummary.verifiedPayCount} verified · Pending UTR: {formatINR(reportSummary.pendingUtrTotal)} ({reportSummary.pendingUtrCount})
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-[11px] font-medium text-[#5c564b]">Est. 50% Net Making Pool</p>
              <p className="font-mono text-2xl font-semibold text-[#8c661c] tabular-nums">
                {formatINR(reportSummary.totalEstimatedPool)}
              </p>
              <p className="text-[11px] text-[#5c564b] tabular-nums">
                Company Fixed 50%: {formatINR(reportSummary.totalCompanyProfit)}
              </p>
            </div>
            <div className="p-5 space-y-1">
              <p className="text-[11px] font-medium text-[#5c564b]">KYC &amp; 2× Making Cap Issued</p>
              <p className="font-mono text-2xl font-semibold text-[#1c1a17] tabular-nums">
                {reportSummary.verifiedKycCount}/{reportSummary.totalUsersCount}
              </p>
              <p className="text-[11px] text-[#5c564b] tabular-nums">
                Pending KYC: {reportSummary.pendingKycCount} · Cap: {formatINR(reportSummary.totalCapIssued)}
              </p>
            </div>
          </div>

          {/* Order-by-order financial & tax report */}
          <div className="space-y-3">
            <h3 className="font-display text-xl font-semibold text-[#1c1a17]">
              Order-by-Order Financial &amp; Tax Ledger
            </h3>
            <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
              <table className="w-full text-left border-collapse text-sm">
                <thead>
                  <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                    <th className="py-3 px-4">Order #</th>
                    <th className="py-3 px-4">Customer</th>
                    <th className="py-3 px-4 text-right">Pre-Tax</th>
                    <th className="py-3 px-4 text-right">Est. Making</th>
                    <th className="py-3 px-4 text-right">GST</th>
                    <th className="py-3 px-4 text-right">Total</th>
                    <th className="py-3 px-4">Payment / UTR</th>
                    <th className="py-3 px-4 text-right">Cap Added</th>
                    <th className="py-3 px-4">Delivery</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#e4ddd0]">
                  {orders.length === 0 ? (
                    <tr>
                      <td colSpan={9} className="py-8 px-4 text-center text-xs text-[#5c564b]">
                        No orders recorded yet.
                      </td>
                    </tr>
                  ) : (
                    orders.map((order) => {
                      const split = estimateOrderMakingSplit(order);
                      return (
                        <tr key={order.orderId} className="hover:bg-[#faf8f4]">
                          <td className="py-3 px-4 font-mono text-xs font-semibold text-[#1c1a17]">
                            {order.orderNumber}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#1c1a17]">
                            {order.customerName}
                            <span className="block text-[10px] text-[#5c564b]">{order.city}</span>
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                            {formatINR(order.subtotal)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#5c564b]">
                            {formatINR(split.makingApprox)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#5c564b]">
                            {formatINR(order.gstAmount)}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs tabular-nums font-semibold">
                            {formatINR(order.totalAmount)}
                          </td>
                          <td className="py-3 px-4 text-xs">
                            {order.paymentVerified ? (
                              <span className="text-[#8c661c] font-medium">Verified</span>
                            ) : order.paymentRef ? (
                              <span className="text-[#1c1a17] font-mono text-[11px]">
                                Pending ({order.paymentRef})
                              </span>
                            ) : (
                              <span className="text-[#5c564b]">Unpaid / No UTR</span>
                            )}
                          </td>
                          <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#8c661c]">
                            {formatINR(order.capAdded)}
                          </td>
                          <td className="py-3 px-4 text-xs text-[#1c1a17]">
                            {statusDisplayLabel(order.status)}
                          </td>
                        </tr>
                      );
                    })
                  )}
                </tbody>
              </table>
            </div>
          </div>
        </section>
      )}

      {/* FRANCHISE APPLICATIONS TAB */}
      {subTab === 'applications' && (
        <section className="space-y-4">
          <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
            {isAdmin ? 'Franchise Applications Queue' : 'My Franchise Applications'}
          </h2>
          <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
            <table className="w-full text-left border-collapse text-sm">
              <thead>
                <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                  <th className="py-3 px-4">Applicant</th>
                  <th className="py-3 px-4">Tier</th>
                  <th className="py-3 px-4">Location</th>
                  <th className="py-3 px-4 text-right">Deposit</th>
                  <th className="py-3 px-4">Status</th>
                  {isAdmin && <th className="py-3 px-4 text-right">Action</th>}
                </tr>
              </thead>
              <tbody className="divide-y divide-[#e4ddd0]">
                {applications.length === 0 ? (
                  <tr>
                    <td colSpan={isAdmin ? 6 : 5} className="py-8 px-4 text-center text-xs text-[#5c564b]">
                      No franchise applications submitted yet.
                    </td>
                  </tr>
                ) : (
                  applications.map((app) => (
                    <tr key={app.appId} className="hover:bg-[#faf8f4]">
                      <td className="py-3 px-4 text-xs font-medium text-[#1c1a17]">
                        {app.applicantName}
                        <span className="block text-[#5c564b] font-normal">{app.phone}</span>
                      </td>
                      <td className="py-3 px-4 text-xs text-[#1c1a17]">
                        {tierDisplayLabel(app.tier)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#5c564b]">
                        {app.city}, {app.state} · {app.pincode}
                      </td>
                      <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                        {formatINR(app.investmentReady)}
                      </td>
                      <td className="py-3 px-4 text-xs text-[#1c1a17]">
                        {statusDisplayLabel(app.status)}
                      </td>
                      {isAdmin && (
                        <td className="py-3 px-4 text-right space-x-2">
                          {app.status !== 'approved' && app.status !== 'rejected' ? (
                            <>
                              <button
                                onClick={() => onUpdateApplicationStatus(app.appId, 'approved')}
                                className="text-xs font-medium text-[#8c661c] hover:underline cursor-pointer"
                              >
                                Approve
                              </button>
                              <button
                                onClick={() => onUpdateApplicationStatus(app.appId, 'rejected')}
                                className="text-xs font-medium text-[#5c564b] hover:underline cursor-pointer"
                              >
                                Reject
                              </button>
                            </>
                          ) : (
                            <span className="text-xs text-[#5c564b]">Final</span>
                          )}
                        </td>
                      )}
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>
        </section>
      )}
    </div>
  );
}
