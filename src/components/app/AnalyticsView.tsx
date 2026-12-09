'use client';

// src/components/app/AnalyticsView.tsx
// Workspace Messaging Analytics backed by live workspace message & contact records.

import React, { useState, useEffect, useMemo } from 'react';
import { useWorkspace } from '@/components/workspace/WorkspaceProvider';
import {
  Send, Eye, RefreshCw, ArrowDownLeft, Download, Inbox
} from 'lucide-react';
import {
  BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer
} from 'recharts';

interface WorkspaceMessage {
  id: string;
  direction?: string;
  status?: string;
  timestamp?: string;
  content?: string;
  senderId?: string;
  recipientId?: string;
}

// ─── Gauge Chart (Custom SVG) ───
function GaugeChart({ value }: { value: number }) {
  const clamped = Math.max(0, Math.min(100, value));
  const radius = 80;
  const strokeWidth = 14;
  const center = 100;
  const startAngle = 180;
  const endAngle = 360;
  const totalAngle = endAngle - startAngle;
  const valueAngle = startAngle + (clamped / 100) * totalAngle;

  const polarToCartesian = (angle: number) => {
    const rad = (angle * Math.PI) / 180;
    return {
      x: center + radius * Math.cos(rad),
      y: center + radius * Math.sin(rad),
    };
  };

  const describeArc = (start: number, end: number) => {
    const s = polarToCartesian(start);
    const e = polarToCartesian(end);
    const largeArcFlag = end - start > 180 ? 1 : 0;
    return `M ${s.x} ${s.y} A ${radius} ${radius} 0 ${largeArcFlag} 1 ${e.x} ${e.y}`;
  };

  const needleAngle = startAngle + (clamped / 100) * totalAngle;
  const needleLength = radius - 20;
  const needleRad = (needleAngle * Math.PI) / 180;
  const needleTip = {
    x: center + needleLength * Math.cos(needleRad),
    y: center + needleLength * Math.sin(needleRad),
  };

  return (
    <svg viewBox="0 0 200 130" className="w-full max-w-[220px] mx-auto">
      <path
        d={describeArc(startAngle, endAngle)}
        fill="none"
        stroke="#E2E8F0"
        strokeWidth={strokeWidth}
        strokeLinecap="round"
      />
      {clamped > 0 && (
        <path
          d={describeArc(startAngle, Math.min(valueAngle, endAngle - 0.5))}
          fill="none"
          stroke="#16A34A"
          strokeWidth={strokeWidth}
          strokeLinecap="round"
          className="transition-all duration-700"
        />
      )}
      <line
        x1={center}
        y1={center}
        x2={needleTip.x}
        y2={needleTip.y}
        stroke="#0F172A"
        strokeWidth="2.5"
        strokeLinecap="round"
      />
      <circle cx={center} cy={center} r="5" fill="#0F172A" />
      <text x="25" y="115" className="text-[11px] fill-slate-400" textAnchor="middle">0%</text>
      <text x="175" y="115" className="text-[11px] fill-slate-400" textAnchor="middle">100%</text>
    </svg>
  );
}

// ─── Custom Tooltip ───
const CustomTooltip = ({ active, payload, label }: any) => {
  if (active && payload && payload.length) {
    return (
      <div className="bg-white rounded-xl shadow-md border border-slate-200 px-3.5 py-2.5">
        <p className="text-xs font-semibold text-slate-900 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <p key={i} className="text-xs text-slate-600">
            <span className="inline-block w-2 h-2 rounded-sm mr-1.5" style={{ background: p.color }} />
            {p.name}: <span className="font-semibold text-slate-900 tabular-nums">{p.value}</span>
          </p>
        ))}
      </div>
    );
  }
  return null;
};

