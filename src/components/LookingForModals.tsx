'use client';

import React, { useState, useEffect } from 'react';
import { LookingForListing } from '@/types/market';

type Payload = {
  item_name: string;
  is_crafted: boolean;
  has_materials: boolean | null;
  materials_needed: string | null;
  offer_pk: number | null;
  offer_usd: number | null;
  notes: string | null;
  seller_contact: string;
  discord_handle: string | null;
};

type Props = {
  open: boolean;
  defaultContact: string;
  editing?: LookingForListing | null;
  onClose: () => void;
  onSubmit: (payload: Payload) => Promise<void>;
};

const inputCls = 'w-full bg-slate-950 border border-slate-800 rounded-lg px-3 py-2 text-sm';

function YesNo({
  value,
  onChange,
}: {
  value: boolean | null;
  onChange: (v: boolean) => void;
}) {
  return (
    <div className="flex gap-2">
      {([true, false] as const).map((opt) => (
        <button
          key={String(opt)}
          type="button"
          onClick={() => onChange(opt)}
          className={`px-4 py-1.5 rounded-lg text-xs font-semibold cursor-pointer transition ${
            value === opt
              ? 'bg-amber-500 text-slate-950'
              : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
          }`}
        >
          {opt ? 'Yes' : 'No'}
        </button>
      ))}
    </div>
  );
}

