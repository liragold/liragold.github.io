import { useMemo, useState } from 'react';
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
} from 'recharts';
import {
  DAILY_CAP_PCT,
  FLAT_MAKING_PCT,
  LEVEL_20_DEPTHS,
  MAKING_CAP_MULTIPLIER,
  MAX_LEVELS,
  NET_MAKING_POOL_PCT,
  POOL_DIRECT_SHARE_PCT,
  POOL_MATCH_SHARE_PCT,
  computeOrderUnitEconomics,
  formatINR,
  simulatePlanEarnings,
} from '../data/catalog';
import { PlanLang } from '../types';

interface PlanViewProps {
  lang: PlanLang;
  onLangChange: (lang: PlanLang) => void;
  onNavigateStore: () => void;
  onNavigateTeam: () => void;
}

export function PlanView({
  lang,
  onLangChange,
  onNavigateStore,
  onNavigateTeam,
}: PlanViewProps) {
  const [selfGoldValue, setSelfGoldValue] = useState(100000);
  const [leftMakingBV, setLeftMakingBV] = useState(58000);
  const [rightMakingBV, setRightMakingBV] = useState(29000);
  const [dailyOrders, setDailyOrders] = useState(100);
  const [totalMatchedBVToday, setTotalMatchedBVToday] = useState(5800000);

  const sim = useMemo(
    () =>
      simulatePlanEarnings({
        selfGoldValue,
        leftMakingBV,
        rightMakingBV,
        dailyOrders,
        totalMatchedBVToday,
      }),
    [selfGoldValue, leftMakingBV, rightMakingBV, dailyOrders, totalMatchedBVToday]
  );

  // Per ₹1,00,000 gold reference breakout
  const unit = useMemo(
    () => computeOrderUnitEconomics(100000, Math.round(100000 * (FLAT_MAKING_PCT / 100))),
    []
  );

  const chartData = [
    { name: 'Your Match Share', amount: sim.userWeightedMatchRaw },
    { name: 'Daily Cap (10%)', amount: sim.dailyCap },
    { name: 'Paid Today', amount: sim.payableMatchingToday },
    { name: 'Overflow Flush', amount: sim.matchingOverflowFlushed },
  ];

  const isHi = lang === 'hinglish';

  return (
    <div className="max-w-[1200px] mx-auto px-6 py-12 md:py-16 space-y-16">
      {/* Header + Language Toggle */}
      <div className="flex flex-col md:flex-row md:items-end justify-between gap-6 border-b border-[#e4ddd0] pb-8">
        <div className="space-y-3 max-w-2xl">
          <p className="text-xs text-[#5c564b] tracking-wide">
            {isHi
              ? 'Finalized Zero-Loss Plan · Flat 29% Making · 2× Making Cap'
              : 'Finalized Zero-Loss Architecture · Flat 29% Making · 2× Making Cap'}
          </p>
          <h1 className="font-display text-4xl md:text-5xl font-semibold leading-[1.08] text-[#1c1a17]">
            {isHi
              ? '2× Making Cap · 50% Net Making Daily Pool'
              : '2× Making Cap · 50% Net Making Daily Pool'}
          </h1>
          <p className="text-[15px] leading-relaxed text-[#5c564b]">
            {isHi
              ? 'Asli gold/silver value ko kabhi touch nahi kiya jata. Har order ke Net Making Margin ka 50% fixed company profit aur 50% Daily Pool (Direct 20% + 20-Level Weighted Matching 80%) me jaata hai — Zero-Loss mathematically guaranteed.'
              : 'Raw gold and silver metal value is never touched. 50% of every order’s Net Making Margin locks in as fixed company profit, while 50% funds the Daily Reward Pool (20% Direct + 80% 20-Level Weighted Team Matching).'}
          </p>
        </div>

        <div className="flex items-center gap-1 p-1 bg-[#f2efe9] border border-[#e4ddd0] self-start shrink-0">
          <button
            onClick={() => onLangChange('hinglish')}
            className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              isHi ? 'bg-white text-[#1c1a17] shadow-xs' : 'text-[#5c564b] hover:text-[#1c1a17]'
            }`}
          >
            Hinglish
          </button>
          <button
            onClick={() => onLangChange('english')}
            className={`px-3.5 py-1.5 text-xs font-medium whitespace-nowrap shrink-0 transition-colors cursor-pointer ${
              !isHi ? 'bg-white text-[#1c1a17] shadow-xs' : 'text-[#5c564b] hover:text-[#1c1a17]'
            }`}
          >
            English
          </button>
        </div>
      </div>

      {/* 4 Core Rules Strip */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 border-y border-[#e4ddd0] divide-y sm:divide-y-0 sm:divide-x divide-[#e4ddd0] bg-white">
        <div className="p-6 space-y-2">
          <p className="text-xs text-[#5c564b]">01. Lifetime Cap (Finalized)</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#1c1a17]">
            {MAKING_CAP_MULTIPLIER}× Making
          </p>
          <p className="text-sm text-[#5c564b] leading-relaxed">
            {isHi
              ? '₹1L gold + ₹29k making par Lifetime Cap = ₹58,000. Repurchase se cap auto badhta hai.'
              : 'On ₹1L gold + ₹29k making, Lifetime Cap equals ₹58,000. New orders raise your cap automatically.'}
          </p>
        </div>
        <div className="p-6 space-y-2">
          <p className="text-xs text-[#5c564b]">02. Daily Cap</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#8c661c]">
            {(DAILY_CAP_PCT * 100).toFixed(0)}%
          </p>
          <p className="text-sm text-[#5c564b] leading-relaxed">
            {isHi
              ? 'Lifetime cap ka 10% rozana limit (= Making ka 20%/din). Extra payout flush hota hai.'
              : '10% of active 2× Making cap per day (= 20% of making daily). Excess matching bonus flushes.'}
          </p>
        </div>
        <div className="p-6 space-y-2">
          <p className="text-xs text-[#5c564b]">03. Net Making Pool</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#1c1a17]">
            {(NET_MAKING_POOL_PCT * 100).toFixed(0)}% / {(100 - NET_MAKING_POOL_PCT * 100).toFixed(0)}%
          </p>
          <p className="text-sm text-[#5c564b] leading-relaxed">
            {isHi
              ? '50% Net Making Daily Pool (Direct 20% + Match 80%) aur 50% Company Fixed Profit.'
              : '50% of Net Making feeds the Daily Pool (20% Direct + 80% Matching); 50% locks in as company profit.'}
          </p>
        </div>
        <div className="p-6 space-y-2">
          <p className="text-xs text-[#5c564b]">04. Payment &amp; Delivery</p>
          <p className="font-mono text-3xl font-semibold tabular-nums text-[#1c1a17]">
            0% QR Fee
          </p>
          <p className="text-sm text-[#5c564b] leading-relaxed">
            {isHi
              ? 'Gold check karke Company Dynamic UPI QR par pay karein — gateway ₹0 aur bulk franchise stock.'
              : 'Inspect BIS gold at counter, pay via Company Dynamic UPI QR at 0% fee with 6-digit handover code.'}
          </p>
        </div>
      </div>

      {/* Per ₹1,00,000 Gold Exact Unit Breakout */}
      <section className="bg-white border border-[#e4ddd0] p-6 md:p-8 space-y-5">
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
            {isHi ? '₹1,00,000 Gold par Exact Profit & Pool Breakout' : 'Per ₹1,00,000 Gold Unit Economics'}
          </h2>
          <p className="text-xs text-[#5c564b]">
            Flat {FLAT_MAKING_PCT}% Making · Company Dynamic UPI QR (₹0 Gateway) · Bulk Franchise Stock
          </p>
        </div>
        <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-6 gap-4 pt-2 border-t border-[#e4ddd0]">
          <div>
            <p className="text-[11px] text-[#5c564b]">Gross Making (29%)</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#1c1a17]">{formatINR(unit.makingCharge)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5c564b]">Karigar + BIS (8%)</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#5c564b]">−{formatINR(unit.karigarCost)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5c564b]">Franchise (2%+₹150)</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#5c564b]">−{formatINR(unit.franchiseCost)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#5c564b]">Box + Bulk Transit</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#5c564b]">−{formatINR(unit.packingCost)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#8c661c] font-medium">50% Daily Pool</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#8c661c]">{formatINR(unit.dailyPoolContribution)}</p>
          </div>
          <div>
            <p className="text-[11px] text-[#1c1a17] font-medium">50% Company Profit</p>
            <p className="font-mono text-lg font-semibold tabular-nums text-[#1c1a17]">{formatINR(unit.companyNetProfit)}</p>
          </div>
        </div>
      </section>

      {/* Interactive Calculator */}
      <section className="space-y-8">
        <div className="flex flex-col sm:flex-row sm:items-end justify-between gap-4">
          <div className="space-y-1">
            <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
              {isHi ? 'Live 2× Making Cap & Daily Pool Calculator' : 'Live 2× Making Cap & Pool Simulator'}
            </h2>
            <p className="text-sm text-[#5c564b]">
              {isHi
                ? 'Formula: (Aapka Matched Making BV ÷ Aaj ka Total Matched BV) × Daily Matching Pool.'
                : 'Formula: (Your Matched Making BV ÷ Total Matched BV Today) × Today’s Matching Pool.'}
            </p>
          </div>
          <div className="flex flex-wrap items-center gap-3">
            <button
              onClick={onNavigateStore}
              className="px-4 py-2 text-xs font-medium bg-[#1c1a17] text-white hover:bg-[#35312b] transition-colors whitespace-nowrap cursor-pointer"
            >
              Shop to Activate 2× Cap
            </button>
            <button
              onClick={onNavigateTeam}
              className="px-4 py-2 text-xs font-medium border border-[#cfc5b3] text-[#1c1a17] hover:bg-[#f2efe9] transition-colors whitespace-nowrap cursor-pointer"
            >
              Open Team Matching Tree
            </button>
          </div>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-stretch">
          {/* Controls */}
          <div className="lg:col-span-5 bg-white border border-[#e4ddd0] p-6 space-y-5">
            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1c1a17]">
                  {isHi ? 'Self Gold Value (29% Making)' : 'Self Gold Value (29% Making)'}
                </label>
                <span className="font-mono text-sm font-semibold tabular-nums text-[#8c661c]">
                  {formatINR(selfGoldValue)} <span className="text-xs text-[#5c564b]">({formatINR(sim.selfMaking)} Mkg)</span>
                </span>
              </div>
              <input
                type="range"
                min={20000}
                max={1000000}
                step={10000}
                value={selfGoldValue}
                onChange={(e) => setSelfGoldValue(Number(e.target.value))}
                className="w-full accent-[#8c661c] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1c1a17]">
                  Left Team Making BV (100%)
                </label>
                <span className="font-mono text-sm font-medium tabular-nums text-[#1c1a17]">
                  {formatINR(leftMakingBV)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={500000}
                step={5000}
                value={leftMakingBV}
                onChange={(e) => setLeftMakingBV(Number(e.target.value))}
                className="w-full accent-[#1c1a17] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1c1a17]">
                  Right Team Making BV (100%)
                </label>
                <span className="font-mono text-sm font-medium tabular-nums text-[#1c1a17]">
                  {formatINR(rightMakingBV)}
                </span>
              </div>
              <input
                type="range"
                min={0}
                max={500000}
                step={5000}
                value={rightMakingBV}
                onChange={(e) => setRightMakingBV(Number(e.target.value))}
                className="w-full accent-[#1c1a17] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1c1a17]">
                  {isHi ? 'Aaj ke Total Orders (₹1L eq.)' : 'Company Daily Orders (₹1L eq.)'}
                </label>
                <span className="font-mono text-sm font-medium tabular-nums text-[#1c1a17]">
                  {dailyOrders} orders
                </span>
              </div>
              <input
                type="range"
                min={10}
                max={500}
                step={10}
                value={dailyOrders}
                onChange={(e) => setDailyOrders(Number(e.target.value))}
                className="w-full accent-[#8c661c] cursor-pointer"
              />
            </div>

            <div>
              <div className="flex items-baseline justify-between mb-1.5">
                <label className="text-sm font-medium text-[#1c1a17]">
                  {isHi ? 'Total Matched BV Today (L1–L20)' : 'Total Matched BV Today (L1–L20)'}
                </label>
                <span className="font-mono text-sm font-medium tabular-nums text-[#1c1a17]">
                  {formatINR(totalMatchedBVToday)}
                </span>
              </div>
              <input
                type="range"
                min={100000}
                max={20000000}
                step={100000}
                value={totalMatchedBVToday}
                onChange={(e) => setTotalMatchedBVToday(Number(e.target.value))}
                className="w-full accent-[#1c1a17] cursor-pointer"
              />
            </div>

            <div className="pt-4 border-t border-[#e4ddd0] space-y-2 text-xs text-[#5c564b]">
              <div className="flex justify-between">
                <span>Daily Total Pool (50% Net Making)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">{formatINR(sim.totalDailyPool)}</span>
              </div>
              <div className="flex justify-between">
                <span>Direct Pool ({(POOL_DIRECT_SHARE_PCT * 100).toFixed(0)}%) / Match Pool ({(POOL_MATCH_SHARE_PCT * 100).toFixed(0)}%)</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">
                  {formatINR(sim.directPoolSlice)} / {formatINR(sim.matchPoolSlice)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Company Fixed Profit Today</span>
                <span className="font-mono tabular-nums text-[#8c661c] font-semibold">
                  {formatINR(sim.companyFixedProfit)}
                </span>
              </div>
              <div className="flex justify-between">
                <span>Carry Forward Left / Right BV</span>
                <span className="font-mono tabular-nums text-[#1c1a17]">
                  {formatINR(sim.carryLeftBV)} / {formatINR(sim.carryRightBV)}
                </span>
              </div>
            </div>
          </div>

          {/* Output & Chart */}
          <div className="lg:col-span-7 bg-white border border-[#e4ddd0] p-6 flex flex-col justify-between gap-6">
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 pb-6 border-b border-[#e4ddd0]">
              <div>
                <p className="text-xs text-[#5c564b]">2× Making Life Cap</p>
                <p className="font-mono text-xl font-semibold tabular-nums mt-1">{formatINR(sim.lifetimeCap)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5c564b]">Daily Cap (10%)</p>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#8c661c] mt-1">{formatINR(sim.dailyCap)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5c564b]">Paid Today</p>
                <p className="font-mono text-xl font-semibold tabular-nums text-[#1c1a17] mt-1">{formatINR(sim.payableMatchingToday)}</p>
              </div>
              <div>
                <p className="text-xs text-[#5c564b]">Days to Max Cap</p>
                <p className="font-mono text-xl font-semibold tabular-nums mt-1">
                  {sim.daysToMaxCap ? `${sim.daysToMaxCap} days` : '—'}
                </p>
              </div>
            </div>

            <div className="h-[260px] w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData} margin={{ top: 8, right: 8, left: 0, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e4ddd0" vertical={false} />
                  <XAxis
                    dataKey="name"
                    tick={{ fill: '#5c564b', fontSize: 12 }}
                    axisLine={{ stroke: '#e4ddd0' }}
                    tickLine={false}
                  />
                  <YAxis
                    tick={{ fill: '#5c564b', fontSize: 11 }}
                    axisLine={false}
                    tickLine={false}
                    tickFormatter={(v) => `₹${Math.round(v / 1000)}k`}
                  />
                  <Tooltip
                    formatter={(val) => [formatINR(Number(val)), 'Amount']}
                    contentStyle={{
                      backgroundColor: '#1c1a17',
                      border: 'none',
                      color: '#faf8f4',
                      fontSize: '12px',
                    }}
                  />
                  <Bar dataKey="amount" fill="#8c661c" radius={[2, 2, 0, 0]} maxBarSize={52} />
                </BarChart>
              </ResponsiveContainer>
            </div>

            <div className="flex flex-wrap items-center justify-between gap-4 text-xs text-[#5c564b] pt-2 border-t border-[#e4ddd0]">
              <span>
                Your Matched BV: <strong className="font-mono text-[#1c1a17] tabular-nums">{formatINR(sim.matchedBV)}</strong>
              </span>
              <span>
                Overflow Flushed Over Cap:{' '}
                <strong className="font-mono text-[#8c661c] tabular-nums">{formatINR(sim.matchingOverflowFlushed)}</strong>
              </span>
            </div>
          </div>
        </div>
      </section>

      {/* 20-Level Weighted Matching Tracking Table */}
      <section className="space-y-6">
        <div className="space-y-1">
          <h2 className="font-display text-3xl font-semibold text-[#1c1a17]">
            {isHi ? `${MAX_LEVELS}-Level Weighted Matching Scope` : `${MAX_LEVELS}-Level Weighted Matching Scope`}
          </h2>
          <p className="text-sm text-[#5c564b]">
            {isHi
              ? 'Har order ka Making BV upar ke 20 upline levels tak Left/Right leg me add hota hai aur Daily Matching Pool se weighted pro-rata share milta hai — company cost fixed rehti hai.'
              : 'Every order’s Making-Only BV propagates up 20 upline levels into Left/Right legs, earning a weighted pro-rata share from the Daily Matching Pool — company cost never exceeds 50% of Net Making.'}
          </p>
        </div>

        <div className="overflow-x-auto bg-white border border-[#e4ddd0]">
          <table className="w-full text-left border-collapse text-sm">
            <thead>
              <tr className="border-b border-[#e4ddd0] bg-[#f2efe9] text-xs font-medium text-[#5c564b]">
                <th className="py-3 px-4">Level Depth</th>
                <th className="py-3 px-4">Depth Tier</th>
                <th className="py-3 px-4 text-right">Max Tree Slots (2^L)</th>
                <th className="py-3 px-4 text-right">BV Propagated</th>
                <th className="py-3 px-4 text-right">Payout Source</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-[#e4ddd0]">
              {LEVEL_20_DEPTHS.map((row) => (
                <tr key={row.level} className="hover:bg-[#faf8f4] transition-colors">
                  <td className="py-2.5 px-4 font-mono text-xs font-semibold tabular-nums text-[#1c1a17]">
                    L{String(row.level).padStart(2, '0')}
                  </td>
                  <td className="py-2.5 px-4 text-[#1c1a17]">{row.tierLabel}</td>
                  <td className="py-2.5 px-4 text-right font-mono tabular-nums text-[#5c564b]">
                    {row.maxMembers.toLocaleString('en-IN')}
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-xs text-[#1c1a17]">
                    100% Making BV
                  </td>
                  <td className="py-2.5 px-4 text-right font-mono text-xs text-[#8c661c] font-medium">
                    Daily Pool Pro-Rata
                  </td>
                </tr>
              ))}
              <tr className="bg-[#f2efe9] font-semibold">
                <td className="py-3 px-4 text-xs" colSpan={3}>
                  Company Maximum Risk Guarantee
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs text-[#1c1a17]">
                  50% Net Making Pool
                </td>
                <td className="py-3 px-4 text-right font-mono text-xs text-[#8c661c]">
                  Zero Loss Fixed Profit
                </td>
              </tr>
            </tbody>
          </table>
        </div>
      </section>

      {/* Capping Rules in Prose */}
      <section className="grid grid-cols-1 md:grid-cols-3 gap-8 pt-6 border-t border-[#e4ddd0]">
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
            {isHi ? '1. Repurchase se 2× Cap Upgrade' : '1. Automatic 2× Making Cap Upgrade'}
          </h3>
          <p className="text-sm leading-relaxed text-[#5c564b]">
            {isHi
              ? 'Naye order ke making charge par 2× Lifetime Cap aur uska 10% Daily Cap turant judta hai — jisse active leaders regular repurchase karte rehte hain.'
              : 'Every repeat jewellery order raises your Lifetime Cap by 2× its making charge and raises your Daily Cap by 10% of that amount automatically.'}
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
            {isHi ? '2. Auto Team Matching (Left → Right, Up → Down)' : '2. Auto Spillover Team Matching Tree'}
          </h3>
          <p className="text-sm leading-relaxed text-[#5c564b]">
            {isHi
              ? 'Har naya member bina manual leg ke upar se neeche aur Left se Right khali slot me automatic place hota hai — sabhi members ko barabar spillover benefit.'
              : 'Every new partner fills the next open slot top-to-bottom, left-to-right automatically so spillover benefits every member evenly.'}
          </p>
        </div>
        <div className="space-y-2">
          <h3 className="font-display text-2xl font-semibold text-[#1c1a17]">
            {isHi ? '3. Direct Franchise + 0% UPI QR' : '3. Direct Franchise + 0% UPI QR'}
          </h3>
          <p className="text-sm leading-relaxed text-[#5c564b]">
            {isHi
              ? 'Single Direct Franchise bulk stock leti hai (kam transit insurance) aur customer gold check karke Company Dynamic UPI QR par ₹0 gateway fee me pay karta hai.'
              : 'Single Direct Franchise buys bulk stock (low transit insurance), while customers inspect gold and pay straight to Company Dynamic UPI QR at 0% fee.'}
          </p>
        </div>
      </section>
    </div>
  );
}
