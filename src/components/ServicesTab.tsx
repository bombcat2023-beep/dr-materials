'use client';

import React, { useMemo, useState } from 'react';
import {
  Plus,
  User,
  MessageSquare,
  Trash2,
  Pencil,
  Wrench,
  PauseCircle,
} from 'lucide-react';
import { ServiceListing, CRAFT_DISCIPLINES } from '@/types/market';

type Props = {
  services: ServiceListing[];
  userId?: string;
  onPost: () => void;
  onEdit: (s: ServiceListing) => void;
  onToggleStatus: (s: ServiceListing) => void;
  onDelete: (s: ServiceListing) => void;
};

export function ServicesTab({ services, userId, onPost, onEdit, onToggleStatus, onDelete }: Props) {
  const [query, setQuery] = useState('');
  const [discipline, setDiscipline] = useState('');

  const visible = useMemo(() => {
    const q = query.trim().toLowerCase();
    return services.filter(
      (s) =>
        s.status === 'active' &&
        (!discipline || s.disciplines.includes(discipline)) &&
        (!q ||
          s.provider_name.toLowerCase().includes(q) ||
          s.description.toLowerCase().includes(q) ||
          (s.terms || '').toLowerCase().includes(q))
    );
  }, [services, query, discipline]);

  return (
    <div className="space-y-6">
      <div className="bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-wrap items-center justify-between gap-3">
        <div>
          <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 flex items-center gap-2">
            <Wrench className="w-4 h-4" />
            Service Providers ({visible.length})
          </h2>
          <p className="text-xs text-slate-400 mt-0.5">
            Crafters offering their services. Reach out to discuss pricing and details.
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
          <select
            value={discipline}
            onChange={(e) => setDiscipline(e.target.value)}
            className="bg-slate-950 border border-slate-800 rounded-lg px-2 py-1.5 text-xs"
          >
            <option value="">All disciplines</option>
            {CRAFT_DISCIPLINES.map((d) => (
              <option key={d} value={d}>
                {d}
              </option>
            ))}
          </select>
          {userId && (
            <button
              type="button"
              onClick={onPost}
              className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-2 rounded-lg text-xs cursor-pointer"
            >
              <Plus className="w-3.5 h-3.5" />
              Offer Services
            </button>
          )}
        </div>
      </div>

      {visible.length === 0 ? (
        <div className="bg-slate-900 border border-slate-800 rounded-xl p-8 text-center text-sm text-slate-400">
          No service providers listed yet. Sign in and click &ldquo;Offer Services&rdquo; to be
          the first!
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {visible.map((s) => (
            <div
              key={s.id}
              className="bg-slate-900 border border-slate-800 rounded-xl p-5 flex flex-col justify-between gap-3"
            >
              <div className="space-y-2">
                <div className="text-lg font-bold text-slate-100">{s.provider_name}</div>
                <div className="flex flex-wrap gap-1.5">
                  {s.disciplines.map((d) => (
                    <span
                      key={d}
                      className="px-1.5 py-0.5 rounded text-[10px] font-semibold uppercase bg-amber-500/20 text-amber-400"
                    >
                      {d}
                    </span>
                  ))}
                </div>
                <p className="text-sm text-slate-300 whitespace-pre-wrap">{s.description}</p>
                {s.terms && (
                  <p className="text-xs text-slate-400">
                    <span className="uppercase tracking-wider text-slate-500">Terms: </span>
                    {s.terms}
                  </p>
                )}
              </div>

              {userId === s.user_id && (
                <div className="inline-flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => onEdit(s)}
                    className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                  >
                    <Pencil className="w-3.5 h-3.5" />
                    Edit
                  </button>
                  <button
                    type="button"
                    onClick={() => onToggleStatus(s)}
                    className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                  >
                    <PauseCircle className="w-3.5 h-3.5" />
                    Pause
                  </button>
                  <button
                    type="button"
                    onClick={() => onDelete(s)}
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
                  <span className="text-slate-400">Contact:</span>{' '}
                  <strong>{s.contact_method}</strong>
                </span>
                {s.discord_handle && (
                  <span className="inline-flex items-center gap-1 text-indigo-400">
                    <MessageSquare className="w-3.5 h-3.5" />
                    {s.discord_handle}
                  </span>
                )}
                {s.discord_id && (
                  <a
                    href={`https://discord.com/users/${s.discord_id}`}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="inline-flex items-center gap-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-300 px-2 py-0.5 rounded text-xs font-medium transition"
                  >
                    <MessageSquare className="w-3 h-3" />
                    Message on Discord
                  </a>
                )}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
