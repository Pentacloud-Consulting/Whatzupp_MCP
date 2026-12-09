'use client';

// src/components/app/DashboardView.tsx
// Pixel-Perfect Enterprise SaaS Dashboard for WhatZupp Platform

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useWorkspace } from '@/components/workspace/WorkspaceProvider';
import { useAuth } from '@/components/auth/AuthProvider';
import { motion } from 'framer-motion';
import {
  ResponsiveContainer, AreaChart, Area, XAxis, YAxis, Tooltip, CartesianGrid,
} from 'recharts';
import {
  Users2, MessageSquare, Send, UserPlus,
  Zap, Plus, Download, Megaphone, LayoutTemplate,
  TrendingUp, Eye, MousePointerClick, CheckCheck, Sparkles, Activity,
  Calendar, BarChart3, ArrowRight
} from 'lucide-react';

// ─── Sparkline SVG Component ───
function Sparkline({ data, color = '#16A34A' }: { data: number[]; color?: string }) {
  const safeData = data.length >= 2 ? data : [0, 0];
  const max = Math.max(...safeData, 1);
  const w = 90, h = 32, px = 2;
  const points = safeData.map((v, i) => {
    const x = px + (i / (safeData.length - 1)) * (w - 2 * px);
    const y = h - px - ((v / max) * (h - 2 * px));
    return `${x},${y}`;
  }).join(' ');
  const areaPoints = `${px},${h - px} ${points} ${w - px},${h - px}`;

  return (
    <svg viewBox={`0 0 ${w} ${h}`} className="w-22 h-8 shrink-0">
      <defs>
        <linearGradient id={`spark-${color.replace('#', '')}`} x1="0" y1="0" x2="0" y2="1">
          <stop offset="0%" stopColor={color} stopOpacity="0.3" />
          <stop offset="100%" stopColor={color} stopOpacity="0.0" />
        </linearGradient>
      </defs>
      <polygon points={areaPoints} fill={`url(#spark-${color.replace('#', '')})`} />
      <polyline points={points} fill="none" stroke={color} strokeWidth="2" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

// ─── Custom Recharts Tooltip ───
const ChartTooltip = ({ active, payload, label }: any) => {
  if (active && payload?.length) {
    return (
      <div className="bg-white rounded-xl shadow-md border border-slate-200 px-3.5 py-2.5 font-sans">
        <p className="text-xs font-semibold text-slate-900 mb-1">{label}</p>
        {payload.map((p: any, i: number) => (
          <div key={i} className="flex items-center gap-2 text-xs font-medium text-slate-700">
            <span className="w-2 h-2 rounded-full" style={{ background: p.color }} />
            <span>{p.name}:</span>
            <span className="font-semibold text-slate-900 tabular-nums">{p.value}</span>
          </div>
        ))}
      </div>
    );
  }
  return null;
};

interface DailyPoint {
  day: string;
  sent: number;
  delivered: number;
}

export default function DashboardView() {
  const { activeWorkspace, activeContacts, setActiveScreen } = useWorkspace();
  const { user } = useAuth();
  const firstName = user?.fullName?.split(' ')[0] || 'User';
  const [chartRange, setChartRange] = useState<'7d' | '30d' | '90d'>('7d');
  const [mounted, setMounted] = useState(false);
  const [nowDateStr, setNowDateStr] = useState('');
  const [nowTimeStr, setNowTimeStr] = useState('');
  const [rawMessages, setRawMessages] = useState<any[]>([]);
  const [rawConversations, setRawConversations] = useState<any[]>([]);

  // Live computed metrics (zero fabricated numbers)
  const [reportStats, setReportStats] = useState({
    totalContacts: activeContacts.length || 0,
    newContactsThisMonth: 0,
    totalChats: 0,
    sentToday: 0,
    sentYesterday: 0,
    openChats: 0,
    totalSent: 0,
    deliveredCount: 0,
    readCount: 0,
    repliedCount: 0,
    isLoading: true,
  });

  useEffect(() => {
    setMounted(true);
    const updateClock = () => {
      const now = new Date();
      setNowDateStr(now.toLocaleDateString(undefined, { weekday: 'long', day: 'numeric', month: 'short', year: 'numeric' }));
      setNowTimeStr(now.toLocaleTimeString(undefined, { hour: '2-digit', minute: '2-digit' }));
    };
    updateClock();
    const timer = setInterval(updateClock, 60000);
    return () => clearInterval(timer);
  }, []);

  // Fetch real workspace contacts, conversations & messages
  useEffect(() => {
    let isSubscribed = true;
    const wsId = activeWorkspace?.id || 'salescloud-ws-1';
    const isSalesCloud = activeWorkspace?.type === 'salescloud' || wsId === 'salescloud-ws-1';
    const wsKey = isSalesCloud
      ? (process.env.NEXT_PUBLIC_WORKSPACE_SALESCLOUD_API_KEY || 'salescloud-ws-key-secret')
      : (process.env.NEXT_PUBLIC_WORKSPACE_SFMC_API_KEY || 'sfmc-secret-key-123');

    Promise.all([
      fetch(`/api/workspaces/${wsId}/contacts`, { headers: { 'X-Workspace-Key': wsKey } }).then(r => r.json()).catch(() => null),
      fetch(`/api/conversations?workspaceId=${wsId}`).then(r => r.json()).catch(() => null),
      fetch(`/api/messages?workspaceId=${wsId}`).then(r => r.json()).catch(() => null),
    ]).then(([contactsRes, convsRes, msgsRes]) => {
      if (!isSubscribed) return;

      const contacts = (contactsRes?.contacts && Array.isArray(contactsRes.contacts)) ? contactsRes.contacts : (activeContacts || []);
      const totalContacts = contacts.length;

      const currentMonth = new Date().toISOString().slice(0, 7);
      const newThisMonth = contacts.filter((c: any) =>
        (c.createdAt && c.createdAt.startsWith(currentMonth)) ||
        (c.lastSyncedAt && c.lastSyncedAt.startsWith(currentMonth))
      ).length;

      const conversations = (convsRes?.conversations && Array.isArray(convsRes.conversations)) ? convsRes.conversations : [];
      const messages = Array.isArray(msgsRes?.messages) ? msgsRes.messages : [];
      setRawConversations(conversations);
      setRawMessages(messages);

      const now = new Date();
      const todayStr = now.toISOString().slice(0, 10);
      const yesterday = new Date(now.getTime() - 86400000);
      const yesterdayStr = yesterday.toISOString().slice(0, 10);

      const outboundMsgs = messages.filter((m: any) => (m.direction || '').toUpperCase() === 'OUTBOUND');
      const inboundMsgs = messages.filter((m: any) => (m.direction || '').toUpperCase() === 'INBOUND');

      const sentTodayCount = outboundMsgs.filter((m: any) => m.timestamp && String(m.timestamp).startsWith(todayStr)).length;
      const sentYesterdayCount = outboundMsgs.filter((m: any) => m.timestamp && String(m.timestamp).startsWith(yesterdayStr)).length;

      const deliveredCount = outboundMsgs.filter((m: any) => {
        const st = (m.status || '').toUpperCase();
        return st === 'DELIVERED' || st === 'READ';
      }).length;
      const readCount = outboundMsgs.filter((m: any) => (m.status || '').toUpperCase() === 'READ').length;

      const openChatsCount = conversations.filter((c: any) => (c.unreadCount || 0) > 0).length;

      setReportStats({
        totalContacts,
        newContactsThisMonth: newThisMonth,
        totalChats: conversations.length,
        sentToday: sentTodayCount,
        sentYesterday: sentYesterdayCount,
        openChats: openChatsCount,
        totalSent: outboundMsgs.length,
        deliveredCount,
        readCount,
        repliedCount: inboundMsgs.length,
        isLoading: false,
      });
    });

    return () => { isSubscribed = false; };
  }, [activeWorkspace?.id, activeContacts]);

  const wsName = activeWorkspace?.name || 'Workspace';
  const hour = mounted ? new Date().getHours() : 12;
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  // Build real chart series from live messages grouped by date bucket
  const chartData: DailyPoint[] = useMemo(() => {
    const days = chartRange === '7d' ? 7 : chartRange === '30d' ? 14 : 30;
    const buckets: DailyPoint[] = [];
    const now = new Date();
    for (let i = days - 1; i >= 0; i--) {
      const d = new Date(now.getTime() - i * 86400000);
      const key = d.toISOString().slice(0, 10);
      const label = d.toLocaleDateString(undefined, { day: 'numeric', month: 'short' });
      const dayMsgs = rawMessages.filter((m: any) => String(m.timestamp || '').startsWith(key));
      const sent = dayMsgs.filter((m: any) => (m.direction || '').toUpperCase() === 'OUTBOUND').length;
      const delivered = dayMsgs.filter((m: any) => {
        const st = (m.status || '').toUpperCase();
        return (m.direction || '').toUpperCase() === 'OUTBOUND' && (st === 'DELIVERED' || st === 'READ');
      }).length;
      buckets.push({ day: label, sent, delivered });
    }
    return buckets;
  }, [rawMessages, chartRange]);

  const sparkSent = useMemo(() => chartData.slice(-7).map(d => d.sent), [chartData]);
  const sparkDel = useMemo(() => chartData.slice(-7).map(d => d.delivered), [chartData]);

  // 1. Top KPI Stat Cards (100% Live Data)
  const kpiCards = [
    {
      title: 'Total Contacts',
      value: reportStats.totalContacts.toLocaleString(),
      subtitle: `${reportStats.newContactsThisMonth.toLocaleString()} added this month`,
      iconBg: 'bg-emerald-50 border-emerald-200 text-[#16A34A]',
      icon: <Users2 size={18} />,
      sparkColor: '#16A34A',
      sparkData: sparkSent,
    },
    {
      title: 'Total Conversations',
      value: reportStats.totalChats.toLocaleString(),
      subtitle: `${reportStats.openChats.toLocaleString()} unread threads`,
      iconBg: 'bg-blue-50 border-blue-200 text-blue-600',
      icon: <MessageSquare size={18} />,
      sparkColor: '#2563EB',
      sparkData: sparkDel,
    },
    {
      title: 'Outbound Sent Today',
      value: reportStats.sentToday.toLocaleString(),
      subtitle: `${reportStats.sentYesterday.toLocaleString()} sent yesterday`,
      iconBg: 'bg-slate-100 border-slate-200 text-slate-700',
      icon: <Send size={18} />,
      sparkColor: '#0F172A',
      sparkData: sparkSent,
    },
    {
      title: 'Inbound Replies',
      value: reportStats.repliedCount.toLocaleString(),
      subtitle: `${reportStats.totalSent.toLocaleString()} total outbound messages`,
      iconBg: 'bg-amber-50 border-amber-200 text-amber-600',
      icon: <Zap size={18} />,
      sparkColor: '#D97706',
      sparkData: sparkDel,
    }
  ];

  // 2. Real Funnel Progress Steps (Outbound Lifecycle + Unique Contact Reply Rate)
  const totalOutbound = Math.max(reportStats.totalSent, 1);
  const deliveredPct = reportStats.totalSent > 0 ? Math.min(100, Math.round((reportStats.deliveredCount / totalOutbound) * 100)) : 0;
  const readPct = reportStats.deliveredCount > 0 ? Math.min(100, Math.round((reportStats.readCount / reportStats.deliveredCount) * 100)) : 0;
  const uniqueOutboundRecipients = new Set(
    rawMessages
      .filter((m: any) => (m.direction || '').toUpperCase() === 'OUTBOUND')
      .map((m: any) => String(m.recipientId || '').replace(/\D/g, '').slice(-10))
      .filter(Boolean)
  );
  const uniqueInboundSenders = new Set(
    rawMessages
      .filter((m: any) => (m.direction || '').toUpperCase() === 'INBOUND')
      .map((m: any) => String(m.senderId || '').replace(/\D/g, '').slice(-10))
      .filter(Boolean)
  );
  const repliedRecipientsCount = Array.from(uniqueOutboundRecipients).filter(p => uniqueInboundSenders.has(p)).length;
  const replyPct = uniqueOutboundRecipients.size > 0
    ? Math.round((repliedRecipientsCount / uniqueOutboundRecipients.size) * 100)
    : 0;

  const funnelSteps = [
    { label: 'Sent', count: reportStats.totalSent.toLocaleString(), percent: reportStats.totalSent > 0 ? '100%' : '0%', color: 'from-emerald-500 to-[#16A34A]', barWidth: reportStats.totalSent > 0 ? '100%' : '0%', icon: <Send size={14} className="text-[#16A34A]" /> },
    { label: 'Delivered', count: reportStats.deliveredCount.toLocaleString(), percent: `${deliveredPct}%`, color: 'from-emerald-400 to-emerald-500', barWidth: `${deliveredPct}%`, icon: <CheckCheck size={14} className="text-[#16A34A]" /> },
    { label: 'Read', count: reportStats.readCount.toLocaleString(), percent: `${readPct}%`, color: 'from-emerald-300 to-emerald-400', barWidth: `${readPct}%`, icon: <Eye size={14} className="text-[#16A34A]" /> },
    { label: 'Replied Contacts', count: repliedRecipientsCount.toLocaleString(), percent: `${replyPct}%`, color: 'from-sky-400 to-sky-600', barWidth: `${replyPct}%`, icon: <MousePointerClick size={14} className="text-[#0284C7]" /> },
  ];

  // 3. Recent Chats List (Derived strictly from live contacts or conversations)
  const recentChats = useMemo(() => {
    if (activeContacts && activeContacts.length > 0) {
      return activeContacts.slice(0, 5).map((c) => {
        const lastMsg = rawMessages.find((m: any) =>
          String(m.recipientId || '').includes(String(c.phoneNumber || '').slice(-10)) ||
          String(m.senderId || '').includes(String(c.phoneNumber || '').slice(-10))
        );
        return {
          name: c.name || c.phoneNumber,
          message: (lastMsg?.content) || (c as any).notes || 'Synced workspace contact',
          tag: c.company || (activeWorkspace?.type === 'salescloud' ? 'Sales Cloud' : 'SFMC'),
          tagColor: activeWorkspace?.type === 'salescloud'
            ? 'bg-sky-50 text-sky-700 border-sky-200'
            : 'bg-emerald-50 text-emerald-700 border-emerald-200',
          time: (c as any).lastSyncedAt
            ? new Date((c as any).lastSyncedAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' })
            : (c.createdAt ? new Date(c.createdAt).toLocaleDateString(undefined, { month: 'short', day: 'numeric' }) : 'Recent'),
          avatar: (c.name || 'C').split(' ').map(w => w[0]).join('').slice(0, 2).toUpperCase(),
        };
      });
    }
    return [];
  }, [activeContacts, rawMessages, activeWorkspace?.type]);

  // 4. Live Activity Timeline derived from fetched messages
  const activities = useMemo(() => {
    return rawMessages.slice(0, 5).map((m: any) => {
      const isOutbound = (m.direction || '').toUpperCase() === 'OUTBOUND';
      const ts = m.timestamp ? new Date(m.timestamp).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' }) : '';
      return {
        icon: isOutbound ? <Send size={14} /> : <MessageSquare size={14} />,
        iconBg: isOutbound ? 'bg-slate-100 text-slate-700 border-slate-200' : 'bg-emerald-50 text-[#16A34A] border-emerald-200',
        title: isOutbound ? `Outbound to ${m.recipientId || 'contact'}` : `Inbound from ${m.senderId || 'contact'}`,
        time: ts,
      };
    });
  }, [rawMessages]);

  const handleExportCsv = () => {
    const rangeLabel = chartRange === '7d' ? '7 Days' : chartRange === '30d' ? '14 Days' : '30 Days';
    const rows: string[][] = [
      ['Section', 'Metric / Date', 'Value / Sent', 'Delivered'],
      ['Summary', 'Workspace', wsName, ''],
      ['Summary', 'Chart Range', rangeLabel, ''],
      ['Summary', 'Total Contacts', String(reportStats.totalContacts), ''],
      ['Summary', 'Total Conversations', String(reportStats.totalChats), ''],
      ['Summary', 'Outbound Sent Today', String(reportStats.sentToday), ''],
      ['Summary', 'Total Outbound', String(reportStats.totalSent), ''],
      ['Summary', 'Delivered', `${reportStats.deliveredCount} (${deliveredPct}%)`, ''],
      ['Summary', 'Read (of Delivered)', `${reportStats.readCount} (${readPct}%)`, ''],
      ['Summary', 'Unique Replied Contacts', `${repliedRecipientsCount} (${replyPct}%)`, ''],
      ...chartData.map(d => ['Daily Volume', d.day, String(d.sent), String(d.delivered)]),
    ];
    const csv = rows.map(r => r.map(v => `"${String(v).replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `whatzupp-dashboard-${activeWorkspace?.id || 'workspace'}-${chartRange}-${new Date().toISOString().slice(0, 10)}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="flex-1 overflow-y-auto bg-[#F8FAFC] font-sans p-6 sm:p-8 space-y-6">

      {/* ─── 1. Welcome Greeting Banner ─── */}
      <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-6 relative bg-white p-6 rounded-xl border border-slate-200 shadow-2xs">
        
        {/* Left Side Info */}
        <div className="space-y-1.5">
          <h1 className="text-2xl font-bold text-slate-900 tracking-tight">
            {greeting}, {firstName}
          </h1>

          <p className="text-xs text-slate-500 font-medium">
            Overview for <strong className="text-slate-900">{wsName}</strong>.
          </p>

          {/* Live Status Chips */}
          <div className="flex items-center gap-2 pt-1 flex-wrap">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#15803D] text-[11px] font-semibold">
              <TrendingUp size={13} className="text-[#16A34A]" />
              {reportStats.totalSent} outbound · {reportStats.repliedCount} inbound logged
            </span>
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-md bg-slate-50 border border-slate-200 text-slate-700 text-[11px] font-semibold">
              <Activity size={13} className="text-slate-500" />
              {reportStats.totalChats} active records
            </span>
          </div>
        </div>

        {/* Right Side Date Pill & Action Buttons */}
        <div className="flex items-center gap-3 shrink-0 flex-wrap">
          
          {/* Live Date Pill */}
          {nowDateStr && (
            <div className="hidden md:flex items-center gap-2 px-3.5 py-2 rounded-lg bg-slate-50 border border-slate-200 text-slate-600 text-xs font-medium">
              <Calendar size={14} className="text-slate-400" />
              <div className="flex flex-col text-left">
                <span className="text-[11px] font-semibold text-slate-900 leading-none">{nowDateStr}</span>
                <span className="text-[10px] text-slate-500 leading-none mt-0.5 tabular-nums">{nowTimeStr}</span>
              </div>
            </div>
          )}

          {/* Export Button */}
          <button
            onClick={handleExportCsv}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-white border border-slate-200 text-slate-700 font-semibold text-xs hover:bg-slate-50 transition-colors cursor-pointer"
          >
            <Download size={14} />
            <span>Export CSV</span>
          </button>

          {/* New Campaign Button */}
          <button
            onClick={() => setActiveScreen('broadcasts')}
            className="flex items-center gap-2 px-4 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-xs shadow-xs transition-colors cursor-pointer"
          >
            <Plus size={15} strokeWidth={2.5} />
            <span>New Campaign</span>
          </button>

        </div>

      </div>

      {/* ─── 2. Top 4 KPI Stat Cards Row ─── */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
        {kpiCards.map((card, idx) => (
          <div
            key={idx}
            className="bg-white rounded-xl p-5 border border-slate-200 shadow-2xs flex flex-col justify-between"
          >
            <div>
              {/* Header: Icon & Label */}
              <div className="flex items-center gap-2.5 mb-3">
                <div className={`w-9 h-9 rounded-lg flex items-center justify-center border ${card.iconBg}`}>
                  {card.icon}
                </div>
                <span className="text-xs font-semibold text-slate-700">{card.title}</span>
              </div>

              {/* Big Value Display */}
              <div className="flex items-baseline justify-between mt-2">
                <span className="text-3xl font-bold text-slate-900 tracking-tight leading-none tabular-nums">
                  {card.value}
                </span>

                {/* Mini Sparkline Chart */}
                <Sparkline data={card.sparkData} color={card.sparkColor} />
              </div>
            </div>

            {/* Subtitle Footer */}
            <div className="mt-4 pt-3 border-t border-slate-100 flex items-center justify-between text-[11px] font-medium text-slate-500">
              <span>{card.subtitle}</span>
            </div>
          </div>
        ))}
      </div>

      {/* ─── 3. Middle Section: Conversion Funnel (Left) + Message Analytics (Right) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Conversion Funnel Card (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl p-6 border border-slate-200 shadow-2xs flex flex-col justify-between">
          
          {/* Card Header */}
          <div className="flex items-center justify-between mb-5">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] flex items-center justify-center">
                  <BarChart3 size={14} />
                </div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Delivery Funnel</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Live outbound message status breakdown</p>
            </div>
          </div>

          {/* Horizontal Progress Bars */}
          <div className="space-y-4 my-2">
            {funnelSteps.map((step, idx) => (
              <div key={idx} className="space-y-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
                  <div className="flex items-center gap-2">
                    {step.icon}
                    <span>{step.label}</span>
                  </div>
                  <div className="flex items-center gap-2 font-mono tabular-nums">
                    <span className="text-slate-900 font-bold">{step.count}</span>
                    <span className="text-slate-500 font-normal">({step.percent})</span>
                  </div>
                </div>

                {/* Progress Track */}
                <div className="w-full bg-slate-100 rounded-full h-2.5 overflow-hidden border border-slate-200/70">
                  <div 
                    className={`h-full rounded-full bg-gradient-to-r ${step.color} transition-all duration-500`}
                    style={{ width: step.barWidth }}
                  />
                </div>
              </div>
            ))}
          </div>

          {/* Bottom Summary Bar */}
          <div className="mt-5 pt-4 flex items-center justify-between bg-emerald-50/60 p-3 rounded-lg border border-emerald-200">
            <div className="flex items-center gap-2 text-xs font-semibold text-slate-900">
              <span className="w-2 h-2 rounded-full bg-[#16A34A]" />
              <span>Contact Engagement Rate</span>
            </div>
            <span className="text-base font-bold text-slate-900 font-mono tabular-nums">{replyPct}%</span>
          </div>

        </div>

        {/* Right: Message Analytics Area Chart (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl p-6 border border-slate-200 shadow-2xs flex flex-col justify-between">
          
          {/* Card Header & Controls */}
          <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
            <div>
              <div className="flex items-center gap-2">
                <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] flex items-center justify-center">
                  <TrendingUp size={14} />
                </div>
                <h3 className="text-base font-bold text-slate-900 tracking-tight">Message Volume</h3>
              </div>
              <p className="text-xs text-slate-500 mt-0.5">Outbound Sent vs Delivered across workspace logs</p>
            </div>

            {/* Time Range Pills */}
            <div className="flex items-center p-1 rounded-lg bg-slate-100 border border-slate-200 shrink-0">
              {(['7d', '30d', '90d'] as const).map(range => (
                <button
                  key={range}
                  onClick={() => setChartRange(range)}
                  className={`px-3 py-1 rounded-md text-xs font-semibold transition-colors cursor-pointer ${
                    chartRange === range
                      ? 'bg-white text-slate-900 shadow-2xs'
                      : 'text-slate-500 hover:text-slate-900'
                  }`}
                >
                  {range === '7d' ? '7 Days' : range === '30d' ? '14 Days' : '30 Days'}
                </button>
              ))}
            </div>
          </div>

          {/* Recharts Area Chart Container */}
          <div className="w-full h-56 my-2">
            {mounted && (
              <ResponsiveContainer width="100%" height="100%">
                <AreaChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <defs>
                    <linearGradient id="sentGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#16A34A" stopOpacity={0.25} />
                      <stop offset="100%" stopColor="#16A34A" stopOpacity={0.0} />
                    </linearGradient>
                    <linearGradient id="delGrad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#0284C7" stopOpacity={0.18} />
                      <stop offset="100%" stopColor="#0284C7" stopOpacity={0.0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#F1F5F9" vertical={false} />
                  <XAxis dataKey="day" axisLine={false} tickLine={false} tick={{ fill: '#64748B', fontSize: 11, fontWeight: 500 }} />
                  <YAxis axisLine={false} tickLine={false} allowDecimals={false} tick={{ fill: '#64748B', fontSize: 11 }} />
                  <Tooltip content={<ChartTooltip />} />
                  <Area type="monotone" dataKey="sent" name="Sent" stroke="#16A34A" strokeWidth={2} fill="url(#sentGrad)" dot={false} activeDot={{ r: 5 }} />
                  <Area type="monotone" dataKey="delivered" name="Delivered" stroke="#0284C7" strokeWidth={2} strokeDasharray="4 4" fill="url(#delGrad)" dot={false} />
                </AreaChart>
              </ResponsiveContainer>
            )}
          </div>

          {/* Chart Legend */}
          <div className="pt-3 border-t border-slate-100 flex items-center justify-between text-xs font-medium text-slate-600">
            <div className="flex items-center gap-4">
              <span className="flex items-center gap-1.5">
                <span className="w-3 h-1 rounded-full bg-[#16A34A]" /> Sent
              </span>
              <span className="flex items-center gap-1.5 text-slate-500">
                <span className="w-3 h-1 rounded-full bg-sky-600" /> Delivered
              </span>
            </div>

            <span className="text-[11px] text-slate-500 font-mono tabular-nums">
              Total logged: {rawMessages.length}
            </span>
          </div>

        </div>

      </div>

      {/* ─── 4. Bottom Section: Recent Chats (7 Cols) + Activity Timeline (5 Cols) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6">
        
        {/* Left: Recent Chats (7 Cols) */}
        <div className="lg:col-span-7 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between overflow-hidden">
          
          <div className="px-6 py-4 border-b border-slate-100 flex items-center justify-between bg-slate-50/70">
            <div className="flex items-center gap-2">
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Contacts</h3>
              <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#15803D] text-[10px] font-semibold border border-emerald-200">
                Synced
              </span>
            </div>

            <button
              onClick={() => setActiveScreen('chats')}
              className="text-xs font-semibold text-[#16A34A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Open Inbox</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="divide-y divide-slate-100">
            {recentChats.length === 0 ? (
              <div className="p-8 text-center text-xs text-slate-500">
                No contacts synced in this workspace yet.
              </div>
            ) : recentChats.map((chat, idx) => (
              <div
                key={idx}
                onClick={() => setActiveScreen('chats')}
                className="px-6 py-3.5 flex items-center justify-between hover:bg-slate-50 transition-colors cursor-pointer group"
              >
                <div className="flex items-center gap-3 min-w-0">
                  <div className="w-9 h-9 rounded-full bg-[#0B1917] flex items-center justify-center text-white font-semibold text-xs shrink-0">
                    {chat.avatar}
                  </div>

                  <div className="min-w-0">
                    <h4 className="text-xs font-semibold text-slate-900 truncate group-hover:text-[#16A34A] transition-colors">
                      {chat.name}
                    </h4>
                    <p className="text-[11px] text-slate-500 truncate mt-0.5 max-w-[320px]">
                      {chat.message}
                    </p>
                  </div>
                </div>

                <div className="flex items-center gap-3 shrink-0">
                  <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${chat.tagColor}`}>
                    {chat.tag}
                  </span>
                  <span className="text-[11px] text-slate-500 font-mono">
                    {chat.time}
                  </span>
                </div>
              </div>
            ))}
          </div>

        </div>

        {/* Right: Activity Timeline (5 Cols) */}
        <div className="lg:col-span-5 bg-white rounded-xl border border-slate-200 shadow-2xs flex flex-col justify-between overflow-hidden p-6">
          
          <div className="flex items-center justify-between mb-4 pb-3 border-b border-slate-100">
            <div className="flex items-center gap-2">
              <div className="w-6 h-6 rounded-md bg-emerald-50 border border-emerald-200 text-[#16A34A] flex items-center justify-center">
                <Activity size={14} />
              </div>
              <h3 className="text-base font-bold text-slate-900 tracking-tight">Recent Activity</h3>
            </div>

            <button
              onClick={() => setActiveScreen('analytics')}
              className="text-xs font-semibold text-[#16A34A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              <span>Analytics</span>
              <ArrowRight size={13} />
            </button>
          </div>

          <div className="space-y-3.5 my-1">
            {activities.length === 0 ? (
              <div className="py-8 text-center text-xs text-slate-500">
                No message events recorded for this workspace yet.
              </div>
            ) : activities.map((act, idx) => (
              <div key={idx} className="flex items-center justify-between text-xs">
                <div className="flex items-center gap-3 min-w-0">
                  <div className={`w-8 h-8 rounded-lg flex items-center justify-center border shrink-0 ${act.iconBg}`}>
                    {act.icon}
                  </div>
                  <span className="font-medium text-slate-800 truncate">{act.title}</span>
                </div>
                <span className="text-[11px] text-slate-500 font-mono shrink-0 ml-2">{act.time}</span>
              </div>
            ))}
          </div>

          <div className="mt-4 pt-3 border-t border-slate-100 text-[11px] text-slate-500 text-center">
            Synced directly from {wsName}
          </div>

        </div>

      </div>

      {/* ─── 5. Bottom Bar: Quick Actions (Left) + Direct Inbox Launch (Right) ─── */}
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 pb-4">
        
        {/* Quick Actions Bar (8 Cols) */}
        <div className="lg:col-span-8 bg-white rounded-xl p-4 border border-slate-200 shadow-2xs flex flex-col sm:flex-row sm:items-center justify-between gap-4">
          <div>
            <div className="flex items-center gap-1.5 text-xs font-bold text-slate-900">
              <Zap size={15} className="text-[#16A34A]" />
              <span>Quick Actions</span>
            </div>
            <p className="text-[11px] text-slate-500 mt-0.5">Jump directly to common workflows</p>
          </div>

          <div className="flex items-center gap-2 overflow-x-auto scrollbar-none py-1">
            <button
              onClick={() => setActiveScreen('broadcasts')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-50 hover:bg-[#16A34A] text-[#15803D] hover:text-white border border-emerald-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <Megaphone size={14} /> Send Broadcast
            </button>

            <button
              onClick={() => setActiveScreen('contacts')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <UserPlus size={14} /> Add Contact
            </button>

            <button
              onClick={() => setActiveScreen('templates')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <LayoutTemplate size={14} /> Create Template
            </button>

            <button
              onClick={() => setActiveScreen('fast-reply')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <Sparkles size={14} /> Fast Replies
            </button>

            <button
              onClick={() => setActiveScreen('analytics')}
              className="flex items-center gap-1.5 px-3 py-2 rounded-lg bg-slate-50 hover:bg-slate-900 text-slate-700 hover:text-white border border-slate-200 font-semibold text-xs transition-colors shrink-0 cursor-pointer"
            >
              <BarChart3 size={14} /> View Analytics
            </button>
          </div>
        </div>

        {/* Workspace Inbox Shortcut (4 Cols) */}
        <button 
          onClick={() => setActiveScreen('chats')}
          className="lg:col-span-4 bg-[#0B1917] hover:bg-[#112724] rounded-xl p-4 text-white border border-slate-800 flex items-center justify-between cursor-pointer transition-colors group text-left"
        >
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-lg bg-[#16A34A]/20 border border-[#16A34A]/40 flex items-center justify-center shrink-0">
              <MessageSquare size={18} className="text-[#25D366]" />
            </div>
            <div>
              <h4 className="text-xs font-bold text-white tracking-tight">Open Team Inbox</h4>
              <p className="text-[11px] text-slate-300">Manage live chats and CRM records</p>
            </div>
          </div>

          <ArrowRight size={16} className="text-slate-300 group-hover:translate-x-0.5 transition-transform shrink-0" />
        </button>

      </div>

    </div>
  );
}
