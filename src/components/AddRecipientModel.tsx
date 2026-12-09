import React, { useState } from 'react';
import { Contact } from '@/types';
import { motion } from 'framer-motion';
import { X, UserPlus } from 'lucide-react';

interface AddRecipientModalProps {
  onAdd: (contact: Contact) => void;
  onClose: () => void;
}

const AddRecipientModal: React.FC<AddRecipientModalProps> = ({ onAdd, onClose }) => {
  const [name, setName] = useState('');
  const [phoneNumber, setPhoneNumber] = useState('');
  const [error, setError] = useState('');

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !phoneNumber.trim()) {
      setError('Both name and phone number are required');
      return;
    }
    if (!/^[+]?\d{10,15}$/.test(phoneNumber)) {
      setError('Please enter a valid phone number');
      return;
    }

    const lastLetter = name.trim().slice(-1).toUpperCase();

    onAdd({
      id: Date.now().toString(),
      name,
      phoneNumber,
      avatar: lastLetter,
      lastSeen: new Date().toISOString(),
      online: undefined
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 flex items-center justify-center z-50 bg-slate-900/40 backdrop-blur-sm p-4">
      <motion.div
        initial={{ opacity: 0, scale: 0.95, y: 12 }}
        animate={{ opacity: 1, scale: 1, y: 0 }}
        exit={{ opacity: 0, scale: 0.95, y: 12 }}
        transition={{ duration: 0.18 }}
        className="rounded-xl bg-white border border-slate-200 shadow-lg p-6 w-full max-w-md relative"
      >
        <button 
          type="button"
          className="absolute top-4 right-4 p-1.5 rounded-lg text-slate-400 hover:text-slate-700 hover:bg-slate-100 transition-colors"
          onClick={onClose}
        >
          <X size={18} />
        </button>

        <div className="flex items-center gap-3 mb-5">
          <div className="p-2.5 rounded-lg bg-emerald-50 border border-emerald-200 text-[#16A34A]">
            <UserPlus size={20} />
          </div>
          <h2 className="text-lg font-semibold text-slate-900">Add New Recipient</h2>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider text-slate-500">Name</label>
            <input
              type="text"
              value={name}
              onChange={(e) => setName(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-sm focus:outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-500/15 transition-all"
              placeholder="John Doe"
            />
          </div>

          <div>
            <label className="block text-xs font-semibold mb-1.5 uppercase tracking-wider text-slate-500">Phone Number</label>
            <input
              type="text"
              value={phoneNumber}
              onChange={(e) => setPhoneNumber(e.target.value)}
              className="w-full p-3 rounded-lg bg-slate-50 border border-slate-200 text-slate-900 text-sm font-mono focus:outline-none focus:border-[#16A34A] focus:ring-2 focus:ring-emerald-500/15 transition-all"
              placeholder="919876543210"
            />
            <p className="text-[11px] mt-1.5 text-slate-500">Include country code without + (e.g., 91 for India, 1 for US)</p>
          </div>

          {error && (
            <p className="text-xs text-center py-2 px-3 rounded-lg text-rose-700 bg-rose-50 border border-rose-200">{error}</p>
          )}

          <div className="flex gap-3 pt-1">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 py-2.5 rounded-lg font-semibold text-sm bg-slate-100 hover:bg-slate-200 text-slate-700 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="flex-[2] py-2.5 rounded-lg bg-[#16A34A] hover:bg-[#15803D] text-white font-semibold text-sm transition-colors flex items-center justify-center gap-1.5 shadow-xs"
            >
              <UserPlus size={15} />
              Add Recipient
            </button>
          </div>
        </form>
      </motion.div>
    </div>
  );
};

export default AddRecipientModal;
