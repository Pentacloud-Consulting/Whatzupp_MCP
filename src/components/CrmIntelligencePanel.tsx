'use client';

// src/components/CrmIntelligencePanel.tsx
// Zone 4: CRM Intelligence Panel (Width: 380px) for WhatZupp Enterprise CRM Chat Platform
import React, { useState, useEffect } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  Phone, Mail, MessageSquare, Copy, Check, ExternalLink,
  RefreshCw, Shield, Edit3, X, Save, Trash2,
  Calendar, Clock, Zap, Cloud
} from 'lucide-react';
import { Contact } from '@/types';
import { useWorkspace } from '@/components/workspace/WorkspaceProvider';

interface CrmIntelligencePanelProps {
  contact: Contact | null;
  onClose?: () => void;
  onUpdateContact?: (updated: Contact) => void;
}

export default function CrmIntelligencePanel({ contact, onClose, onUpdateContact }: CrmIntelligencePanelProps) {
  const { activeWorkspace } = useWorkspace();
  const isSalesCloud = activeWorkspace?.type === 'salescloud' || activeWorkspace?.id === 'salescloud-ws-1';

  const [activeTab, setActiveTab] = useState<'contact' | 'crm' | 'notes' | 'activity'>('contact');
  const [copiedField, setCopiedField] = useState<string | null>(null);
  const [isSyncing, setIsSyncing] = useState(false);
  const [isEditing, setIsEditing] = useState(false);

  // Editable local fields for the selected contact
  const [editFields, setEditFields] = useState({
    phone: '',
    email: '',
    company: '',
    designation: '',
    location: '',
    tags: ''
  });

  // ─── Follow Ups State for Selected Contact ───
  const [followUps, setFollowUps] = useState<Array<{ id: string; date: string; time: string; message: string; status: string; createdAt: string }>>([]);

  const loadFollowUps = React.useCallback(async () => {
    if (!contact) return;
    try {
      const res = await fetch(`/api/followup?contactId=${contact.id}`);
      const data = await res.json();
      if (res.ok && data.success) {
        setFollowUps(data.followUps || []);
      }
    } catch (e) {
      console.warn('Failed to load follow-ups', e);
    }
  }, [contact]);

  useEffect(() => {
    loadFollowUps();
  }, [contact, loadFollowUps]);

  useEffect(() => {
    const handleFollowUpEvent = (e: any) => {
      if (contact && e.detail?.contactId === contact.id) {
        if (e.detail?.followUps) {
          setFollowUps(e.detail.followUps);
        } else {
          loadFollowUps();
        }
      }
      // Also handle scheduler-level broadcasts (no contactId filter, reload all)
      if (e.detail?.source === 'scheduler') {
        loadFollowUps();
      }
    };

    const handleFollowUpSent = (e: any) => {
      if (!contact) return;
      const { id, status } = e.detail || {};
      if (!id) return;
      setFollowUps(prev => prev.map(fu => fu.id === id ? { ...fu, status: status || 'Sent' } : fu));
    };

    window.addEventListener('wz_followup_updated', handleFollowUpEvent);
    window.addEventListener('wz_followup_sent', handleFollowUpSent);
    return () => {
      window.removeEventListener('wz_followup_updated', handleFollowUpEvent);
      window.removeEventListener('wz_followup_sent', handleFollowUpSent);
    };
  }, [contact, loadFollowUps]);

  // Sync edit fields whenever the selected contact or active workspace changes
  useEffect(() => {
    if (contact) {
      const comp = contact.company || '';
      const defaultEmail = (contact as any).email || '';
      const defaultPhone = contact.phoneNumber
        ? (contact.phoneNumber.startsWith('+') ? contact.phoneNumber : `+${contact.phoneNumber}`)
        : '';
      const defaultTagsStr = (contact as any).tags ? (contact as any).tags.join(', ') : '';

      setEditFields({
        phone: defaultPhone,
        email: defaultEmail,
        company: comp,
        designation: (contact as any).designation || '',
        location: (contact as any).location || '',
        tags: defaultTagsStr
      });
      setIsEditing(false);
    }
  }, [contact, isSalesCloud]);

  if (!contact) {
    return (
      <div className="w-[320px] h-full bg-white border-l border-slate-200 flex flex-col items-center justify-center p-5 text-center shrink-0">
        <div className="w-12 h-12 rounded-xl bg-emerald-50 border border-emerald-200 flex items-center justify-center mb-3 text-[#16A34A]">
          <Shield size={22} />
        </div>
        <h3 className="text-sm font-semibold text-slate-900 mb-1">CRM Intelligence Panel</h3>
        <p className="text-xs text-slate-500 max-w-[220px] leading-relaxed">
          Select a conversation to view Salesforce CRM fields and scheduled follow-ups.
        </p>
      </div>
    );
  }

  const copyToClipboard = (text: string, fieldName: string) => {
    navigator.clipboard.writeText(text);
    setCopiedField(fieldName);
    setTimeout(() => setCopiedField(null), 2000);
  };

  const handleRefreshSync = async () => {
    setIsSyncing(true);
    await loadFollowUps();
    setIsSyncing(false);
  };

  const handleSaveEdit = () => {
    setIsEditing(false);
    if (onUpdateContact && contact) {
      onUpdateContact({
        ...contact,
        phoneNumber: editFields.phone.replace(/^\+/, ''),
        email: editFields.email,
        company: editFields.company,
        designation: editFields.designation,
        location: editFields.location,
        tags: editFields.tags.split(',').map(t => t.trim()).filter(Boolean)
      } as any);
    }
  };

  const initials = contact.name.split(' ').map(w => w[0]).join('').toUpperCase().slice(0, 2) || 'CT';

  // Derived real fields from contact object (never invent defaults)
  const compName = editFields.company || (contact as any).company || '—';
  const displayEmail = editFields.email || (contact as any).email || '';
  const displayPhone = editFields.phone || (contact.phoneNumber ? (contact.phoneNumber.startsWith('+') ? contact.phoneNumber : `+${contact.phoneNumber}`) : '');
  const displayDesignation = editFields.designation || (contact as any).designation || '';
  const displayLocation = editFields.location || (contact as any).location || '';
  const tagList = editFields.tags ? editFields.tags.split(',').map(t => t.trim()).filter(Boolean) : [];

  const sfRecordType = (contact as any).salesforceObjectType || (isSalesCloud ? 'Lead / Contact' : 'Subscriber');
  const sfRecordId = (contact as any).salesforceRecordId || '—';
  const sfSyncUpdated = (contact as any).lastSyncedAt
    ? new Date((contact as any).lastSyncedAt).toLocaleString(undefined, { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })
    : 'Not synced';

  return (
    <aside className="w-[320px] h-full bg-white border-l border-slate-200 flex flex-col shrink-0 font-sans z-20 overflow-hidden">
      
      {/* ─── Top Tabs ─── */}
      <div className="px-4 pt-2.5 pb-0 border-b border-slate-200 bg-slate-50/70 shrink-0">
        <div className="flex items-center justify-between text-[11px] font-semibold text-slate-600">
          {([
            { id: 'contact', label: 'Contact' },
            { id: 'crm', label: 'CRM' },
            { id: 'notes', label: `Follow-Ups (${followUps.length})` },
            { id: 'activity', label: 'Activity' },
          ] as const).map(tab => (
            <button
              key={tab.id}
              onClick={() => setActiveTab(tab.id)}
              className={`pb-2 px-0.5 transition-colors relative cursor-pointer ${
                activeTab === tab.id
                  ? 'text-[#16A34A] font-bold'
                  : 'text-slate-500 hover:text-slate-800'
              }`}
            >
              {tab.label}
              {activeTab === tab.id && (
                <div className="absolute bottom-0 left-0 right-0 h-[2px] bg-[#16A34A] rounded-t-full" />
              )}
            </button>
          ))}
        </div>
      </div>

      {/* ─── Panel Content Body ─── */}
      <div className="flex-1 overflow-y-auto p-3.5 space-y-3.5 scrollbar-thin">
        
        {/* Contact Card Header */}
        <div className="bg-slate-50 rounded-xl p-3 border border-slate-200 flex flex-col items-center text-center relative">
          <div className="mb-2 w-11 h-11 rounded-full bg-[#0B1917] flex items-center justify-center text-white text-sm font-semibold">
            {initials}
          </div>

          <h3 className="text-sm font-bold text-slate-900 tracking-tight">{contact.name}</h3>
          {(displayDesignation || compName !== '—') && (
            <p className="text-[11px] font-medium text-slate-500 mt-0.5">
              {[displayDesignation, compName !== '—' ? compName : ''].filter(Boolean).join(' · ')}
            </p>
          )}
          <div className="mt-1.5 px-2 py-0.5 rounded-md bg-emerald-50 border border-emerald-200 text-[10px] font-semibold text-[#15803D]">
            {contact.whatsappStatus || 'Subscribed'}
          </div>

          {/* Quick Action Pills */}
          <div className="grid grid-cols-3 gap-1.5 w-full mt-3 pt-3 border-t border-slate-200">
            <a
              href={displayPhone ? `tel:${displayPhone}` : undefined}
              className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors text-slate-700"
            >
              <Phone size={13} className="text-[#16A34A]" />
              <span className="text-[10px] font-medium">Call</span>
            </a>
            <a
              href={displayEmail ? `mailto:${displayEmail}` : undefined}
              className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg bg-white border border-slate-200 hover:border-blue-300 hover:bg-blue-50/50 transition-colors text-slate-700"
            >
              <Mail size={13} className="text-blue-600" />
              <span className="text-[10px] font-medium">Email</span>
            </a>
            <a
              href={`https://wa.me/${(contact.phoneNumber || '').replace(/[^0-9]/g, '')}`}
              target="_blank"
              rel="noreferrer"
              className="flex flex-col items-center gap-0.5 p-1.5 rounded-lg bg-white border border-slate-200 hover:border-emerald-300 hover:bg-emerald-50/50 transition-colors text-slate-700"
            >
              <MessageSquare size={13} className="text-[#16A34A]" />
              <span className="text-[10px] font-medium">WhatsApp</span>
            </a>
          </div>
        </div>

        {/* About / Field Info Section */}
        {activeTab === 'contact' && (
        <div className="space-y-3">
          <div className="flex items-center justify-between">
            <h4 className="text-xs font-bold text-slate-900 uppercase tracking-wider">About</h4>
            <button
              onClick={() => setIsEditing(!isEditing)}
              className="text-xs font-semibold text-[#16A34A] hover:underline flex items-center gap-1 cursor-pointer"
            >
              {isEditing ? <X size={12} /> : <Edit3 size={12} />}
              {isEditing ? 'Cancel' : 'Edit'}
            </button>
          </div>

          {isEditing ? (
            <div className="bg-slate-50 rounded-xl border border-emerald-200 p-3.5 space-y-3 text-xs">
              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Phone</label>
                <input
                  type="text"
                  value={editFields.phone}
                  onChange={e => setEditFields({ ...editFields, phone: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-mono font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Email</label>
                <input
                  type="email"
                  value={editFields.email}
                  onChange={e => setEditFields({ ...editFields, email: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Company</label>
                <input
                  type="text"
                  value={editFields.company}
                  onChange={e => setEditFields({ ...editFields, company: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Designation</label>
                <input
                  type="text"
                  value={editFields.designation}
                  onChange={e => setEditFields({ ...editFields, designation: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Location</label>
                <input
                  type="text"
                  value={editFields.location}
                  onChange={e => setEditFields({ ...editFields, location: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>

              <div>
                <label className="text-[10px] font-semibold text-slate-500 block mb-1">Tags (comma separated)</label>
                <input
                  type="text"
                  value={editFields.tags}
                  onChange={e => setEditFields({ ...editFields, tags: e.target.value })}
                  className="w-full px-2.5 py-1.5 rounded-lg border border-slate-200 bg-white font-medium text-slate-900"
                />
              </div>

              <button
                onClick={handleSaveEdit}
                className="w-full py-2 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold flex items-center justify-center gap-1.5 transition-colors cursor-pointer"
              >
                <Save size={13} /> Save Contact Details
              </button>
            </div>
          ) : (
            <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5 text-xs">
              
              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Phone</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-900 font-mono">{displayPhone || '—'}</span>
                  {displayPhone && (
                    <button
                      onClick={() => copyToClipboard(displayPhone, 'phone')}
                      className="text-slate-400 hover:text-slate-700 p-0.5"
                      title="Copy Phone"
                    >
                      {copiedField === 'phone' ? <Check size={13} className="text-[#16A34A]" /> : <Copy size={13} />}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Email</span>
                <div className="flex items-center gap-1.5">
                  <span className="font-semibold text-slate-900 truncate max-w-[160px]">{displayEmail || '—'}</span>
                  {displayEmail && (
                    <button
                      onClick={() => copyToClipboard(displayEmail, 'email')}
                      className="text-slate-400 hover:text-slate-700 p-0.5"
                      title="Copy Email"
                    >
                      {copiedField === 'email' ? <Check size={13} className="text-[#16A34A]" /> : <Copy size={13} />}
                    </button>
                  )}
                </div>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Company</span>
                <span className="font-semibold text-slate-900 truncate max-w-[160px]">{compName}</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Designation</span>
                <span className="font-semibold text-slate-900">{displayDesignation || '—'}</span>
              </div>

              <div className="flex items-center justify-between py-1 border-b border-slate-100">
                <span className="text-slate-500 font-medium">Location</span>
                <span className="font-semibold text-slate-900">{displayLocation || '—'}</span>
              </div>

              {(contact.leadScore !== undefined && contact.leadScore !== null) || ((contact as any).score !== undefined && (contact as any).score !== null) ? (
                <div className="flex items-center justify-between py-1 border-b border-slate-100">
                  <span className="text-slate-500 font-medium flex items-center gap-1">
                    <Zap size={13} className="text-amber-500" /> Score
                  </span>
                  <span className="bg-amber-50 text-amber-700 px-2 py-0.5 rounded-md border border-amber-200 font-mono font-semibold">
                    {contact.leadScore ?? (contact as any).score}
                  </span>
                </div>
              ) : null}

              <div className="flex items-center justify-between pt-1">
                <span className="text-slate-500 font-medium">Tags</span>
                <div className="flex items-center gap-1.5 flex-wrap justify-end">
                  {tagList.length === 0 ? (
                    <span className="text-slate-400">None</span>
                  ) : tagList.map((tag, idx) => (
                    <span
                      key={idx}
                      className="px-2 py-0.5 rounded-md font-semibold text-[10px] border bg-emerald-50 text-[#15803D] border-emerald-200"
                    >
                      {tag}
                    </span>
                  ))}
                </div>
              </div>
            </div>
          )}
        </div>
        )}

        {/* ─── Scheduled Follow-Ups Section ─── */}
        {(activeTab === 'contact' || activeTab === 'notes' || activeTab === 'activity') && (
        <div className="bg-emerald-50/60 border border-emerald-200 rounded-xl p-3.5 space-y-2.5">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2 text-slate-900 font-semibold text-xs">
              <div className="w-6 h-6 rounded-md bg-[#16A34A] text-white flex items-center justify-center">
                <Calendar size={13} />
              </div>
              <span>Scheduled Follow-Ups ({followUps.length})</span>
            </div>
          </div>

          {followUps.length === 0 ? (
            <div className="bg-white rounded-lg p-3 text-center border border-emerald-200/70">
              <p className="text-xs font-medium text-slate-600">No scheduled follow-ups yet.</p>
              <p className="text-[11px] text-slate-500 mt-0.5">Use Follow Up in the chat header to schedule one.</p>
            </div>
          ) : (
            <div className="space-y-2">
              {followUps.map(fu => (
                <div key={fu.id} className="bg-white rounded-lg p-3 border border-emerald-200 space-y-1.5">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5 text-xs font-semibold text-slate-900">
                      <Clock size={13} className="text-[#16A34A]" />
                      <span>{fu.date} at {fu.time}</span>
                    </div>
                    <div className="flex items-center gap-1.5">
                      {fu.status === 'Scheduled' && (
                        <div className="flex items-center gap-1 mr-1">
                          <button
                            onClick={() => window.dispatchEvent(new CustomEvent('wz_followup_edit', { detail: { contactId: contact?.id, followUp: fu } }))}
                            className="p-1 rounded-md text-slate-400 hover:text-blue-600 hover:bg-blue-50 transition-colors"
                            title="Edit Follow-Up"
                          >
                            <Edit3 size={13} />
                          </button>
                          <button
                            onClick={async () => {
                              if (!confirm('Are you sure you want to delete this scheduled follow-up?')) return;
                              try {
                                await fetch(`/api/followup?id=${fu.id}`, { method: 'DELETE' });
                                if (contact?.id) {
                                  loadFollowUps();
                                }
                              } catch (e) {
                                console.error('Failed to delete follow-up', e);
                              }
                            }}
                            className="p-1 rounded-md text-slate-400 hover:text-red-600 hover:bg-red-50 transition-colors"
                            title="Delete Follow-Up"
                          >
                            <Trash2 size={13} />
                          </button>
                        </div>
                      )}
                      <span className={`px-2 py-0.5 rounded-md text-[10px] font-semibold border ${
                        fu.status === 'Sent'
                          ? 'bg-blue-50 text-blue-700 border-blue-200'
                          : fu.status === 'Failed'
                          ? 'bg-red-50 text-red-700 border-red-200'
                          : 'bg-emerald-50 text-[#15803D] border-emerald-200'
                      }`}>
                        {fu.status}
                      </span>
                    </div>
                  </div>
                  <p className="text-xs text-slate-700 leading-snug break-words">
                    {fu.message}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
        )}

        {/* Salesforce CRM / SFMC Intelligence Widget */}
        {(activeTab === 'contact' || activeTab === 'crm' || activeTab === 'activity') && (
        isSalesCloud ? (
          /* ─── Sales Cloud Workspace View ─── */
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5 relative overflow-hidden">
            <div className="h-1 bg-[#0284C7] absolute top-0 left-0 right-0" />
            
            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-sky-50 border border-sky-200 flex items-center justify-center text-sky-600">
                  <Cloud size={12} />
                </div>
                <h4 className="text-xs font-bold text-slate-900">Salesforce Sales Cloud</h4>
              </div>

              <a
                href="https://login.salesforce.com"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] font-semibold text-sky-600 hover:underline flex items-center gap-0.5"
              >
                Salesforce <ExternalLink size={11} />
              </a>
            </div>

            <div className="space-y-1.5 text-xs pt-0.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Object Type</span>
                <span className="px-2 py-0.5 rounded-md bg-sky-50 text-sky-700 font-semibold text-[10px] border border-sky-200">
                  {sfRecordType}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Record ID</span>
                <span className="font-mono text-[11px] font-semibold text-slate-900 truncate max-w-[160px] text-right">{sfRecordId}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Account / Company</span>
                <span className="font-semibold text-slate-900 truncate max-w-[150px] text-right">{compName}</span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Contact</span>
                <span className="font-semibold text-slate-900 truncate max-w-[150px] text-right">{contact.name}</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                <span className="text-slate-500 font-medium">Last Synced</span>
                <button
                  onClick={handleRefreshSync}
                  className="text-slate-600 hover:text-slate-900 font-mono flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} className={isSyncing ? 'animate-spin text-sky-600' : ''} /> {sfSyncUpdated}
                </button>
              </div>
            </div>
          </div>
        ) : (
          /* ─── Marketing Cloud (SFMC) Workspace View ─── */
          <div className="bg-white rounded-xl border border-slate-200 p-3.5 space-y-2.5 relative overflow-hidden">
            <div className="h-1 bg-[#16A34A] absolute top-0 left-0 right-0" />
            
            <div className="flex items-center justify-between pt-0.5">
              <div className="flex items-center gap-1.5">
                <div className="w-5 h-5 rounded-md bg-emerald-50 border border-emerald-200 flex items-center justify-center text-[#16A34A]">
                  <Cloud size={12} />
                </div>
                <h4 className="text-xs font-bold text-slate-900">Marketing Cloud (SFMC)</h4>
              </div>

              <a
                href="https://mc.exacttarget.com"
                target="_blank"
                rel="noreferrer"
                className="text-[10px] font-semibold text-[#16A34A] hover:underline flex items-center gap-0.5"
              >
                ExactTarget <ExternalLink size={11} />
              </a>
            </div>

            <div className="space-y-1.5 text-xs pt-0.5">
              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Opt-In Status</span>
                <span className="px-2 py-0.5 rounded-md bg-emerald-50 text-[#15803D] font-semibold text-[10px] border border-emerald-200">
                  {contact.whatsappStatus || 'Active'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Subscriber Key</span>
                <span className="font-mono font-semibold text-slate-900 truncate max-w-[150px] text-right">
                  {contact.phoneNumber ? contact.phoneNumber.replace(/[^0-9]/g, '') : '—'}
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Data Extension</span>
                <span className="font-semibold text-[#15803D] truncate max-w-[150px] text-right">
                  WhatZupp_Contacts_DE
                </span>
              </div>

              <div className="flex items-center justify-between">
                <span className="text-slate-500 font-medium">Channel</span>
                <span className="font-semibold text-slate-900">WhatsApp / SFMC</span>
              </div>

              <div className="flex items-center justify-between pt-1 border-t border-slate-100 text-[11px]">
                <span className="text-slate-500 font-medium">DE Synced</span>
                <button
                  onClick={handleRefreshSync}
                  className="text-slate-600 hover:text-slate-900 font-mono flex items-center gap-1 cursor-pointer"
                >
                  <RefreshCw size={11} className={isSyncing ? 'animate-spin text-[#16A34A]' : ''} /> {sfSyncUpdated}
                </button>
              </div>
            </div>
          </div>
        )
        )}

      </div>
    </aside>
  );
}
