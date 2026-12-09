'use client';

import React, { useState, useEffect } from 'react';
import Link from 'next/link';
import { motion, AnimatePresence } from 'framer-motion';
import {
  MessageSquare,
  Calendar,
  FileText,
  ChevronLeft,
  ChevronRight,
  Cloud,
  Check,
  CheckCheck,
  ArrowRight,
  Lock,
  Clock,
  Workflow,
  GitBranch,
  Send,
  ListChecks,
  ShieldCheck
} from 'lucide-react';

export interface FeatureItem {
  id: string;
  name: string;
  tabLabel: string;
  shortLabel: string;
  badge: string;
  tagline: string;
  url: string;
  icon: React.ComponentType<{ size?: number; className?: string }>;
}

const FEATURES: FeatureItem[] = [
  {
    id: 'architecture-flow',
    name: 'Architecture',
    tabLabel: 'Architecture',
    shortLabel: 'PLATFORM PIPELINE',
    badge: 'META CLOUD API • WHATZUPP GATEWAY • SALESFORCE',
    tagline: 'Direct webhook and API bridge connecting WhatsApp Business API to Salesforce',
    url: 'whatzupp.com/dashboard',
    icon: Workflow,
  },
  {
    id: 'whatsapp-inbox',
    name: 'WhatsApp Inbox',
    tabLabel: '2-Way Inbox',
    shortLabel: 'CRM INBOX',
    badge: 'CHATS • REAL-TIME 2-WAY TEAM INBOX',
    tagline: 'Send text, media, PDFs, and approved templates synced to Salesforce records',
    url: 'whatzupp.com/chats',
    icon: MessageSquare,
  },
  {
    id: 'auto-followups',
    name: 'Auto Follow-Ups',
    tabLabel: 'Follow-Ups',
    shortLabel: 'SCHEDULED QUEUE',
    badge: 'AUTOMATION • SCHEDULED FOLLOW-UPS & OPT-OUT SYNC',
    tagline: 'Schedule follow-up WhatsApp messages and automate STOP opt-out updates',
    url: 'whatzupp.com/chats',
    icon: Calendar,
  },
  {
    id: 'campaign-broadcasts',
    name: 'Broadcasts',
    tabLabel: 'Broadcasts',
    shortLabel: 'CAMPAIGN DISPATCH',
    badge: 'CAMPAIGNS • SEGMENTED LISTS & META TEMPLATES',
    tagline: 'Send approved WhatsApp template broadcasts across saved contact lists',
    url: 'whatzupp.com/broadcasts',
    icon: Send,
  },
  {
    id: 'interactive-flows',
    name: 'Interactive Flows',
    tabLabel: 'Lead Flows',
    shortLabel: 'INTERACTIVE FLOWS',
    badge: 'FLOWS • BUTTON & LIST LEAD QUALIFICATION',
    tagline: 'Capture lead details via interactive WhatsApp buttons and update Salesforce Leads',
    url: 'whatzupp.com/conversation-flows',
    icon: ListChecks,
  },
];

