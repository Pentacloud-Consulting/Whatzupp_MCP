// src/components/ToastNotification.tsx
// Animated toast notification for incoming WhatsApp messages.

import React from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { X, MessageCircle } from 'lucide-react';

interface ToastNotificationProps {
  phoneNumber: string;
  contactName?: string;
  messagePreview: string;
  onDismiss: () => void;
  onClick: (phoneNumber: string) => void;
}

const ToastNotification: React.FC<ToastNotificationProps> = ({
  phoneNumber,
  contactName,
  messagePreview,
  onDismiss,
  onClick,
}) => {
  const displayName = contactName || phoneNumber;
  const initials = displayName
    .split(' ')
    .map((w: string) => w.charAt(0).toUpperCase())
    .slice(0, 2)
    .join('');

  const getAvatarColor = (name: string) => {
    const colors = ['#16A34A', '#0284C7', '#0F766E', '#D97706', '#059669', '#334155'];
    const hash = name.split('').reduce((acc: number, char: string) => acc + char.charCodeAt(0), 0);
    return colors[hash % colors.length];
  };

  const avatarColor = getAvatarColor(displayName);
  const preview = messagePreview.length > 60
    ? messagePreview.substring(0, 57) + '...'
    : messagePreview;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: -60, x: 20, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, x: 0, scale: 1 }}
        exit={{ opacity: 0, y: -40, x: 40, scale: 0.85 }}
        transition={{ 
          type: 'spring', 
          stiffness: 400, 
          damping: 30,
          mass: 0.8 
        }}
        className="toast-notification"
        onClick={() => onClick(phoneNumber)}
        style={{
          position: 'fixed',
          top: '20px',
          right: '20px',
          zIndex: 9999,
          width: '360px',
          maxWidth: 'calc(100vw - 40px)',
          cursor: 'pointer',
        }}
      >
        {/* Card */}
        <div
          style={{
            background: 'rgba(255, 255, 255, 0.98)',
            backdropFilter: 'blur(12px)',
            borderRadius: '12px',
            border: '1px solid #E2E8F0',
            boxShadow: '0 12px 32px rgba(15, 23, 42, 0.12)',
            padding: '14px 16px',
            overflow: 'hidden',
            position: 'relative',
          }}
        >
          {/* Left accent bar */}
          <div
            style={{
              position: 'absolute',
              left: 0,
              top: 0,
              bottom: 0,
              width: '4px',
              background: '#16A34A',
              borderRadius: '12px 0 0 12px',
            }}
          />

          <div className="flex items-start gap-3">
            {/* Avatar */}
            <div
              className="flex-shrink-0 flex items-center justify-center"
              style={{
                width: '42px',
                height: '42px',
                borderRadius: '10px',
                backgroundColor: avatarColor,
                color: '#fff',
                fontSize: '14px',
                fontWeight: 600,
              }}
            >
              {initials}
            </div>

            {/* Content */}
            <div className="flex-1 min-w-0">
              {/* Header */}
              <div className="flex items-center justify-between mb-0.5">
                <div className="flex items-center gap-1.5">
                  <MessageCircle size={12} style={{ color: '#16A34A' }} />
                  <span
                    className="text-[13px] font-semibold truncate"
                    style={{ color: '#0f172a', maxWidth: '180px', display: 'block' }}
                  >
                    {displayName}
                  </span>
                </div>
                <button
                  onClick={(e) => {
                    e.stopPropagation();
                    onDismiss();
                  }}
                  className="p-0.5 rounded-full transition-colors text-slate-400 hover:text-slate-600 hover:bg-slate-100"
                >
                  <X size={14} />
                </button>
              </div>

              {/* Message preview */}
              <p
                className="text-[12.5px] leading-[17px]"
                style={{ color: '#64748b', margin: 0 }}
              >
                {preview}
              </p>

              {/* Tiny "now" label */}
              <span
                className="text-[10px] mt-1 inline-block"
                style={{ color: '#94a3b8' }}
              >
                just now
              </span>
            </div>
          </div>

          {/* Progress bar — auto-dismiss indicator */}
          <motion.div
            initial={{ scaleX: 1 }}
            animate={{ scaleX: 0 }}
            transition={{ duration: 5, ease: 'linear' }}
            style={{
              position: 'absolute',
              bottom: 0,
              left: 0,
              right: 0,
              height: '3px',
              background: '#16A34A',
              transformOrigin: 'left',
              borderRadius: '0 0 12px 12px',
            }}
          />
        </div>
      </motion.div>
    </AnimatePresence>
  );
};

export default ToastNotification;