export function ListLookingForModal({ open, defaultContact, editing, onClose, onSubmit }: Props) {
  const [itemName, setItemName] = useState('');
  const [isCrafted, setIsCrafted] = useState<boolean | null>(null);
  const [hasMaterials, setHasMaterials] = useState<boolean | null>(null);
  const [materialsNeeded, setMaterialsNeeded] = useState('');
  const [priceMode, setPriceMode] = useState<'None' | 'PK' | 'USD' | 'Both'>('None');
  const [pk, setPk] = useState('');
  const [usd, setUsd] = useState('');
  const [notes, setNotes] = useState('');
  const [contact, setContact] = useState(defaultContact);
  const [discord, setDiscord] = useState('');

  useEffect(() => {
    if (editing) {
      setItemName(editing.item_name);
      setIsCrafted(editing.is_crafted);
      setHasMaterials(editing.has_materials);
      setMaterialsNeeded(editing.materials_needed || '');
      setPriceMode(
        editing.offer_pk != null && editing.offer_usd != null
          ? 'Both'
          : editing.offer_pk != null
          ? 'PK'
          : editing.offer_usd != null
          ? 'USD'
          : 'None'
      );
      setPk(editing.offer_pk != null ? String(editing.offer_pk) : '');
      setUsd(editing.offer_usd != null ? String(editing.offer_usd) : '');
      setNotes(editing.notes || '');
      setContact(editing.seller_contact);
      setDiscord(editing.discord_handle || '');
    } else {
      setItemName('');
      setIsCrafted(null);
      setHasMaterials(null);
      setMaterialsNeeded('');
      setPriceMode('None');
      setPk('');
      setUsd('');
      setNotes('');
      if (defaultContact) setContact(defaultContact);
      setDiscord('');
    }
  }, [editing, open]);

  useEffect(() => {
    if (defaultContact && !contact && !editing) setContact(defaultContact);
  }, [defaultContact]);

  if (!open) return null;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!itemName.trim() || !contact.trim() || isCrafted === null) return;
    if (isCrafted && hasMaterials === null) return;

    const pkVal = (priceMode === 'PK' || priceMode === 'Both') && pk ? Number(pk) : null;
    const usdVal = (priceMode === 'USD' || priceMode === 'Both') && usd ? Number(usd) : null;

    await onSubmit({
      item_name: itemName.trim(),
      is_crafted: isCrafted,
      has_materials: isCrafted ? hasMaterials : null,
      materials_needed: isCrafted && hasMaterials === false ? materialsNeeded.trim() || null : null,
      offer_pk: pkVal,
      offer_usd: usdVal,
      notes: notes.trim() || null,
      seller_contact: contact.trim(),
      discord_handle: discord.trim() || null,
    });
  };

  return (
    <div className="fixed inset-0 bg-black/75 flex items-center justify-center p-4 z-50 overflow-y-auto">
      <form
        onSubmit={handleSubmit}
        className="bg-slate-900 border border-slate-700 rounded-xl p-6 w-full max-w-md space-y-3.5 my-8"
      >
        <h2 className="text-lg font-bold">
          {editing ? 'Edit Looking For Post' : 'Looking For...'}
        </h2>
        <p className="text-xs text-slate-400">
          For rare items, crafted weapons/armor/remedies, or anything else. Looking for raw
          materials? Use &ldquo;Post Buy Order&rdquo; on the Marketplace tab.
        </p>

        <div>
          <label className="block text-xs text-slate-400 mb-1">What are you looking for?</label>
          <input
            type="text"
            required
            placeholder="e.g. Crossbow with ... / Rare ring / Elanthian Cuffs"
            value={itemName}
            onChange={(e) => setItemName(e.target.value)}
            className={inputCls}
          />
        </div>

        <div>
          <label className="block text-xs text-slate-400 mb-1">Is it a crafted item?</label>
          <YesNo
            value={isCrafted}
            onChange={(v) => {
              setIsCrafted(v);
              if (!v) {
                setHasMaterials(null);
                setMaterialsNeeded('');
              }
            }}
          />
        </div>

        {isCrafted === true && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Do you have the materials for it?
            </label>
            <YesNo value={hasMaterials} onChange={setHasMaterials} />
          </div>
        )}

        {isCrafted === true && hasMaterials === false && (
          <div>
            <label className="block text-xs text-slate-400 mb-1">
              Describe the item(s) / materials you need
            </label>
            <textarea
              rows={3}
              placeholder="e.g. Need a crafter to supply everything for a bronze scimitar, or need 2 volumes of X..."
              value={materialsNeeded}
              onChange={(e) => setMaterialsNeeded(e.target.value)}
              className={inputCls}
            />
          </div>
        )}

        <div>
          <label className="block text-xs text-slate-400 mb-1">What will you offer? (optional)</label>
          <div className="flex gap-1.5 mb-2">
            {(['None', 'PK', 'USD', 'Both'] as const).map((mode) => (
              <button
                key={mode}
                type="button"
                onClick={() => setPriceMode(mode)}
                className={`px-3 py-1 rounded-md text-xs font-medium cursor-pointer transition ${
                  priceMode === mode
                    ? 'bg-amber-500 text-slate-950 font-semibold'
                    : 'bg-slate-800 hover:bg-slate-700 text-slate-300'
                }`}
              >
                {mode === 'None' ? 'Open to offers' : mode === 'USD' ? '$' : mode}
              </button>
            ))}
          </div>
          {priceMode !== 'None' && (
            <div className="grid grid-cols-2 gap-3">
              {(priceMode === 'PK' || priceMode === 'Both') && (
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="PK"
                  value={pk}
                  onChange={(e) => setPk(e.target.value)}
                  className={inputCls}
                />
              )}
              {(priceMode === 'USD' || priceMode === 'Both') && (
                <input
                  type="number"
                  min="0"
                  step="any"
                  placeholder="$ (USD)"
                  value={usd}
                  onChange={(e) => setUsd(e.target.value)}
                  className={inputCls}
                />
              )}
            </div>
          )}
        </div>

        <div className="grid grid-cols-2 gap-3">
          <div>
            <label className="block text-xs text-slate-400 mb-1">Name / Handle</label>
            <input
              type="text"
              required
              value={contact}
              onChange={(e) => setContact(e.target.value)}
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

        <div>
          <label className="block text-xs text-slate-400 mb-1">Notes (optional)</label>
          <textarea
            rows={2}
            placeholder="Any other details"
            value={notes}
            onChange={(e) => setNotes(e.target.value)}
            className={inputCls}
          />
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
            className="px-4 py-2 rounded-lg text-sm font-semibold bg-amber-500 hover:bg-amber-400 text-slate-950 cursor-pointer"
          >
            {editing ? 'Save Changes' : 'Post'}
          </button>
        </div>
      </form>
    </div>
  );
}
