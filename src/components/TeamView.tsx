import { useMemo, useState } from 'react';
import { CommissionLog, TeamNode, UserProfile } from '../types';
import {
  DAILY_CAP_PCT,
  DIRECT_BONUS_PCT,
  LEVEL_20_DEPTHS,
  MATCHING_PCT,
  findNextAutoPlacement,
  formatINR,
} from '../data/catalog';

interface TeamViewProps {
  isSignedIn: boolean;
  userProfile: UserProfile | null;
  teamNodes: TeamNode[];
  commissionLogs: CommissionLog[];
  onSignIn: () => Promise<void>;
  onAddPartner: (payload: {
    partnerName: string;
    orderValue: number;
    isDirect: boolean;
  }) => Promise<void>;
  onNavigateStore: () => void;
}

export function TeamView({
  isSignedIn,
  userProfile,
  teamNodes,
  commissionLogs,
  onSignIn,
  onAddPartner,
  onNavigateStore,
}: TeamViewProps) {
  const [partnerName, setPartnerName] = useState('');
  const [orderValue, setOrderValue] = useState(50000);
  const [isDirect, setIsDirect] = useState(true);
  const [submitting, setSubmitting] = useState(false);
  const [feedback, setFeedback] = useState('');
  const [error, setError] = useState('');

  const rootCode = userProfile?.partnerId || 'SK-ROOT';
  const chronologicalNodes = useMemo(
    () => [...teamNodes].sort((a, b) => a.nodeId.localeCompare(b.nodeId)),
    [teamNodes]
  );

  const nextSlot = useMemo(
    () => findNextAutoPlacement(chronologicalNodes, rootCode),
    [chronologicalNodes, rootCode]
  );

  // Build lookup for visual L0 -> L1 -> L2 slots
  const childrenByParent = useMemo(() => {
    const map = new Map<string, { left?: TeamNode; right?: TeamNode }>();
    for (const node of chronologicalNodes) {
      const entry = map.get(node.parentCode) || {};
      if (node.leg === 'left' && !entry.left) entry.left = node;
      if (node.leg === 'right' && !entry.right) entry.right = node;
      map.set(node.parentCode, entry);
    }
    return map;
  }, [chronologicalNodes]);

  const rootKids = childrenByParent.get(rootCode) || {};
  const l1Left = rootKids.left;
  const l1Right = rootKids.right;
  const l2Slots = [
    { parent: l1Left?.partnerCode, leg: 'left' as const, node: l1Left ? childrenByParent.get(l1Left.partnerCode)?.left : undefined },
    { parent: l1Left?.partnerCode, leg: 'right' as const, node: l1Left ? childrenByParent.get(l1Left.partnerCode)?.right : undefined },
    { parent: l1Right?.partnerCode, leg: 'left' as const, node: l1Right ? childrenByParent.get(l1Right.partnerCode)?.left : undefined },
    { parent: l1Right?.partnerCode, leg: 'right' as const, node: l1Right ? childrenByParent.get(l1Right.partnerCode)?.right : undefined },
  ];

  const selfBuy = userProfile?.selfBuyTotal ?? 0;
  const lifetimeCap = userProfile?.lifetimeCap ?? 0;
  const dailyCap = userProfile?.dailyCap ?? 0;
  const earnedToday = userProfile?.earnedToday ?? 0;
  const totalEarned = userProfile?.totalEarned ?? 0;
  const remainingLifetime = Math.max(0, lifetimeCap - totalEarned);
  const capPctUsed = lifetimeCap > 0 ? Math.min(100, (totalEarned / lifetimeCap) * 100) : 0;
  const dailyPctUsed = dailyCap > 0 ? Math.min(100, (earnedToday / dailyCap) * 100) : 0;
  const leftBV = userProfile?.leftBV ?? 0;
  const rightBV = userProfile?.rightBV ?? 0;
  const matchedBV = Math.min(leftBV, rightBV);
  const directCount = userProfile?.directCount ?? 0;

  const levelStats = useMemo(() => {
    const counts = new Map<number, number>();
    const vols = new Map<number, number>();
    for (const node of teamNodes) {
      counts.set(node.depth, (counts.get(node.depth) || 0) + 1);
      vols.set(node.depth, (vols.get(node.depth) || 0) + node.bvValue);
    }
    return { counts, vols };
  }, [teamNodes]);

  const handlePlacePartner = async (e: React.FormEvent) => {
    e.preventDefault();
    setError('');
    setFeedback('');
    if (!isSignedIn) {
      setError('Please sign in with Google to auto-place a partner.');
      return;
    }
    if (partnerName.trim().length < 2) {
      setError('Enter a valid partner name.');
      return;
    }
    try {
      setSubmitting(true);
      await onAddPartner({
        partnerName: partnerName.trim(),
        orderValue,
        isDirect,
      });
      setPartnerName('');
      setFeedback(
        `Auto-placed into ${nextSlot.leg.toUpperCase()} slot under ${nextSlot.parentCode} (Level ${nextSlot.depth}). Direct 5% & matching 5% calculated.`
      );
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Unable to save placement.');
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 md:py-16 space-y-12">
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#e4ddd0] pb-8">
        <div className="space-y-2 max-w-2xl">
          <p className="text-xs text-[#5c564b]">
            Automatic Top-to-Bottom, Left-to-Right Team Matching · 5% Direct · 5% Matching
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold text-[#1c1a17]">
            Direct &amp; Team Matching Dashboard
          </h1>
          <p className="text-sm text-[#5c564b]">
            Every new joining automatically fills the next open slot from Top to Bottom and Left to Right so spillover benefits every member equally.
          </p>
        </div>
        {!isSignedIn ? (
          <button
            onClick={onSignIn}
            className="px-5 py-2.5 text-sm font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Sign In to Activate Partner ID
          </button>
        ) : (
          <div className="text-left md:text-right shrink-0">
            <p className="text-xs text-[#5c564b]">Partner ID</p>
            <p className="font-mono text-lg font-semibold text-[#1c1a17]">{rootCode}</p>
          </div>
        )}
      </div>

      {/* 4-Col KPI Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#e4ddd0] divide-y sm:divide-y-0 sm:divide-x divide-[#e4ddd0] bg-white">
        <div className="p-6 space-y-1.5">
          <p className="text-xs text-[#5c564b]">Lifetime Cap (2× Making)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1c1a17]">
            {formatINR(lifetimeCap)}
          </p>
          <p className="text-xs text-[#5c564b]">
            Self Buy: <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(selfBuy)}</span> · Rem:{' '}
            <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(remainingLifetime)}</span>
          </p>
        </div>
        <div className="p-6 space-y-1.5">
          <p className="text-xs text-[#5c564b]">Daily Cap ({(DAILY_CAP_PCT * 100).toFixed(0)}%)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#8c661c]">
            {formatINR(dailyCap)}
          </p>
          <p className="text-xs text-[#5c564b]">
            Earned Today: <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(earnedToday)}</span>
          </p>
        </div>
        <div className="p-6 space-y-1.5">
          <p className="text-xs text-[#5c564b]">Left / Right Team BV</p>
          <p className="font-mono text-xl font-semibold tabular-nums text-[#1c1a17]">
            {formatINR(leftBV)} / {formatINR(rightBV)}
          </p>
          <p className="text-xs text-[#5c564b]">
            Matched 1:1: <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(matchedBV)}</span>
          </p>
        </div>
        <div className="p-6 space-y-1.5">
          <p className="text-xs text-[#5c564b]">Total Earned (Direct 5% + Match 5%)</p>
          <p className="font-mono text-2xl font-semibold tabular-nums text-[#1c1a17]">
            {formatINR(totalEarned)}
          </p>
          <p className="text-xs text-[#5c564b]">
            Direct Active: <span className="font-mono tabular-nums text-[#1c1a17]">{directCount}</span>
          </p>
        </div>
      </div>

      {/* Cap Progress Bars */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div className="bg-white border border-[#e4ddd0] p-6 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#1c1a17]">Lifetime Cap Utilization</span>
            <span className="font-mono tabular-nums text-[#5c564b]">
              {capPctUsed.toFixed(1)}% of {formatINR(lifetimeCap)}
            </span>
          </div>
          <div className="h-2 w-full bg-[#f2efe9] overflow-hidden">
            <div
              className="h-full bg-[#1c1a17] transition-all duration-300"
              style={{ width: `${capPctUsed}%` }}
            />
          </div>
          {lifetimeCap === 0 && (
            <div className="flex items-center justify-between gap-3 pt-1">
              <p className="text-xs text-[#5c564b]">
                Place your first jewellery order to activate your 2× Making lifetime cap.
              </p>
              <button
                onClick={onNavigateStore}
                className="text-xs font-medium text-[#8c661c] hover:underline whitespace-nowrap cursor-pointer"
              >
                Shop Now
              </button>
            </div>
          )}
        </div>

        <div className="bg-white border border-[#e4ddd0] p-6 space-y-3">
          <div className="flex items-center justify-between text-xs">
            <span className="font-medium text-[#1c1a17]">Today&apos;s 10% Daily Cap</span>
            <span className="font-mono tabular-nums text-[#5c564b]">
              {dailyPctUsed.toFixed(1)}% of {formatINR(dailyCap)}
            </span>
          </div>
          <div className="h-2 w-full bg-[#f2efe9] overflow-hidden">
            <div
              className="h-full bg-[#8c661c] transition-all duration-300"
              style={{ width: `${dailyPctUsed}%` }}
            />
          </div>
          <p className="text-xs text-[#5c564b]">
            Carry Forward Left: <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(userProfile?.carryLeftBV ?? 0)}</span>
            {' · '}
            Right: <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(userProfile?.carryRightBV ?? 0)}</span>
          </p>
        </div>
      </div>

      {/* Auto Team Matching Tree Visual + Add Partner Form */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-start">
        <div className="lg:col-span-8 bg-white border border-[#e4ddd0] p-6 space-y-6">
          <div className="flex flex-wrap items-baseline justify-between gap-2">
            <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
              Automatic Spillover Tree (Top → Down, Left → Right)
            </h2>
            <span className="text-xs text-[#5c564b]">
              {(DIRECT_BONUS_PCT * 100).toFixed(0)}% Direct · {(MATCHING_PCT * 100).toFixed(0)}% Matching
            </span>
          </div>

          <div className="flex flex-col items-center py-2 space-y-0">
            {/* Level 0: Root */}
            <div className="border border-[#1c1a17] bg-[#faf8f4] px-6 py-3 text-center min-w-[200px]">
              <p className="text-[11px] text-[#5c564b]">Level 0 · Root ({rootCode})</p>
              <p className="font-medium text-sm text-[#1c1a17]">
                {userProfile?.displayName || 'Your Account'}
              </p>
              <p className="font-mono text-xs text-[#8c661c]">Cap {formatINR(lifetimeCap)}</p>
            </div>
            <div className="w-px h-5 bg-[#cfc5b3]" />
            <div className="w-1/2 h-px bg-[#cfc5b3]" />

            {/* Level 1 */}
            <div className="grid grid-cols-2 w-full gap-4">
              {[
                { leg: 'left' as const, node: l1Left },
                { leg: 'right' as const, node: l1Right },
              ].map((slot) => {
                const isNext =
                  nextSlot.parentCode === rootCode && nextSlot.leg === slot.leg;
                return (
                  <div key={slot.leg} className="flex flex-col items-center">
                    <div className="w-px h-5 bg-[#cfc5b3]" />
                    <div
                      className={`w-full border p-3 text-center ${
                        isNext
                          ? 'border-[#8c661c] bg-[#f5efe2]'
                          : 'border-[#e4ddd0] bg-[#faf8f4]'
                      }`}
                    >
                      <p className="text-[11px] text-[#5c564b] capitalize">
                        L1 · {slot.leg} {isNext ? '(Next Auto Slot)' : ''}
                      </p>
                      {slot.node ? (
                        <>
                          <p className="text-sm font-semibold text-[#1c1a17] truncate">
                            {slot.node.partnerName}
                          </p>
                          <p className="font-mono text-[11px] text-[#8c661c]">
                            {slot.node.partnerCode} · {formatINR(slot.node.bvValue)}
                          </p>
                        </>
                      ) : (
                        <p className="text-xs text-[#5c564b] py-1">Open for spillover</p>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>

            {/* Level 2 (4 auto-fill positions) */}
            <div className="w-full pt-4">
              <p className="text-[11px] text-[#5c564b] text-center mb-2">
                Level 2 Spillover Queue (fills left → right automatically)
              </p>
              <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                {l2Slots.map((slot, idx) => {
                  const isNext =
                    Boolean(slot.parent) &&
                    nextSlot.parentCode === slot.parent &&
                    nextSlot.leg === slot.leg;
                  return (
                    <div
                      key={idx}
                      className={`border p-2.5 text-center ${
                        isNext
                          ? 'border-[#8c661c] bg-[#f5efe2]'
                          : 'border-[#e4ddd0] bg-white'
                      }`}
                    >
                      <p className="text-[10px] text-[#5c564b] capitalize">
                        Slot {idx + 1} · {slot.leg}
                      </p>
                      {slot.node ? (
                        <>
                          <p className="text-xs font-medium text-[#1c1a17] truncate">
                            {slot.node.partnerName}
                          </p>
                          <p className="font-mono text-[10px] text-[#8c661c]">
                            {formatINR(slot.node.bvValue)}
                          </p>
                        </>
                      ) : (
                        <p className="text-[11px] text-[#5c564b] py-0.5">
                          {isNext ? 'Next Auto' : 'Open'}
                        </p>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {teamNodes.length > 0 && (
            <div className="border-t border-[#e4ddd0] pt-4 space-y-2">
              <p className="text-xs font-medium text-[#1c1a17]">
                All Placed Partners ({teamNodes.length})
              </p>
              <div className="overflow-x-auto">
                <table className="w-full text-left text-xs border-collapse">
                  <thead>
                    <tr className="text-[#5c564b] border-b border-[#e4ddd0]">
                      <th className="py-1.5 pr-3">Partner</th>
                      <th className="py-1.5 pr-3">Parent</th>
                      <th className="py-1.5 pr-3">Slot</th>
                      <th className="py-1.5 text-right">Order BV</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#e4ddd0]">
                    {teamNodes.slice(0, 10).map((n) => (
                      <tr key={n.nodeId}>
                        <td className="py-1.5 pr-3 text-[#1c1a17] font-medium">
                          {n.partnerName} <span className="font-mono text-[#5c564b]">{n.partnerCode}</span>
                        </td>
                        <td className="py-1.5 pr-3 font-mono text-[#5c564b]">{n.parentCode}</td>
                        <td className="py-1.5 pr-3 capitalize text-[#5c564b]">
                          {n.leg} · L{n.depth}
                        </td>
                        <td className="py-1.5 text-right font-mono tabular-nums text-[#1c1a17]">
                          {formatINR(n.bvValue)}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </div>

        {/* Auto-Place Partner Form */}
        <form
          onSubmit={handlePlacePartner}
          className="lg:col-span-4 bg-white border border-[#e4ddd0] p-6 space-y-4"
        >
          <div className="space-y-1">
            <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
              Auto-Place New Partner
            </h3>
            <p className="text-xs text-[#5c564b]">
              No manual leg selection needed. System fills the next available slot from Top-to-Bottom, Left-to-Right automatically.
            </p>
          </div>

          <div className="bg-[#f5efe2] border border-[#e4ddd0] p-3 text-xs space-y-1">
            <p className="text-[#5c564b]">Next Automatic Position:</p>
            <p className="font-mono font-semibold text-[#1c1a17]">
              {nextSlot.leg.toUpperCase()} under {nextSlot.parentCode} · Level {nextSlot.depth}
            </p>
            <p className="text-[11px] text-[#8c661c]">
              Credits to {nextSlot.rootLeg.toUpperCase()} team leg for 5% matching
            </p>
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#5c564b]">Partner Name</label>
            <input
              type="text"
              value={partnerName}
              onChange={(e) => setPartnerName(e.target.value)}
              placeholder="e.g. Rajesh Verma"
              className="w-full px-3 py-2 text-sm bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
            />
          </div>

          <div className="space-y-1">
            <label className="text-xs font-medium text-[#5c564b]">Making-Only BV (100% of Making Charge)</label>
            <input
              type="number"
              min={5000}
              max={5000000}
              step={5000}
              value={orderValue}
              onChange={(e) => setOrderValue(Math.max(0, Number(e.target.value) || 0))}
              className="w-full px-3 py-2 text-sm font-mono bg-[#faf8f4] border border-[#cfc5b3] focus:outline-none focus:border-[#8c661c]"
            />
          </div>

          <label className="flex items-start gap-2.5 text-xs text-[#1c1a17] cursor-pointer pt-1">
            <input
              type="checkbox"
              checked={isDirect}
              onChange={(e) => setIsDirect(e.target.checked)}
              className="mt-0.5 accent-[#8c661c]"
            />
            <span>
              Direct referral sponsored by me (adds <strong>5% Direct Bonus</strong> even when auto-spilled to deeper level)
            </span>
          </label>

          {error && (
            <p className="text-xs text-red-700 bg-red-50 border border-red-200 px-3 py-2">
              {error}
            </p>
          )}
          {feedback && (
            <p className="text-xs text-[#1c1a17] bg-[#f5efe2] border border-[#e4ddd0] px-3 py-2">
              {feedback}
            </p>
          )}

          <button
            type="submit"
            disabled={submitting}
            className="w-full py-2.5 px-4 bg-[#1c1a17] text-white text-sm font-medium hover:bg-[#35312b] disabled:opacity-50 transition-colors cursor-pointer"
          >
            {submitting ? 'Auto-Placing…' : 'Auto-Place & Calculate Income'}
          </button>
        </form>
      </div>

      {/* 20-Level Team & Volume Tracker (Matching Propagation Depth) */}
      <div className="space-y-4">
        <div className="flex flex-wrap items-baseline justify-between gap-2">
          <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
            20-Level Team &amp; BV Tracker
          </h2>
          <p className="text-xs text-[#5c564b]">
            All 20 levels feed 5% 1:1 team matching (no extra 12% pool)
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-5 border-t border-l border-[#e4ddd0] bg-white">
          {LEVEL_20_DEPTHS.map((lvl) => {
            const members = levelStats.counts.get(lvl.level) || 0;
            const vol = levelStats.vols.get(lvl.level) || 0;
            return (
              <div
                key={lvl.level}
                className={`p-3.5 border-r border-b border-[#e4ddd0] space-y-1 ${
                  members > 0 ? 'bg-[#faf8f4]' : 'bg-white opacity-80'
                }`}
              >
                <div className="flex items-center justify-between text-xs">
                  <span className="font-mono font-semibold text-[#1c1a17]">
                    L{String(lvl.level).padStart(2, '0')}
                  </span>
                  <span className="font-mono text-[#8c661c] tabular-nums">
                    {members} {members === 1 ? 'member' : 'members'}
                  </span>
                </div>
                <p className="font-mono text-[11px] tabular-nums text-[#5c564b]">
                  {formatINR(vol)} BV
                </p>
              </div>
            );
          })}
        </div>
      </div>

      {/* Commission Ledger Table */}
      <div className="space-y-4">
        <h2 className="font-display text-2xl font-semibold text-[#1c1a17]">
          Payout &amp; Capping Ledger
        </h2>
        <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                <th className="py-3 px-4">Type</th>
                <th className="py-3 px-4">Description</th>
                <th className="py-3 px-4 text-right">Raw</th>
                <th className="py-3 px-4 text-right">Cap Limit</th>
                <th className="py-3 px-4 text-right">Paid</th>
                <th className="py-3 px-4 text-right">Carry Forward BV</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4ddd0]">
              {commissionLogs.length === 0 ? (
                <tr>
                  <td colSpan={6} className="py-8 px-4 text-center text-xs text-[#5c564b]">
                    No payout entries yet. Place an order to activate your cap, then auto-place partners.
                  </td>
                </tr>
              ) : (
                commissionLogs.map((log) => (
                  <tr key={log.logId} className="hover:bg-[#faf8f4]">
                    <td className="py-3 px-4 text-xs font-medium capitalize text-[#1c1a17]">
                      {log.type.replace('_', ' ')}
                    </td>
                    <td className="py-3 px-4 text-xs text-[#5c564b]">{log.note}</td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums">
                      {formatINR(log.rawAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#5c564b]">
                      {formatINR(log.capApplied)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums font-semibold text-[#8c661c]">
                      {formatINR(log.paidAmount)}
                    </td>
                    <td className="py-3 px-4 text-right font-mono text-xs tabular-nums text-[#5c564b]">
                      {formatINR(log.carryForwardBV)}
                    </td>
                  </tr>
                ))
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