export default function HeroFeatureShowcase() {
  const [activeIndex, setActiveIndex] = useState(0);
  const [isPaused, setIsPaused] = useState(false);

  useEffect(() => {
    if (isPaused) return;
    const timer = setInterval(() => {
      setActiveIndex((prev) => (prev + 1) % FEATURES.length);
    }, 4500);
    return () => clearInterval(timer);
  }, [isPaused]);

  const currentFeature = FEATURES[activeIndex];

  return (
    <div className="w-full relative">
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-12 items-center w-full">
        
        {/* ── Left Column: Editorial Headline & Verified Value Proposition ── */}
        <div className="lg:col-span-5 space-y-6 text-left relative z-20 flex flex-col justify-center">
          <div className="inline-flex items-center gap-2 px-3 py-1 rounded-md bg-emerald-50 border border-emerald-200 text-[#15803D] text-xs font-semibold w-fit">
            <ShieldCheck size={14} className="text-[#16A34A]" />
            <span>Official Meta Cloud API &amp; Salesforce Integration</span>
          </div>

          <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-bold tracking-[-0.025em] text-slate-900 leading-[1.15]">
            WhatsApp Business CRM, Built Natively for{' '}
            <span className="text-[#16A34A]">Salesforce.</span>
          </h1>

          <p className="text-slate-600 text-sm sm:text-base max-w-[500px] leading-relaxed">
            Connect Meta WhatsApp Business API directly with <strong>Salesforce Sales Cloud</strong> and <strong>Marketing Cloud</strong>. Manage 2-way conversations, approved templates, broadcasts, and automated lead flows in one unified workspace.
          </p>

          {/* CTA Buttons */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            <Link
              href="/signup"
              className="group px-6 py-3 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm shadow-xs transition-colors flex items-center gap-2 cursor-pointer"
            >
              <span>Request Workspace Access</span>
              <ArrowRight size={15} className="group-hover:translate-x-0.5 transition-transform" />
            </Link>

            <a
              href="#products"
              className="px-5 py-3 rounded-lg bg-white text-slate-700 font-semibold text-sm border border-slate-200 hover:bg-slate-50 hover:text-slate-900 transition-colors cursor-pointer"
            >
              Explore Capabilities
            </a>
          </div>

          {/* Verified Architecture Facts */}
          <div className="pt-5 border-t border-slate-200 grid grid-cols-1 sm:grid-cols-3 gap-3 text-xs text-slate-600 font-medium">
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
              <span>Sales Cloud &amp; SFMC</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
              <span>Direct Meta Cloud API</span>
            </div>
            <div className="flex items-center gap-2">
              <span className="w-1.5 h-1.5 rounded-full bg-[#16A34A] shrink-0" />
              <span>Role-Based Workspaces</span>
            </div>
          </div>
        </div>

        {/* ── Right Column: Clean Interactive Product Architecture Preview ── */}
        <div
          className="lg:col-span-7 relative w-full flex flex-col items-center justify-center"
          onMouseEnter={() => setIsPaused(true)}
          onMouseLeave={() => setIsPaused(false)}
        >
          {/* Interactive Tab Strip */}
          <div className="w-full max-w-[660px] mb-2.5">
            <div className="flex items-center gap-1.5 overflow-x-auto no-scrollbar py-1">
              {FEATURES.map((feat, i) => {
                const isActive = i === activeIndex;
                const Icon = feat.icon;
                return (
                  <button
                    key={feat.id}
                    type="button"
                    onClick={() => setActiveIndex(i)}
                    className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors flex items-center gap-1.5 shrink-0 cursor-pointer border ${
                      isActive
                        ? 'bg-white text-[#15803D] border-emerald-300 shadow-2xs'
                        : 'bg-slate-100/70 text-slate-600 hover:text-slate-900 hover:bg-white border-transparent'
                    }`}
                  >
                    <Icon size={13} className={isActive ? 'text-[#16A34A]' : 'text-slate-400'} />
                    <span className="whitespace-nowrap">{feat.tabLabel}</span>
                  </button>
                );
              })}
            </div>
          </div>

          <div className="relative w-full max-w-[660px]">
            <div className="rounded-xl bg-slate-100 p-2.5 sm:p-3 border border-slate-200 shadow-sm relative">
              
              {/* Window Frame */}
              <div className="bg-white rounded-lg border border-slate-200 overflow-hidden relative min-h-[340px] flex flex-col justify-between">
                
                {/* Titlebar */}
                <div className="px-3.5 py-2.5 bg-slate-50 border-b border-slate-200 flex items-center justify-between shrink-0 gap-2">
                  <div className="flex items-center gap-1.5 shrink-0">
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                    <span className="w-2.5 h-2.5 rounded-full bg-slate-300 inline-block" />
                  </div>

                  <div className="flex items-center gap-1.5 px-3 py-0.5 bg-white rounded-md border border-slate-200 text-[11px] text-slate-500 font-mono truncate">
                    <Lock size={10} className="text-[#16A34A] shrink-0" />
                    <span className="truncate">{currentFeature.url}</span>
                  </div>

                  <span className="text-[11px] font-semibold text-[#15803D] bg-emerald-50 px-2 py-0.5 rounded-md border border-emerald-200 shrink-0">
                    Meta Webhook
                  </span>
                </div>

                {/* Body */}
                <div className="flex-1 flex overflow-hidden">
                  {/* Mini Sidebar */}
                  <div className="w-11 bg-slate-50 border-r border-slate-200 flex flex-col items-center py-3 gap-2 shrink-0">
                    {FEATURES.map((feat, i) => {
                      const isActive = i === activeIndex;
                      const Icon = feat.icon;
                      return (
                        <button
                          key={feat.id}
                          type="button"
                          onClick={() => setActiveIndex(i)}
                          title={feat.name}
                          className={`w-7 h-7 rounded-md flex items-center justify-center transition-colors cursor-pointer ${
                            isActive
                              ? 'bg-emerald-50 text-[#16A34A] border border-emerald-200'
                              : 'text-slate-400 hover:text-slate-700 hover:bg-slate-200/60'
                          }`}
                        >
                          <Icon size={13} />
                        </button>
                      );
                    })}
                  </div>

                  {/* Visual Canvas */}
                  <div className="p-4 sm:p-5 flex-1 flex flex-col justify-center bg-white">
                    <AnimatePresence mode="wait" initial={false}>
                      <motion.div
                        key={currentFeature.id}
                        initial={{ opacity: 0, y: 4 }}
                        animate={{ opacity: 1, y: 0 }}
                        exit={{ opacity: 0, y: -4 }}
                        transition={{ duration: 0.18 }}
                        className="w-full"
                      >
                        {activeIndex === 0 && <ArchitectureFlowDiagram />}
                        {activeIndex === 1 && <WhatsAppInboxPreview />}
                        {activeIndex === 2 && <AutoFollowupsPreview />}
                        {activeIndex === 3 && <BroadcastsPreview />}
                        {activeIndex === 4 && <InteractiveFlowsPreview />}
                      </motion.div>
                    </AnimatePresence>
                  </div>
                </div>

                {/* Footer Controls */}
                <div className="px-4 py-2 bg-slate-50 border-t border-slate-200 flex items-center justify-between shrink-0">
                  <div className="flex items-center gap-1.5">
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev - 1 + FEATURES.length) % FEATURES.length)}
                      className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer"
                      aria-label="Previous module"
                    >
                      <ChevronLeft size={13} />
                    </button>
                    <button
                      type="button"
                      onClick={() => setActiveIndex((prev) => (prev + 1) % FEATURES.length)}
                      className="w-6 h-6 rounded-md bg-white border border-slate-200 text-slate-600 hover:text-slate-900 flex items-center justify-center cursor-pointer"
                      aria-label="Next module"
                    >
                      <ChevronRight size={13} />
                    </button>
                  </div>

                  <div className="text-[11px] font-semibold text-slate-600">
                    {currentFeature.shortLabel} ({activeIndex + 1}/{FEATURES.length})
                  </div>

                  <div className="flex items-center gap-1.5">
                    <img src="/logos/salesforce.svg" alt="Salesforce" className="h-3.5 w-auto" />
                    <span className="text-[11px] font-semibold text-slate-600">LWC Supported</span>
                  </div>
                </div>

              </div>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
}

function ArchitectureFlowDiagram() {
  return (
    <div className="space-y-4 w-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <span className="text-xs font-bold text-slate-900">Bi-Directional Messaging Pipeline</span>
        <span className="text-[11px] font-semibold text-[#15803D] bg-emerald-50 px-2 py-0.5 rounded border border-emerald-200">
          SSE + Webhooks
        </span>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3 items-center py-2">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 text-center space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-[#16A34A] text-white flex items-center justify-center mx-auto">
            <MessageSquare size={15} />
          </div>
          <div className="text-xs font-bold text-slate-900">Meta Cloud API</div>
          <div className="text-[11px] text-slate-500">Messages, media &amp; webhooks</div>
        </div>

        <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-300 text-center space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-[#0B1917] text-[#25D366] flex items-center justify-center mx-auto">
            <Workflow size={15} />
          </div>
          <div className="text-xs font-bold text-slate-900">WhatZupp Engine</div>
          <div className="text-[11px] text-[#15803D] font-medium">Workspace isolation &amp; STOP sync</div>
        </div>

        <div className="p-3 rounded-lg bg-sky-50/70 border border-sky-200 text-center space-y-1.5">
          <div className="w-8 h-8 rounded-lg bg-[#0284C7] text-white flex items-center justify-center mx-auto">
            <Cloud size={15} />
          </div>
          <div className="text-xs font-bold text-slate-900">Salesforce CRM</div>
          <div className="text-[11px] text-slate-600">Sales Cloud &amp; SFMC DEs</div>
        </div>
      </div>

      <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 flex items-center justify-between text-xs text-slate-600">
        <span>Supports Lightning Web Component (LWC) &amp; SFMC Journey Builder</span>
        <span className="font-semibold text-[#16A34A]">2 Workspaces</span>
      </div>
    </div>
  );
}

function WhatsAppInboxPreview() {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-medium text-slate-500">SALES CLOUD · LEAD RECORD</div>
          <h3 className="text-sm font-bold text-slate-900">2-Way Customer Conversation</h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#15803D] text-[11px] font-semibold">
          Synced to Record
        </span>
      </div>

      <div className="p-3 rounded-lg bg-emerald-50/70 border border-emerald-200 space-y-1 ml-4">
        <div className="flex items-center justify-between text-[11px] font-semibold text-emerald-900">
          <span className="flex items-center gap-1.5">
            <FileText size={12} /> Service_Brochure.pdf
          </span>
          <span className="flex items-center gap-1 text-[#15803D]">
            Sent <CheckCheck size={12} className="text-sky-600" />
          </span>
        </div>
        <p className="text-xs text-slate-700">
          Hello! Here is the product overview you requested. Let us know if you would like a walkthrough.
        </p>
      </div>

      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1 mr-4">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-500">
          <span>INBOUND REPLY</span>
          <span className="text-slate-700">Received</span>
        </div>
        <p className="text-xs text-slate-800 font-medium">
          Thanks! Can your team share implementation timelines for Salesforce Sales Cloud?
        </p>
      </div>

      <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 flex items-center justify-between">
        <span>Logged automatically as <span className="font-mono text-slate-800">WhatsApp_Message__c</span></span>
        <span className="font-semibold text-[#16A34A]">Real-Time SSE</span>
      </div>
    </div>
  );
}

function AutoFollowupsPreview() {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-medium text-slate-500">FOLLOW-UP SCHEDULER</div>
          <h3 className="text-sm font-bold text-slate-900">Scheduled WhatsApp Reminders</h3>
        </div>
        <span className="inline-flex items-center gap-1 px-2 py-0.5 rounded bg-sky-50 border border-sky-200 text-sky-700 text-[11px] font-semibold">
          <Clock size={11} /> Background Poller
        </span>
      </div>

      <div className="grid grid-cols-3 gap-2 text-center">
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-xs font-bold text-slate-900">1. Schedule</div>
          <div className="text-[11px] text-slate-500">Pick date, time &amp; message</div>
        </div>
        <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 space-y-1">
          <div className="text-xs font-bold text-emerald-900">2. Dispatch</div>
          <div className="text-[11px] text-[#15803D]">Meta API auto-send</div>
        </div>
        <div className="p-2.5 rounded-lg bg-slate-50 border border-slate-200 space-y-1">
          <div className="text-xs font-bold text-slate-900">3. Update CRM</div>
          <div className="text-[11px] text-slate-500">Status &rarr; Sent</div>
        </div>
      </div>

      <div className="p-2.5 rounded-lg bg-amber-50 border border-amber-200 text-xs text-amber-900 flex items-center gap-2">
        <GitBranch size={14} className="text-amber-700 shrink-0" />
        <span><strong>STOP Opt-Out Handling:</strong> Replies matching STOP/Unsubscribe update Salesforce opt-in status automatically.</span>
      </div>
    </div>
  );
}

function BroadcastsPreview() {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-medium text-slate-500">CAMPAIGN DISPATCH</div>
          <h3 className="text-sm font-bold text-slate-900">Meta Template Broadcasts</h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#15803D] text-[11px] font-semibold">
          Approved Templates
        </span>
      </div>

      <div className="grid grid-cols-2 gap-3">
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Target Source</div>
          <div className="text-xs font-bold text-slate-900">Saved Lists &amp; Labels</div>
          <p className="text-[11px] text-slate-600">Select contacts from Marketing Cloud DE or Sales Cloud workspace lists.</p>
        </div>
        <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-1.5">
          <div className="text-[11px] font-semibold text-slate-500 uppercase">Compliance</div>
          <div className="text-xs font-bold text-slate-900">Template Variables</div>
          <p className="text-[11px] text-slate-600">Preview exact Meta template body, header, and CTA links before dispatching.</p>
        </div>
      </div>

      <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 flex items-center justify-between">
        <span>Logs campaign results directly to Salesforce records</span>
        <Check size={14} className="text-[#16A34A]" />
      </div>
    </div>
  );
}

function InteractiveFlowsPreview() {
  return (
    <div className="space-y-3 w-full">
      <div className="flex items-center justify-between pb-2 border-b border-slate-100">
        <div>
          <div className="text-[11px] font-medium text-slate-500">LEAD QUALIFICATION</div>
          <h3 className="text-sm font-bold text-slate-900">Interactive Button &amp; List Journeys</h3>
        </div>
        <span className="px-2 py-0.5 rounded bg-emerald-50 border border-emerald-200 text-[#15803D] text-[11px] font-semibold">
          Lead State Persisted
        </span>
      </div>

      <div className="p-3 rounded-lg bg-slate-50 border border-slate-200 space-y-2 text-xs">
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#16A34A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">1</span>
          <span className="font-semibold text-slate-800">Inbound prospect triggers interactive service picker</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#16A34A] text-white text-[11px] font-bold flex items-center justify-center shrink-0">2</span>
          <span className="font-semibold text-slate-800">Captures Name, Company &amp; Requirement into Lead record</span>
        </div>
        <div className="flex items-center gap-2">
          <span className="w-5 h-5 rounded-full bg-[#0284C7] text-white text-[11px] font-bold flex items-center justify-center shrink-0">3</span>
          <span className="font-semibold text-slate-800">Sends tailored service banner, summary &amp; website link</span>
        </div>
      </div>

      <div className="px-3 py-2 bg-slate-50 border border-slate-200 rounded-lg text-[11px] text-slate-600 flex items-center justify-between">
        <span>Visual node builder also included for custom keyword flows</span>
        <span className="font-semibold text-[#16A34A]">Conversation Flows</span>
      </div>
    </div>
  );
}
