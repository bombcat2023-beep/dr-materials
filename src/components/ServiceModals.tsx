'use client';

import React, { useState, useEffect } from 'react';
import { ServiceListing, CRAFT_DISCIPLINES } from '@/types/market';

type Props = {
  open: boolean;
  defaultContact: string;
  editing?: ServiceListing | null;
  onClose: () => void;
  onSubmit: (payload: {
    provider_name: string;
    disciplines: string[];
    terms: string | null;
    description: string;
    contact_method: string;
    discord_handle: string | null;
  }) => Promise<void>;
};

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm';

export function ListServiceModal({ open, defaultContact, editing, onClose, onSubmit }: Props) {
  const [name, setName] = useState(defaultContact);
  const [disciplines, setDisciplines] = useState<string[]>([]);
  const [terms, setTerms] = useState('');
  const [description, setDescription] = useState('');
  const [contactMethod, setContactMethod] = useState('');
  const [discord, setDiscord] = useState('');

  useEffect(() => {
    if (editing) {
      setName(editing.provider_name);
      setDisciplines(editing.disciplines || []);
      setTerms(editing.terms || '');
      setDescription(editing.description);
      setContactMethod(editing.contact_method);
      setDiscord(editing.discord_handle || '');
    } else {
      if (defaultContact) setName(defaultContact);
      else setName('');
      setDisciplines([]);
      setTerms('');
      setDescription('');
      setContactMethod('');
      setDiscord('');
    }
  }, [editing, open]);

  useEffect(() => {
    if (defaultContact && !name && !editing) setName(defaultContact);
  }, [defaultContact]);

  if (!open) return null;

  const toggle = (d: string) =>
    setDisciplines((prev) => (prev.includes(d) ? prev.filter((x) => x !== d) : [...prev, d]));

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!name.trim() || !description.trim() || !contactMethod.trim() || disciplines.length === 0) return;

    await onSubmit({
      provider_name: name.trim(),
      disciplines,
      terms: terms.trim() || null,
      description: description.trim(),
      contact_method: contactMethod.trim(),
      discord_handle: discord.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-lg space-y-3.5 my-8"
      >
        <h2 className="text-lg font-bold">
          {editing ? 'Edit Service Listing' : 'List Your Crafting Services'}
        </h2>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Crafter Name / Handle</label>
          <input
            type="text"
            required
            value={name}
            onChange={(e) => setName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Services Offered (select all that apply)
          </label>
          <div className="grid grid-cols-2 gap-x-3 gap-y-1.5 bg-slate-950 border border-slate-800 rounded-lg p-3">
            {CRAFT_DISCIPLINES.map((d) => (
              <label
                key={d}
                className="inline-flex items-center gap-2 text-xs text-slate-200 cursor-pointer"
              >
                <input
                  type="checkbox"
                  checked={disciplines.includes(d)}
                  onChange={() => toggle(d)}
                  className="accent-amber-500"
                />
                {d}
              </label>
            ))}
          </div>
          {disciplines.length === 0 && (
            <p className="text-[11px] text-slate-500 mt-1">Pick at least one.</p>
          )}
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Terms (optional)</label>
          <input
            type="text"
            placeholder="e.g. Customer supplies materials, tip appreciated, in-game payment only"
            value={terms}
            onChange={(e) => setTerms(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">
            Brief description of the services you provide
          </label>
          <textarea
            rows={4}
            required
            placeholder="What you craft, circle/ranks, turnaround, pricing if you want to list it..."
            value={description}
            onChange={(e) => setDescription(e.target.value)}
            className={inputCls}
          />
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Contact Method</label>
            <input
              type="text"
              required
              placeholder="e.g. In-game whisper to Name, Discord"
              value={contactMethod}
              onChange={(e) => setContactMethod(e.target.value)}
              className={inputCls}
            />
          </div>
          <div>
            <label className="block text-xs text-slate-400 mb-1">Discord Handle (optional)</label>
            <input
              type="text"
              placeholder="e.g. Discord Username"
              value={discord}
              onChange={(e) => setDiscord(e.target.value)}
              className={inputCls}
            />
          </div>
        </div>

        <div className="flex justify-end gap-2 pt-2">
          <button
            type="button"
            onClick={onClose}
            className="px-4 py-2 rounded-lg text-sm bg-slate-800 hover:bg-slate-700 cursor-pointer"
          >
            Cancel
          </button>
          <button
            type="submit"
            disabled={disciplines.length === 0}
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {editing ? 'Save Changes' : 'Post Services'}
          </button>
        </div>
      </form>
    </div>
  );
}
