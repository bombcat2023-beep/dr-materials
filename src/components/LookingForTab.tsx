'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  CheckCircle2,
  User,
  MessageSquare,
  Search,
  Trash2,
  Pencil,
  Hammer,
} from 'lucide-react';
import { LookingForListing, fmtNum, fmtUsd } from '@/types/market';

type Props = {
  items: LookingForListing[];
  userId?: string;
  onPost: () => void;
  onEdit: (item: LookingForListing) => void;
  onMarkFulfilled: (item: LookingForListing) => void;
  onDelete: (item: LookingForListing) => void;
};

export function LookingForTab({ items, userId, onPost, onEdit, onMarkFulfilled, onDelete }: Props) {
  const [query, setQuery] = useState('');
  const [craftedOnly, setCraftedOnly] = useState(false);

  const active = useMemo(() => {
    const q = query.trim().toLowerCase();
    return items.filter(
      (i) =>
        i.status === 'active' &&
        (!craftedOnly || i.is_crafted) &&
        (!q ||
          i.item_name.toLowerCase().includes(q) ||
          (i.notes || '').toLowerCase().includes(q) ||
          (i.materials_needed || '').toLowerCase().includes(q))
    );
  }, [items, query, craftedOnly]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Search className="w-4 h-4" />
            Looking For ({active.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Rare items, crafted items, remedies and more. (Raw materials requests should go through
            the &quot;Post Buy Order&quot; Link)
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <input
            type="text"
            placeholder="Search..."
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-3 py-1.5 text-xs w-48"
          />
          <label className="inline-flex items-center gap-1.5 text-xs text-slate-300 cursor-pointer">
            <input
              type="checkbox"
              checked={craftedOnly}
              onChange={(e) => setCraftedOnly(e.target.checked)}
              className="accent-amber-500"
            />
            Crafted only
          </label>
          {userId && (
            <button
              type="button"
              onClick={onPost}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-2 rounded-lg text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Looking For
            </button>
          )}
        </div>
      </div>

      {active.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
          Nothing posted yet. Sign in and click &ldquo;Looking For&rdquo; to add the first request!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {active.map((i) => (
            <div
              key={i.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="flex items-start justify-between gap-3">
                <div className="space-y-1">
                  <div className="text-lg font-bold text-slate-100">{i.item_name}</div>
                  <div className="flex flex-wrap gap-1.5">
                    {i.is_crafted && (
                      <span className="inline-flex items-center gap-1 px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-500/20 text-amber-400">
                        <Hammer className="w-3 h-3" />
                        Crafted
                      </span>
                    )}
                    {i.is_crafted && i.has_materials != null && (
                      <span
                        className={`px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase ${
                          i.has_materials
                            ? 'bg-emerald-500/20 text-emerald-400'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        {i.has_materials ? 'Has materials' : 'Needs materials'}
                      </span>
                    )}
                  </div>
                </div>

                <div className="text-right font-mono text-xs">
                  {i.offer_pk == null && i.offer_usd == null ? (
                    <div className="text-slate-400">Open to offers</div>
                  ) : (
                    <>
                      {i.offer_pk != null && (
                        <div className="text-amber-400">{fmtNum(i.offer_pk)} PK</div>
                      )}
                      {i.offer_usd != null && (
                        <div className="text-amber-400">{fmtUsd(i.offer_usd)}</div>
                      )}
                    </>
                  )}
                </div>
              </div>

              {i.materials_needed && (
                <p className="text-xs text-slate-300">
                  <span className="text-slate-400">Needs: </span>
                  {i.materials_needed}
                </p>
              )}
              {i.notes && <p className="text-xs text-slate-300 italic">{i.notes}</p>}

              {userId === i.user_id && (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(i)}
                    className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onMarkFulfilled(i)}
                    className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-xs font-medium cursor-pointer"
                  >
                    <CheckCircle2 className="w-3.5 h-3.5" />
                    Mark Fulfilled
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(i)}
                    className="inline-flex items-center gap-1 bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                  >
                    <Trash2 className="w-3.5 h-3.5" />
                    Delete
                  </button>
                </div>
              )}

              <div className="pt-3 border-t border-slate-800 flex flex-wrap items-center gap-2.5 text-xs text-slate-300">
                <span className="inline-flex items-center gap-1">
                  <User className="w-3.5 h-3.5 text-amber-400" />
                  <strong>{i.seller_contact}</strong>
                </span>
                {i.discord_handle && (
                  <span className="inline-flex items-center gap-1 text-indigo-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {i.discord_handle}
                  </span>
                )}
                {i.discord_id && (
                  <a
                    href={`https://discord.com/users/${i.discord_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-300 px-2 py-0.5 rounded text-xs font-medium transition"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Message on Discord
                  </a>
                )}
                <span className="ml-auto text-slate-500">
                  {new Date(i.created_at).toLocaleDateString()}
                </span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