export default function AnalyticsView() {
  const { activeWorkspace, activeContacts } = useWorkspace();
  const [mounted, setMounted] = useState(false);
  const [rangeDays, setRangeDays] = useState<'7' | '30' | 'all'>('30');
  const [messages, setMessages] = useState<WorkspaceMessage[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => { setMounted(true); }, []);

  const fetchMetrics = async () => {
    if (!activeWorkspace) return;
    setLoading(true);
    try {
      const res = await fetch(`/api/messages?workspaceId=${activeWorkspace.id}`);
      const data = await res.json();
      if (data.success && Array.isArray(data.messages)) {
        setMessages(data.messages);
      } else {
        setMessages([]);
      }
    } catch {
      setMessages([]);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchMetrics();
  }, [activeWorkspace?.id]);

  const filteredMessages = useMemo(() => {
    if (rangeDays === 'all') return messages;
    const cutoff = Date.now() - Number(rangeDays) * 86400000;
    return messages.filter(m => !m.timestamp || new Date(m.timestamp).getTime() >= cutoff);
  }, [messages, rangeDays]);

  const metrics = useMemo(() => {
    const outbound = filteredMessages.filter(m => (m.direction || '').toUpperCase() === 'OUTBOUND');
    const inbound = filteredMessages.filter(m => (m.direction || '').toUpperCase() === 'INBOUND');

    const sentTotal = outbound.length;
    const deliveredTotal = outbound.filter(m => {
      const st = (m.status || '').toUpperCase();
      return st === 'DELIVERED' || st === 'READ';
    }).length;
    const readTotal = outbound.filter(m => (m.status || '').toUpperCase() === 'READ').length;
    const failedTotal = outbound.filter(m => (m.status || '').toUpperCase() === 'FAILED').length;

    const deliveryRate = sentTotal > 0 ? Math.round((deliveredTotal / sentTotal) * 100) : 0;
    const readRate = deliveredTotal > 0 ? Math.round((readTotal / deliveredTotal) * 100) : 0;

    // Contact Engagement Rate = unique outbound contacts who replied / unique outbound contacts
    const outboundContacts = new Set(
      outbound.map(m => String(m.recipientId || '').replace(/\D/g, '').slice(-10)).filter(Boolean)
    );
    const inboundContacts = new Set(
      inbound.map(m => String(m.senderId || '').replace(/\D/g, '').slice(-10)).filter(Boolean)
    );
    const repliedContacts = Array.from(outboundContacts).filter(p => inboundContacts.has(p)).length;
    const engagementRate = outboundContacts.size > 0
      ? Math.round((repliedContacts / outboundContacts.size) * 100)
      : 0;

    return {
      sentTotal,
      deliveredTotal,
      readTotal,
      failedTotal,
      inboundTotal: inbound.length,
      repliedContacts,
      outboundContactCount: outboundContacts.size,
      deliveryRate,
      readRate,
      engagementRate,
    };
  }, [filteredMessages]);

  const dailyBarData = useMemo(() => {
    const numDays = rangeDays === '7' ? 7 : 10;
    const now = new Date();
    const rows = [];
    for (let i = numDays - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const iso = d.toISOString().slice(0, 10);
      const dayLabel = d.toLocaleDateString(undefined, { month: 'short', day: 'numeric' });
      const dayMsgs = filteredMessages.filter(m => String(m.timestamp || '').startsWith(iso));
      const outbound = dayMsgs.filter(m => (m.direction || '').toUpperCase() === 'OUTBOUND').length;
      const inbound = dayMsgs.filter(m => (m.direction || '').toUpperCase() === 'INBOUND').length;
      rows.push({ day: dayLabel, outbound, inbound });
    }
    return rows;
  }, [filteredMessages, rangeDays]);

  const funnelSteps = [
    { name: 'Outbound Sent', count: metrics.sentTotal, percent: metrics.sentTotal > 0 ? 100 : 0, color: '#16A34A' },
    { name: 'Delivered', count: metrics.deliveredTotal, percent: metrics.deliveryRate, color: '#22C55E' },
    { name: 'Read (of Delivered)', count: metrics.readTotal, percent: metrics.readRate, color: '#4ADE80' },
    { name: 'Engaged Contacts', count: metrics.repliedContacts, percent: metrics.engagementRate, color: '#0284C7' },
  ];

  const statusBreakdown = [
    { status: 'Sent / Queued', count: Math.max(0, metrics.sentTotal - metrics.deliveredTotal - metrics.failedTotal) },
    { status: 'Delivered', count: Math.max(0, metrics.deliveredTotal - metrics.readTotal) },
    { status: 'Read', count: metrics.readTotal },
    { status: 'Failed', count: metrics.failedTotal },
    { status: 'Inbound Received', count: metrics.inboundTotal },
  ];

  const handleExportFilteredCsv = () => {
    if (!activeWorkspace) return;
    const headers = ['Message ID', 'Workspace ID', 'Direction', 'Status', 'Sender', 'Recipient', 'Timestamp', 'Content'];
    const escape = (val: unknown) => `"${String(val ?? '').replace(/"/g, '""')}"`;
    const rows = filteredMessages.map(m => [
      m.id,
      activeWorkspace.id,
      m.direction || '',
      m.status || '',
      m.senderId || '',
      m.recipientId || '',
      m.timestamp || '',
      m.content || '',
    ].map(escape).join(','));
    const csv = [headers.join(','), ...rows].join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${activeWorkspace.id}-analytics-${rangeDays}d-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  if (!activeWorkspace) return null;

  const isEmpty = !loading && filteredMessages.length === 0;

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC] p-6 lg:p-8 font-sans">
      <div className="max-w-[1400px] mx-auto space-y-6">

        {/* ─── Header ─── */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-slate-900 tracking-tight">Workspace Analytics</h1>
            <p className="text-sm text-slate-500 mt-0.5">
              Live messaging metrics for <span className="font-semibold text-[#16A34A]">{activeWorkspace.name}</span>
            </p>
          </div>
          <div className="flex items-center gap-2.5 flex-wrap">
            <div className="flex items-center gap-1 bg-white border border-slate-200 rounded-lg p-1">
              {([
                { id: '7', label: '7 Days' },
                { id: '30', label: '30 Days' },
                { id: 'all', label: 'All Time' },
              ] as const).map(opt => (
                <button
                  key={opt.id}
                  onClick={() => setRangeDays(opt.id)}
                  className={`px-3 py-1.5 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    rangeDays === opt.id
                      ? 'bg-[#16A34A] text-white'
                      : 'text-slate-600 hover:bg-slate-100'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
            <button
              onClick={handleExportFilteredCsv}
              className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <Download size={13} />
              <span>Export CSV</span>
            </button>
            <button
              onClick={fetchMetrics}
              disabled={loading}
              className="flex items-center gap-1.5 bg-white border border-slate-200 hover:bg-slate-50 rounded-lg px-3.5 py-2 text-xs font-semibold text-slate-700 cursor-pointer"
            >
              <RefreshCw size={13} className={loading ? 'animate-spin' : ''} />
              <span>Refresh</span>
            </button>
          </div>
        </div>

        {/* Empty State Banner when no messages exist in selected timeframe */}
        {isEmpty && (
          <div className="bg-white rounded-xl border border-slate-200 p-8 text-center">
            <div className="w-10 h-10 rounded-lg bg-slate-100 text-slate-500 flex items-center justify-center mx-auto mb-3">
              <Inbox size={20} />
            </div>
            <h3 className="text-sm font-bold text-slate-900">No messages recorded in this timeframe</h3>
            <p className="text-xs text-slate-500 mt-1">
              Switch to &ldquo;All Time&rdquo; or send/receive messages in {activeWorkspace.name} to populate live analytics.
            </p>
          </div>
        )}

        {/* ─── Top Row: 3 Metric Cards ─── */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-5">

          {/* A. Delivery Rate Gauge */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Delivery Rate</h3>
            {mounted && <GaugeChart value={metrics.deliveryRate} />}
            <div className="text-center mt-2">
              <span className="text-3xl font-bold text-slate-900 tabular-nums">{metrics.deliveryRate}%</span>
              <p className="text-xs text-slate-500 font-medium mt-1">
                {metrics.deliveredTotal} of {metrics.sentTotal} outbound messages delivered
              </p>
            </div>
          </div>

          {/* B. Daily Outbound vs Inbound Bar Chart */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Daily Message Volume</h3>
            {isEmpty ? (
              <div className="h-[180px] flex items-center justify-center text-xs text-slate-400">
                No message volume in selected window
              </div>
            ) : mounted && (
              <ResponsiveContainer width="100%" height={180}>
                <BarChart data={dailyBarData} barGap={4}>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip content={<CustomTooltip />} />
                  <Bar dataKey="outbound" name="Outbound" fill="#16A34A" radius={[4, 4, 0, 0]} barSize={16} />
                  <Bar dataKey="inbound" name="Inbound" fill="#0284C7" radius={[4, 4, 0, 0]} barSize={16} />
                </BarChart>
              </ResponsiveContainer>
            )}
            <div className="flex items-center gap-4 mt-2 justify-center">
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#16A34A]" /> Outbound
              </span>
              <span className="flex items-center gap-1.5 text-xs font-medium text-slate-600">
                <span className="w-2.5 h-2.5 rounded-sm bg-[#0284C7]" /> Inbound
              </span>
            </div>
          </div>

          {/* C. Engagement Funnel */}
          <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-2xs flex flex-col justify-between">
            <h3 className="text-sm font-bold text-slate-900 mb-4">Delivery &amp; Engagement Funnel</h3>
            <div className="space-y-3.5">
              {funnelSteps.map((step) => (
                <div key={step.name} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <span className="font-semibold text-slate-700">{step.name}</span>
                    <span className="font-mono text-slate-900 tabular-nums">
                      {step.count} ({step.percent}%)
                    </span>
                  </div>
                  <div className="w-full h-2.5 rounded-full bg-slate-100 overflow-hidden">
                    <div
                      className="h-full rounded-full transition-all duration-500"
                      style={{ width: `${step.percent}%`, backgroundColor: step.color }}
                    />
                  </div>
                </div>
              ))}
            </div>
            <div className="mt-4 pt-3 border-t border-slate-100 text-xs text-slate-500 flex items-center justify-between">
              <span>Workspace contacts</span>
              <span className="font-mono font-semibold text-slate-900 tabular-nums">{activeContacts.length}</span>
            </div>
          </div>
        </div>

        {/* ─── Bottom Row: Status Breakdown + Key Totals ─── */}
        <div className="grid grid-cols-1 lg:grid-cols-5 gap-5">

          {/* Message Status Table (3 cols) */}
          <div className="lg:col-span-3 bg-white rounded-xl border border-slate-200 shadow-2xs overflow-hidden">
            <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between">
              <h3 className="text-sm font-bold text-slate-900">Message Status Breakdown</h3>
              <span className="text-xs text-slate-500 font-mono tabular-nums">{filteredMessages.length} total messages</span>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="border-b border-slate-100 bg-slate-50/70">
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Status</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Count</th>
                    <th className="text-left px-6 py-3 text-xs font-semibold text-slate-500 uppercase tracking-wider">Share</th>
                  </tr>
                </thead>
                <tbody>
                  {isEmpty ? (
                    <tr>
                      <td colSpan={3} className="px-6 py-8 text-center text-xs text-slate-400">
                        No status records in selected timeframe
                      </td>
                    </tr>
                  ) : statusBreakdown.map((row) => {
                    const share = filteredMessages.length > 0 ? Math.round((row.count / filteredMessages.length) * 100) : 0;
                    return (
                      <tr key={row.status} className="border-b border-slate-50 last:border-0">
                        <td className="px-6 py-3.5 text-sm font-semibold text-slate-900">{row.status}</td>
                        <td className="px-6 py-3.5 text-sm font-mono text-slate-700 tabular-nums">{row.count}</td>
                        <td className="px-6 py-3.5">
                          <div className="flex items-center gap-2">
                            <div className="w-20 h-1.5 rounded-full bg-slate-100 overflow-hidden">
                              <div className="h-full rounded-full bg-[#16A34A]" style={{ width: `${share}%` }} />
                            </div>
                            <span className="text-xs font-mono text-slate-600 tabular-nums">{share}%</span>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>

          {/* Summary Cards (2 cols) */}
          <div className="lg:col-span-2 space-y-4">
            <div className="bg-white rounded-xl border border-slate-200 p-5 shadow-2xs space-y-3">
              <h3 className="text-sm font-bold text-slate-900">Channel Totals</h3>
              {[
                { label: 'Outbound Messages', value: metrics.sentTotal, icon: Send },
                { label: 'Inbound Replies', value: metrics.inboundTotal, icon: ArrowDownLeft },
                { label: 'Read Confirmations', value: metrics.readTotal, icon: Eye },
              ].map((item) => {
                const Icon = item.icon;
                return (
                  <div key={item.label} className="flex items-center justify-between p-3.5 rounded-lg bg-slate-50 border border-slate-200/70">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16A34A]">
                        <Icon size={16} />
                      </div>
                      <span className="text-xs font-semibold text-slate-600">{item.label}</span>
                    </div>
                    <span className="text-lg font-bold text-slate-900 font-mono tabular-nums">{item.value}</span>
                  </div>
                );
              })}
            </div>

            <div className="grid grid-cols-2 gap-3">
              <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-2xs">
                <p className="text-2xl font-bold text-[#16A34A] tabular-nums">{metrics.readRate}%</p>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">Read Rate (of Del.)</p>
              </div>
              <div className="bg-white rounded-xl border border-slate-200 p-4 text-center shadow-2xs">
                <p className="text-2xl font-bold text-slate-900 tabular-nums">{metrics.engagementRate}%</p>
                <p className="text-[11px] font-semibold text-slate-500 uppercase tracking-wider mt-1">Contact Reply Rate</p>
              </div>
            </div>
          </div>

        </div>

      </div>
    </div>
  );
}
