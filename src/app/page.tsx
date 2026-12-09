'use client';

import React, { useEffect, useState } from 'react';
import Link from 'next/link';
import {
  MessageSquare, ShieldCheck, Users2, ArrowRight, Lock, BarChart3, Cloud,
  Smartphone, EyeOff, Clock, Unplug, Send, AlertTriangle, Workflow, Radio,
  Mail, Menu, X, CheckCircle2, Building2
} from 'lucide-react';
import HeroFeatureShowcase from '@/components/landing/HeroFeatureShowcase';

export default function SaaSLandingPage() {
  const [scrolled, setScrolled] = useState(false);
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      setScrolled(window.scrollY > 20);
    };
    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const navLinks = [
    { href: '#solutions', label: 'Problem & Solution' },
    { href: '#products', label: 'Capabilities' },
    { href: '#workspaces', label: 'Workspaces' },
    { href: '#integrations', label: 'Integrations' },
  ];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-slate-900 selection:bg-emerald-500/20 overflow-x-hidden font-sans">
      
      {/* ── Top Navigation Bar ── */}
      <nav className={`fixed top-0 left-0 right-0 z-50 transition-all duration-200 ${
        scrolled
          ? 'bg-white/95 backdrop-blur-md border-b border-slate-200 shadow-2xs'
          : 'bg-white/90 backdrop-blur-sm border-b border-slate-200/70'
      }`}>
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between">
          <Link href="/" className="flex items-center">
            <img
              src="/logo_final.png"
              alt="WhatZupp"
              className="h-11 sm:h-12 w-auto object-contain"
            />
          </Link>

          {/* Desktop Navigation (Only valid existing anchors) */}
          <div className="hidden lg:flex items-center gap-1 text-sm font-medium text-slate-600">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                className="px-3.5 py-2 rounded-lg hover:text-slate-900 hover:bg-slate-100 transition-colors"
              >
                {link.label}
              </a>
            ))}
          </div>

          <div className="flex items-center gap-2.5 sm:gap-3">
            <Link
              href="/login"
              className="hidden sm:inline-flex px-4 py-2 rounded-lg text-sm font-semibold text-slate-700 hover:text-slate-900 hover:bg-slate-100 transition-colors"
            >
              Login
            </Link>
            <Link
              href="/signup"
              className="px-4 sm:px-5 py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-xs sm:text-sm transition-colors flex items-center gap-1.5"
            >
              <span>Request Access</span>
              <ArrowRight size={14} />
            </Link>
            <button
              type="button"
              onClick={() => setMobileMenuOpen(prev => !prev)}
              className="lg:hidden p-2 rounded-lg border border-slate-200 text-slate-700 hover:bg-slate-100 cursor-pointer"
              aria-label="Toggle navigation menu"
            >
              {mobileMenuOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        {/* Mobile / Tablet Slide-Down Menu */}
        {mobileMenuOpen && (
          <div className="lg:hidden bg-white border-t border-slate-200 px-4 py-3 space-y-1 shadow-md">
            {navLinks.map(link => (
              <a
                key={link.href}
                href={link.href}
                onClick={() => setMobileMenuOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-medium text-slate-700 hover:bg-slate-100 hover:text-slate-900"
              >
                {link.label}
              </a>
            ))}
            <Link
              href="/login"
              onClick={() => setMobileMenuOpen(false)}
              className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-[#16A34A] hover:bg-emerald-50 sm:hidden"
            >
              Client &amp; Admin Login
            </Link>
          </div>
        )}
      </nav>

      {/* ── Hero Section ── */}
      <section className="pt-28 sm:pt-32 pb-16 sm:pb-20 px-4 sm:px-6 lg:px-8 max-w-7xl mx-auto w-full">
        <HeroFeatureShowcase />
      </section>

      {/* ── Verified Platform Integrations ── */}
      <section id="integrations" className="py-14 border-y border-slate-200 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-9">
            <div className="inline-block px-3 py-1 rounded-md bg-slate-100 text-slate-600 text-[11px] font-semibold uppercase tracking-wider border border-slate-200 mb-3">
              Verified Platform Integrations
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              Two Dedicated Salesforce Workspaces. Official Meta API.
            </h2>
            <p className="text-slate-600 text-sm mt-2 max-w-2xl mx-auto">
              WhatZupp connects Meta WhatsApp Business API directly into Salesforce Sales Cloud and Salesforce Marketing Cloud with strict tenant and workspace isolation.
            </p>
          </div>

          <div className="grid grid-cols-2 md:grid-cols-4 gap-4 max-w-4xl mx-auto">
            {[
              { src: '/logos/salesforce.svg', alt: 'Salesforce Sales Cloud', label: 'Sales Cloud' },
              { src: '/logos/sfmc.svg', alt: 'Salesforce Marketing Cloud', label: 'Marketing Cloud' },
              { src: '/logos/whatsapp.svg', alt: 'WhatsApp Business API', label: 'WhatsApp API' },
              { src: '/logos/meta.svg', alt: 'Meta Graph API', label: 'Meta Cloud' },
            ].map((logo) => (
              <div
                key={logo.alt}
                className="bg-slate-50 px-5 py-4 rounded-xl border border-slate-200 flex flex-col items-center justify-center gap-2"
              >
                <img src={logo.src} alt={logo.alt} className="h-8 w-auto object-contain" />
                <span className="text-xs font-semibold text-slate-700">{logo.label}</span>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── The Problem & The Solution ── */}
      <section id="solutions" className="py-16 lg:py-20 bg-[#0B1917] text-white border-b border-slate-800">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto space-y-3 mb-12">
            <div className="inline-block px-3 py-1 rounded-md bg-white/10 border border-white/15 text-xs font-semibold tracking-wider uppercase text-emerald-300">
              The Problem &amp; The Solution
            </div>
            <h2 className="text-2xl sm:text-3xl lg:text-4xl font-bold text-white tracking-tight leading-tight">
              Conversations Happen on WhatsApp. Your System of Record Lives in Salesforce.
            </h2>
            <p className="text-slate-300 text-sm sm:text-base leading-relaxed">
              Eliminate disconnected rep phones and bring every inbound and outbound WhatsApp thread into governed Salesforce workflows.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 items-stretch">
            {/* Problem Card */}
            <div className="rounded-xl bg-[#11221F] border border-rose-500/30 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="text-lg font-bold text-white">Without WhatZupp</h3>
                  <span className="text-xs font-semibold text-rose-300 bg-rose-500/15 px-2.5 py-0.5 rounded-md border border-rose-500/30">
                    Fragmented Messaging
                  </span>
                </div>
                <p className="text-slate-300 text-xs mt-3 mb-5">
                  Customer chats remain isolated on personal devices with no audit trail or CRM linkage.
                </p>

                <div className="space-y-2.5">
                  {[
                    { icon: Smartphone, text: 'Contacts and chat history scattered across personal rep phones' },
                    { icon: Radio, text: 'No centralized template governance or campaign broadcasts' },
                    { icon: EyeOff, text: 'No visibility into team response activity or coverage handoffs' },
                    { icon: Clock, text: 'Manual follow-ups with no automated lead qualification flows' },
                    { icon: Unplug, text: 'Disconnected from Salesforce Sales Cloud and Marketing Cloud' },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg bg-white/[0.03] border border-white/10">
                        <div className="w-7 h-7 rounded-md bg-rose-500/15 border border-rose-500/25 flex items-center justify-center text-rose-300 shrink-0">
                          <Icon size={14} />
                        </div>
                        <span className="text-xs text-slate-200 font-medium">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 p-3 rounded-lg bg-rose-950/40 border border-rose-500/30 flex items-center gap-2.5 text-xs text-rose-200">
                <AlertTriangle size={15} className="text-rose-400 shrink-0" />
                <span>Missed follow-ups, unlogged leads, and zero CRM audit visibility.</span>
              </div>
            </div>

            {/* Solution Card */}
            <div className="rounded-xl bg-[#0F2923] border border-emerald-500/40 p-6 flex flex-col justify-between">
              <div>
                <div className="flex items-center justify-between pb-3 border-b border-white/10">
                  <h3 className="text-lg font-bold text-white">With WhatZupp</h3>
                  <span className="text-xs font-semibold text-emerald-300 bg-emerald-500/15 px-2.5 py-0.5 rounded-md border border-emerald-500/30">
                    Unified Salesforce CRM
                  </span>
                </div>
                <p className="text-emerald-100/80 text-xs mt-3 mb-5">
                  Every message, media attachment, template send, and opt-out syncs directly with your Salesforce org.
                </p>

                <div className="space-y-2.5">
                  {[
                    { icon: MessageSquare, text: 'Unified 2-way WhatsApp inbox and Lightning Web Component panel' },
                    { icon: Send, text: 'Meta-approved template management and segmented broadcasts' },
                    { icon: Workflow, text: 'Interactive lead flows and keyword-triggered automation' },
                    { icon: ShieldCheck, text: 'Automated STOP opt-out sync and agent coverage transfers' },
                    { icon: Cloud, text: 'Isolated Sales Cloud and Marketing Cloud (SFMC) workspaces' },
                  ].map((item, idx) => {
                    const Icon = item.icon;
                    return (
                      <div key={idx} className="flex items-center gap-3 p-2.5 rounded-lg bg-emerald-500/[0.08] border border-emerald-500/25">
                        <div className="w-7 h-7 rounded-md bg-emerald-500/20 border border-emerald-500/30 flex items-center justify-center text-[#25D366] shrink-0">
                          <Icon size={14} />
                        </div>
                        <span className="text-xs text-white font-medium">{item.text}</span>
                      </div>
                    );
                  })}
                </div>
              </div>

              <div className="mt-5 p-3 rounded-lg bg-emerald-950/60 border border-emerald-500/40 text-emerald-200 text-xs font-medium flex items-center gap-2.5">
                <CheckCircle2 size={15} className="text-[#25D366] shrink-0" />
                <span>Consistent messaging history stored cleanly inside your CRM.</span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Core Platform Capabilities ── */}
      <section id="products" className="py-16 lg:py-24 bg-[#F8FAFC] border-b border-slate-200">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-3xl mx-auto mb-12">
            <div className="text-[#16A34A] text-xs font-bold tracking-wider uppercase mb-2">
              Platform Capabilities
            </div>
            <h2 className="text-3xl lg:text-4xl font-bold text-slate-900 tracking-tight">
              Built for Enterprise WhatsApp Operations
            </h2>
            <p className="text-slate-600 text-sm sm:text-base mt-2">
              Every module in WhatZupp maps directly to live operational workflows across Sales Cloud and SFMC.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-5 items-stretch">
            {[
              {
                icon: MessageSquare,
                title: 'Unified WhatsApp Inbox',
                desc: 'Real-time 2-way conversations with rich media, PDFs, location cards, fast replies, and interactive messages.',
                bullets: ['Real-time SSE message updates', 'Media preview & file attachments', 'Fast reply templates', 'Embedded Salesforce LWC panel'],
                href: '/chats',
                cta: 'Open Inbox',
              },
              {
                icon: Users2,
                title: 'Contacts & Lead Sync',
                desc: 'Synchronize Leads, Contacts, labels, and saved campaign lists directly between WhatsApp and Salesforce.',
                bullets: ['Lead & Contact resolution', 'Custom labels & saved lists', 'Automated inbound lead capture', 'Conversation ownership tracking'],
                href: '/contacts',
                cta: 'View Contacts',
              },
              {
                icon: Send,
                title: 'Campaigns & Broadcasts',
                desc: 'Dispatch Meta-approved template campaigns to segmented lists with real-time delivery status tracking.',
                bullets: ['Saved list audience selection', 'Meta template variable binding', 'Per-recipient send status', 'SFMC Journey Builder integration'],
                href: '/broadcasts',
                cta: 'Open Broadcasts',
              },
              {
                icon: ShieldCheck,
                title: 'Templates & Compliance',
                desc: 'Create, preview, sync, and manage Meta WhatsApp message templates alongside automated STOP opt-outs.',
                bullets: ['Live Meta template sync', 'Visual template builder', 'Header media & URL buttons', 'Automatic STOP opt-out updates'],
                href: '/templates',
                cta: 'Manage Templates',
              },
              {
                icon: Workflow,
                title: 'Automation & Lead Flows',
                desc: 'Build visual keyword flows, interactive qualification journeys, and scheduled follow-up reminders.',
                bullets: ['Visual flow builder canvas', 'Interactive button & list steps', 'Scheduled follow-up poller', 'Salesforce Lead state persistence'],
                href: '/conversation-flows',
                cta: 'View Flows',
              },
              {
                icon: Cloud,
                title: 'Sales Cloud & SFMC',
                desc: 'Strict workspace isolation separating Sales Cloud CRM operations from Marketing Cloud Data Extensions.',
                bullets: ['Sales Cloud REST & OAuth sync', 'SFMC Data Extension logging', 'WhatZupp_Labels__c sync', 'Dedicated workspace switchers'],
                href: '/salescloud',
                cta: 'Explore Connectors',
              },
              {
                icon: BarChart3,
                title: 'Analytics & Call Activity',
                desc: 'Track outbound sent, delivered, read, and inbound reply volume alongside WhatsApp call attempt logs.',
                bullets: ['Delivery & read rate breakdown', 'Daily outbound vs inbound chart', 'Logged voice/video attempt table', 'Workspace-scoped metrics'],
                href: '/analytics',
                cta: 'View Analytics',
              },
              {
                icon: Lock,
                title: 'Admin Governance & Coverage',
                desc: 'Multi-tenant administration, role-based workspace permissions, audit logs, and temporary coverage transfers.',
                bullets: ['Super Admin & Tenant Admin roles', 'Workspace permission controls', 'Agent coverage handoff rules', 'Tenant approval workflows'],
                href: '/settings',
                cta: 'Workspace Settings',
              },
            ].map((card) => {
              const Icon = card.icon;
              return (
                <div
                  key={card.title}
                  className="rounded-xl bg-white border border-slate-200 p-6 flex flex-col justify-between hover:border-slate-300 transition-colors"
                >
                  <div>
                    <div className="w-10 h-10 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16A34A] mb-4">
                      <Icon size={18} />
                    </div>
                    <h3 className="text-base font-bold text-slate-900 mb-2">{card.title}</h3>
                    <p className="text-slate-600 text-xs leading-relaxed mb-4">{card.desc}</p>
                    <ul className="space-y-2 mb-5 text-xs text-slate-700">
                      {card.bullets.map((b) => (
                        <li key={b} className="flex items-center gap-2">
                          <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
                          <span>{b}</span>
                        </li>
                      ))}
                    </ul>
                  </div>

                  <Link
                    href={card.href}
                    className="pt-3.5 border-t border-slate-100 flex items-center gap-1.5 text-xs font-semibold text-[#16A34A] hover:text-[#15803D]"
                  >
                    <span>{card.cta}</span>
                    <ArrowRight size={13} />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── Dual-Workspace Architecture Section (Replaces Fabricated Stats/Testimonials) ── */}
      <section id="workspaces" className="py-16 lg:py-20 bg-white border-b border-slate-200">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center max-w-2xl mx-auto mb-10">
            <div className="text-[#0284C7] text-xs font-bold tracking-wider uppercase mb-2">
              Dual-Workspace Design
            </div>
            <h2 className="text-2xl sm:text-3xl font-bold text-slate-900 tracking-tight">
              One Platform. Two Governed Workspaces.
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              Switch seamlessly between Sales Cloud and Marketing Cloud without cross-contaminating contacts, conversations, or permissions.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg bg-sky-50 border border-sky-200 flex items-center justify-center text-[#0284C7]">
                  <Cloud size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Sales Cloud Workspace</h3>
                  <p className="text-xs text-slate-500">1:1 rep conversations, Leads, Contacts &amp; LWC</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Designed for sales and service teams working directly inside Salesforce Lead and Contact records.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 font-medium">
                {['Dashboard', 'Chats', 'Contacts', 'Templates', 'Broadcasts', 'Automation', 'Analytics', 'Sales Cloud', 'Fast Reply', 'Settings'].map(item => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={13} className="text-[#0284C7] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>

            <div className="rounded-xl border border-slate-200 bg-slate-50/60 p-6">
              <div className="flex items-center gap-2.5 mb-3">
                <div className="w-9 h-9 rounded-lg bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16A34A]">
                  <Building2 size={18} />
                </div>
                <div>
                  <h3 className="text-base font-bold text-slate-900">Marketing Cloud Workspace</h3>
                  <p className="text-xs text-slate-500">SFMC Data Extensions &amp; Journey Builder</p>
                </div>
              </div>
              <p className="text-xs text-slate-600 leading-relaxed mb-4">
                Built for marketing operations running automated Journey Builder activities and audience broadcasts.
              </p>
              <div className="grid grid-cols-2 gap-2 text-xs text-slate-700 font-medium">
                {['Dashboard', 'Chats', 'Contacts', 'Templates', 'Broadcasts', 'Automation', 'Analytics', 'SFMC', 'Fast Reply', 'Settings'].map(item => (
                  <div key={item} className="flex items-center gap-2">
                    <CheckCircle2 size={13} className="text-[#16A34A] shrink-0" />
                    <span>{item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* ── Compact Call to Action ── */}
      <section className="py-12 sm:py-14 bg-[#F8FAFC]">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="rounded-xl bg-[#0B1917] border border-slate-800 p-6 sm:p-8 flex flex-col md:flex-row md:items-center justify-between gap-6">
            <div className="max-w-2xl">
              <div className="text-xs font-semibold text-[#25D366] uppercase tracking-wider mb-1.5">
                WhatZupp for Salesforce
              </div>
              <h2 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
                Ready to Connect WhatsApp to Your Salesforce Org?
              </h2>
              <p className="text-slate-300 text-sm mt-2 leading-relaxed">
                Submit a workspace onboarding request or sign in to access your configured Sales Cloud and Marketing Cloud workspaces.
              </p>
            </div>

            <div className="flex flex-wrap items-center gap-3 shrink-0">
              <Link
                href="/signup"
                className="px-5 py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors flex items-center gap-2"
              >
                <span>Request Access</span>
                <ArrowRight size={14} />
              </Link>
              <Link
                href="/login"
                className="px-5 py-2.5 rounded-lg bg-white/10 hover:bg-white/15 border border-white/20 text-white font-semibold text-sm transition-colors"
              >
                Sign In
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* ── Footer (Valid Working Routes Only) ── */}
      <footer className="bg-[#060C18] text-white pt-12 pb-8 px-4 sm:px-6 lg:px-8 border-t border-slate-800">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-12 gap-8 mb-10">
            
            <div className="lg:col-span-6 space-y-4">
              <div className="flex items-center gap-3.5">
                <div className="bg-white rounded-xl px-3 py-1.5 inline-flex items-center shadow-xs">
                  <img
                    src="/logo_final.png"
                    alt="WhatZupp"
                    className="h-10 w-auto object-contain"
                  />
                </div>
                <div className="border-l border-slate-700 pl-3.5">
                  <div className="text-sm font-bold text-white tracking-wide">WhatZupp Platform</div>
                  <div className="text-xs text-slate-400">Enterprise WhatsApp CRM for Salesforce</div>
                </div>
              </div>

              <p className="text-slate-400 text-xs leading-relaxed max-w-sm">
                Multi-tenant WhatsApp Business API messaging built natively for Salesforce Sales Cloud and Marketing Cloud.
              </p>

              <div className="pt-1 text-xs">
                <a href="mailto:sales@whatzupp.com" className="inline-flex items-center gap-1.5 text-slate-300 hover:text-white transition-colors">
                  <Mail size={13} className="text-[#25D366]" />
                  <span>sales@whatzupp.com</span>
                </a>
              </div>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-white font-semibold text-xs tracking-wider uppercase">Platform</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><Link href="/chats" className="hover:text-white transition-colors">Team Inbox</Link></li>
                <li><Link href="/contacts" className="hover:text-white transition-colors">Contacts</Link></li>
                <li><Link href="/broadcasts" className="hover:text-white transition-colors">Broadcasts</Link></li>
                <li><Link href="/templates" className="hover:text-white transition-colors">Templates</Link></li>
                <li><Link href="/conversation-flows" className="hover:text-white transition-colors">Conversation Flows</Link></li>
              </ul>
            </div>

            <div className="lg:col-span-3 space-y-3">
              <h4 className="text-white font-semibold text-xs tracking-wider uppercase">Workspaces &amp; Access</h4>
              <ul className="space-y-2 text-xs text-slate-400">
                <li><Link href="/salescloud" className="hover:text-white transition-colors">Sales Cloud Connector</Link></li>
                <li><Link href="/sfmc" className="hover:text-white transition-colors">Marketing Cloud (SFMC)</Link></li>
                <li><Link href="/analytics" className="hover:text-white transition-colors">Workspace Analytics</Link></li>
                <li><Link href="/login" className="hover:text-white transition-colors">Client Login</Link></li>
                <li><Link href="/signup" className="hover:text-white transition-colors">Request Onboarding</Link></li>
              </ul>
            </div>

          </div>

          <div className="pt-6 border-t border-slate-800/80 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-400">
            <div>© 2026 WhatZupp Platform. All rights reserved.</div>
            <div className="flex items-center gap-4">
              <Link href="/privacy" className="hover:text-white transition-colors">Privacy Policy</Link>
              <a href="mailto:sales@whatzupp.com" className="hover:text-white transition-colors">Contact Support</a>
            </div>
          </div>
        </div>
      </footer>
    </div>
  );
}
