'use client';

import React, { useState, useMemo, useRef, useEffect } from 'react';
import {
  Search,
  CheckCircle2,
  Plus,
  User,
  MessageSquare,
  Trash2,
  Pencil,
  ExternalLink,
  Download,
} from 'lucide-react';
import {
  MaterialStat,
  MaterialListing,
  MaterialBuyOrder,
  MaterialSale,
  fmtNum,
  fmtUsd,
} from '@/types/market';
import { getElanthipediaUrl } from '@/lib/elanthipedia';

type Props = {
  stats: MaterialStat[];
  listings: MaterialListing[];
  buyOrders: MaterialBuyOrder[];
  salesHistory: MaterialSale[];
  userId?: string;
  onListMaterial: (materialId?: number) => void;
  onMarkSold: (listing: MaterialListing) => void;
  onEdit: (listing: MaterialListing) => void;
  onDelete: (listing: MaterialListing) => void;
  onMessageSeller: (listing: MaterialListing) => void;
  onEditBuyOrder: (order: MaterialBuyOrder) => void;
  onMarkPurchased: (order: MaterialBuyOrder) => void;
  onDeleteBuyOrder: (order: MaterialBuyOrder) => void;
};

const MATERIAL_CATEGORY_ORDER = [
  'Stone',
  'Wood',
  'Metal',
  'Leather',
  'Cloth',
  'Fibers',
  'Bone',
];

export function MaterialsTab({
  stats,
  listings,
  buyOrders,
  salesHistory,
  userId,
  onListMaterial,
  onMarkSold,
  onEdit,
  onDelete,
  onMessageSeller,
  onEditBuyOrder,
  onMarkPurchased,
  onDeleteBuyOrder,
}: Props) {
  const [listingSearch, setListingSearch] = useState('');
  const [search, setSearch] = useState('');
  const [sidebarSearch, setSidebarSearch] = useState('');
  const [selectedKey, setSelectedKey] = useState<string | null>(null);
  const [selectedListingId, setSelectedListingId] = useState<string | null>(null);

  const nameMap = useMemo(() => {
    const map = new Map<number, string>();
    stats.forEach((s) => map.set(s.material_id, s.name));
    return map;
  }, [stats]);

  const filtered = useMemo(() => {
    const q = search.toLowerCase().trim();

    return stats.filter((m) => {
      const label = m.variant ? `${m.name} ${m.variant}` : m.name;

      return (
        label.toLowerCase().includes(q) ||
        m.subcategory.toLowerCase().includes(q)
      );
    });
  }, [stats, search]);
  const groupedMaterials = useMemo(() => {
    const groups = MATERIAL_CATEGORY_ORDER.map((category) => {
      const materials = filtered
        .filter((m) => m.subcategory === category)
        .sort((a, b) => a.name.localeCompare(b.name));

      return {
        category,
        materials,
      };
    });

    return groups.filter((group) => group.materials.length > 0);
  }, [filtered]);
  const sidebarFiltered = useMemo(() => {
    const q = sidebarSearch.toLowerCase().trim();

    return stats.filter((m) => {
      const label = m.variant ? `${m.name} ${m.variant}` : m.name;

      return (
        label.toLowerCase().includes(q) ||
        m.subcategory.toLowerCase().includes(q)
      );
    });
  }, [stats, sidebarSearch]);

const activeFeed = useMemo(() => {
  const q = listingSearch.toLowerCase().trim();

  return listings.filter((l) => {
    if (l.status !== 'active') return false;
    if (!q) return true;

    const matName = nameMap.get(l.material_id) || '';
    const label = l.variant ? `${matName} ${l.variant}` : matName;

    const material = stats.find(
      (m) => m.material_id === l.material_id
    );
    const category = material?.subcategory || '';

    return (
      label.toLowerCase().includes(q) ||
      category.toLowerCase().includes(q) ||
      (l.seller_contact || '').toLowerCase().includes(q) ||
      (l.notes || '').toLowerCase().includes(q)
    );
  });
}, [listings, listingSearch, nameMap, stats]);
const newListingsFeed = useMemo(() => {
  const cutoff = Date.now() - 168 * 60 * 60 * 1000;

  return listings
    .filter((l) => l.status === 'active' && new Date(l.created_at).getTime() >= cutoff)
    .sort(
      (a, b) =>
        new Date(b.created_at).getTime() - new Date(a.created_at).getTime()
    )
    .slice(0, 30);
}, [listings]);

  const groupedActiveFeed = useMemo(() => {
    return MATERIAL_CATEGORY_ORDER.map((category) => {
      const categoryListings = activeFeed
        .filter((listing) => {
          const material = stats.find(
            (m) => m.material_id === listing.material_id
          );

          return material?.subcategory === category;
        })
        .sort((a, b) => {
          const nameA = nameMap.get(a.material_id) || '';
          const nameB = nameMap.get(b.material_id) || '';

          return nameA.localeCompare(nameB);
        });

      return {
        category,
        listings: categoryListings,
      };
    }).filter((group) => group.listings.length > 0);
  }, [activeFeed, stats, nameMap]);

  const activeBuyOrders = useMemo(() => {
    const q = listingSearch.toLowerCase().trim();

    return buyOrders.filter((order) => {
      if (order.status !== 'active') return false;
      if (!q) return true;

      const matName = nameMap.get(order.material_id) || '';
      const label = order.variant
        ? `${matName} ${order.variant}`
        : matName;

      const material = stats.find(
        (m) => m.material_id === order.material_id
      );
      const category = material?.subcategory || '';

      return (
        label.toLowerCase().includes(q) ||
        category.toLowerCase().includes(q) ||
        (order.buyer_contact || '').toLowerCase().includes(q) ||
        (order.discord_handle || '').toLowerCase().includes(q) ||
        (order.notes || '').toLowerCase().includes(q)
      );
    });
  }, [buyOrders, listingSearch, nameMap, stats]);

  const groupedActiveBuyOrders = useMemo(() => {
    return MATERIAL_CATEGORY_ORDER.map((category) => {
      const categoryOrders = activeBuyOrders
        .filter((order) => {
          const material = stats.find(
            (m) => m.material_id === order.material_id
          );

          return material?.subcategory === category;
        })
        .sort((a, b) => {
          const nameA = nameMap.get(a.material_id) || '';
          const nameB = nameMap.get(b.material_id) || '';

          return nameA.localeCompare(nameB);
        });

      return {
        category,
        orders: categoryOrders,
      };
    }).filter((group) => group.orders.length > 0);
  }, [activeBuyOrders, stats, nameMap]);

  const handleExportActiveListings = () => {
    const activeListings = listings.filter(
      (listing) => listing.status === 'active'
    );

    if (activeListings.length === 0) {
      window.alert('There are no active listings to export.');
      return;
    }
    const escapeCsvValue = (value: unknown) => {
      const text = value == null ? '' : String(value);
      return `"${text.replace(/"/g, '""')}"`;
    };

    const headers = [
      'Material',
      'Category',
      'Variant',
      'Quantity',
      'Quality',
      'Kronars Per Volume',
      'Kronars Total',
      'USD Per Volume',
      'USD Total',
      'Seller',
      'Discord',
      'Notes',
      'Date Listed',
    ];

    const rows = activeListings.map((listing) => {
      const material = stats.find(
        (stat) => stat.material_id === listing.material_id
      );

      return [
        nameMap.get(listing.material_id) || 'Unknown Material',
        material?.subcategory || '',
        listing.variant || '',
        listing.quantity,
        listing.quality ?? '',
        listing.listed_kronars,
        listing.listed_kronars != null
          ? listing.listed_kronars * listing.quantity
          : null,
        listing.listed_usd,
        listing.listed_usd != null
          ? listing.listed_usd * listing.quantity
          : null,
        listing.seller_contact,
        listing.discord_handle,
        listing.notes,
        listing.created_at,
      ];
    });


    const csvContent = [
      headers,
      ...rows,
    ]
      .map((row) => row.map(escapeCsvValue).join(','))
      .join('\r\n');

    const blob = new Blob(
      ['\uFEFF' + csvContent],
      { type: 'text/csv;charset=utf-8;' }
    );

    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');

    const now = new Date();
    const dateStamp = [
      now.getFullYear(),
      String(now.getMonth() + 1).padStart(2, '0'),
      String(now.getDate()).padStart(2, '0'),
    ].join('-');

    link.href = url;
    link.download = `dragonrealms-active-listings-${dateStamp}.csv`;

    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);

    URL.revokeObjectURL(url);
  };

  const selected = useMemo(
    () =>
      stats.find(
        (s) => `${s.material_id}:${s.variant || ''}` === selectedKey
      ) || null,
    [stats, selectedKey]
  );

  const selectedListings = useMemo(() => {
    if (!selected) return [];

    return listings.filter(
      (l) => l.material_id === selected.material_id
    );
  }, [listings, selected]);

  const selectedBuyOrders = useMemo(() => {
    if (!selected) return [];

    return buyOrders.filter(
      (order) =>
        order.material_id === selected.material_id &&
        (order.status === 'active' || order.status === 'fulfilled')
    );
  }, [buyOrders, selected]);

  const selectedPanelRef = useRef<HTMLDivElement | null>(null);

  useEffect(() => {
    if (selectedKey && selectedPanelRef.current) {
      const panelTop =
        selectedPanelRef.current.getBoundingClientRect().top +
        window.scrollY;

      window.scrollTo({
        top: panelTop - window.innerHeight * 0.30,
        behavior: 'smooth',
      });
    }
  }, [selectedKey]);

  useEffect(() => {
    if (!selectedListingId) return;

    const target = document.getElementById(
      `listing-${selectedListingId}`
    );

    target?.scrollIntoView({
      behavior: 'smooth',
      block: 'center',
    });
  }, [selectedListingId]);

return (
    <div className="flex flex-col lg:flex-row gap-6 items-start w-full">

      {/* Left Sidebar — Material Navigator */}
      <aside className="w-full lg:w-64 shrink-0 lg:sticky lg:top-36 lg:h-[calc(100vh-9rem)] bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
        <h2 className="text-sm font-bold uppercase tracking-wider text-amber-400 mb-3">
          Materials Search
        </h2>

        <div className="relative mb-3">
          <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />

          <input
            type="text"
            placeholder="Search materials..."
            value={sidebarSearch}
            onChange={(e) => setSidebarSearch(e.target.value)}
            className="w-full bg-slate-950 border border-slate-700 rounded-lg pl-9 pr-3 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
          />
        </div>

        {/* Material Search Results */}
        <div className="flex-1 min-h-0 overflow-y-auto space-y-1 pr-1">
          {sidebarFiltered.length === 0 ? (
            <p className="text-xs text-slate-400 py-2">
              No matching materials.
            </p>
          ) : (
            sidebarFiltered.map((m) => {
              const rowKey = `${m.material_id}:${m.variant || ''}`;

              return (
                <button
                  key={rowKey}
                  type="button"
                  onClick={() => setSelectedKey(rowKey)}
                  className={`w-full text-left px-3 py-2 rounded-lg text-sm transition-colors ${
                    selectedKey === rowKey
                      ? 'bg-amber-500/15 border border-amber-500/40 text-amber-300'
                      : 'border border-transparent text-slate-300 hover:bg-slate-800 hover:text-white'
                  }`}
                >
                  <span className="block font-medium">
                    {m.name}
                    {m.variant ? ` (${m.variant})` : ''}
                  </span>
                  <span className="block text-xs text-slate-500">
                    {m.subcategory}
                  </span>
                </button>
              );
            })
          )}
        </div>
      </aside>


          <div className="flex-1 min-w-0 space-y-6">
          {/* Top Search Bar — Filters Active Player Listings */}
          <div className="relative">
            <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />

            <input
              type="text"
              placeholder="Search active player listings (material, sub-type, seller, or notes)..."
              value={listingSearch}
              onChange={(e) => setListingSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
            />
          </div>



          {/* Live Player Buy and Sell Orders */}
          <section className="bg-slate-900 border border-slate-800 rounded-xl p-4 space-y-4">
            {/* Section Header */}
            <div className="flex flex-wrap items-center justify-between gap-3">
              <h2 className="text-sm font-bold uppercase tracking-wider text-slate-200">
                Player Marketplace
              </h2>

              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  onClick={handleExportActiveListings}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  <Download className="w-3.5 h-3.5" />
                  Download Sell Orders CSV
                </button>

                {userId && (
                  <button
                    type="button"
                    onClick={() => onListMaterial(selected?.material_id)}
                    className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" />
                    Post Material for Sale
                  </button>
                )}
              </div>
            </div>

            {/* Buy Orders and Sell Orders Panels */}
            <div className="grid grid-cols-1 xl:grid-cols-2 gap-3">
              {/* BUY ORDERS */}
              <div className="bg-slate-950/70 border border-emerald-500/30 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between border-b border-emerald-500/20 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-emerald-400">
                    Buy Orders
                  </h3>
                  <span className="text-xs text-slate-400">
                    {activeBuyOrders.length} active
                  </span>
                </div>

                {activeBuyOrders.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    {listingSearch
                      ? 'No buy orders match your search.'
                      : 'No active buy orders yet.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {groupedActiveBuyOrders.map((group) => (
                      <div key={group.category} className="space-y-2">
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-emerald-400/80 border-b border-slate-800 pb-1">
                          {group.category}
                        </h4>

                        <div className="space-y-2">
                          {group.orders.map((order) => (
                            <div
                              key={order.id}
                              className="bg-slate-900 border border-slate-800 rounded-md p-2.5 flex flex-col gap-2 text-xs"
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1">
                                    <span className="text-sm font-bold text-slate-100">
                                      {nameMap.get(order.material_id) || 'Material'}
                                      {order.variant ? ` (${order.variant})` : ''}
                                    </span>

                                    <a
                                      href={getElanthipediaUrl(
                                        nameMap.get(order.material_id) || 'Material'
                                      )}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title="View material on Elanthipedia"
                                      className="inline-flex items-center text-slate-500 hover:text-emerald-400"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </div>

                                  <div className="text-[11px] text-slate-400 mt-0.5">
                                    Wants: <strong className="text-slate-200">{fmtNum(order.quantity)}</strong>
                                    {order.min_quality != null && (
                                      <> · Minimum Q<strong className="text-slate-200">{order.min_quality}</strong></>
                                    )}
                                  </div>
                                </div>

                                <div className="shrink-0 text-right font-mono text-[11px]">
                                  {order.max_kronars != null && (
                                    <div className="text-emerald-400">
                                      Up to {fmtNum(order.max_kronars)} PK/vol
                                    </div>
                                  )}

                                  {order.max_usd != null && (
                                    <div className="text-emerald-400">
                                      Up to {fmtUsd(order.max_usd)}/vol
                                    </div>
                                  )}

                                  {userId === order.buyer_id && (
                                    <div className="mt-1">
                                      <span className="text-[9px] uppercase tracking-wide font-bold text-emerald-400 bg-emerald-500/10 border border-emerald-500/30 px-1.5 py-0.5 rounded">
                                        Your Order
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {order.notes && (
                                <p className="text-[11px] text-slate-400 italic">
                                  {order.notes}
                                </p>
                              )}

                              <div className="pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
                                  <span className="inline-flex items-center gap-1">
                                    <User className="w-3 h-3 text-emerald-400" />
                                    <strong>{order.buyer_contact}</strong>
                                  </span>

                                  {order.discord_handle && (
                                    <span className="inline-flex items-center gap-1 text-indigo-400">
                                      <MessageSquare className="w-3 h-3" />
                                      {order.discord_handle}
                                    </span>
                                  )}

                                  {order.buyer_discord_id && (
                                    <a
                                      href={`https://discord.com/users/${order.buyer_discord_id}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200"
                                    >
                                      <MessageSquare className="w-3 h-3" />
                                      Message on Discord
                                    </a>
                                  )}
                                </div>

                                {userId === order.buyer_id && (
                                  <div className="flex flex-wrap items-center gap-1.5">
                                    <button
                                      type="button"
                                      onClick={() => onEditBuyOrder(order)}
                                      className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                    >
                                      <Pencil className="w-3 h-3" />
                                      Edit
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => onMarkPurchased(order)}
                                      className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                    >
                                      <CheckCircle2 className="w-3 h-3" />
                                      Mark Purchased
                                    </button>

                                    <button
                                      type="button"
                                      onClick={() => onDeleteBuyOrder(order)}
                                      title="Delete buy order"
                                      className="inline-flex items-center gap-1 bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                    >
                                      <Trash2 className="w-3 h-3" />
                                      Delete
                                    </button>
                                  </div>
                                )}
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* SELL ORDERS */}
              <div className="bg-slate-950/70 border border-amber-500/30 rounded-lg p-3 space-y-3">
                <div className="flex items-center justify-between border-b border-amber-500/20 pb-2">
                  <h3 className="text-xs font-bold uppercase tracking-wider text-amber-400">
                    Sell Orders
                  </h3>
                  <span className="text-xs text-slate-400">
                    {activeFeed.length} active
                  </span>
                </div>

                {activeFeed.length === 0 ? (
                  <p className="text-xs text-slate-500 py-2">
                    {listingSearch
                      ? 'No sell orders match your search.'
                      : 'No active sell orders yet.'}
                  </p>
                ) : (
                  <div className="space-y-3">
                    {groupedActiveFeed.map((group) => (
                      <div key={group.category} className="space-y-2">
                        <h4 className="text-[10px] font-bold uppercase tracking-wider text-amber-400/80 border-b border-slate-800 pb-1">
                          {group.category}
                        </h4>

                        <div className="space-y-2">
                          {group.listings.map((l) => (
                            <div
                              key={l.id}
                              id={`listing-${l.id}`}
                              className={`bg-slate-900 rounded-md p-2.5 flex flex-col gap-2 text-xs transition-all ${
                                selectedListingId === l.id
                                  ? 'border-amber-400 ring-2 ring-amber-400/30 shadow-lg shadow-amber-500/10'
                                  : 'border border-slate-800'
                              }`}
                            >
                              <div className="flex items-start justify-between gap-2">
                                <div className="min-w-0">
                                  <div className="flex flex-wrap items-center gap-1">
                                    <span className="text-sm font-bold text-slate-100">
                                      {nameMap.get(l.material_id) || 'Material'}
                                      {l.variant ? ` (${l.variant})` : ''}
                                    </span>

                                    <a
                                      href={getElanthipediaUrl(
                                        nameMap.get(l.material_id) || 'Material'
                                      )}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      title="View material on Elanthipedia"
                                      className="inline-flex items-center text-slate-500 hover:text-emerald-400"
                                    >
                                      <ExternalLink className="w-3 h-3" />
                                    </a>
                                  </div>

                                  <div className="text-[11px] text-slate-400 mt-0.5">
                                    {fmtNum(l.quantity)} vol
                                    {l.quality != null && (
                                      <> · Q<strong className="text-slate-200">{l.quality}</strong></>
                                    )}
                                  </div>
                                </div>

                                <div className="shrink-0 text-right font-mono text-[11px]">
                                  {l.listed_kronars != null && (
                                    <div className="text-amber-400">
                                      {fmtNum(l.listed_kronars)} PK/vol
                                      <span className="text-slate-500">
                                        {' '}({fmtNum(l.listed_kronars * l.quantity)} total)
                                      </span>
                                    </div>
                                  )}

                                  {l.listed_usd != null && (
                                    <div className="text-amber-400">
                                      {fmtUsd(l.listed_usd)}/vol
                                      <span className="text-slate-500">
                                        {' '}({fmtUsd(l.listed_usd * l.quantity)} total)
                                      </span>
                                    </div>
                                  )}
                                </div>
                              </div>

                              {l.notes && (
                                <p className="text-[11px] text-slate-400 italic">
                                  {l.notes}
                                </p>
                              )}

                              <div className="pt-1.5 border-t border-slate-800/80 flex flex-wrap items-center justify-between gap-2">
                                <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-[11px] text-slate-300">
                                  <span className="inline-flex items-center gap-1">
                                    <User className="w-3 h-3 text-amber-400" />
                                    <strong>{l.seller_contact}</strong>
                                  </span>

                                  {l.discord_handle && (
                                    <span className="inline-flex items-center gap-1 text-indigo-400">
                                      <MessageSquare className="w-3 h-3" />
                                      {l.discord_handle}
                                    </span>
                                  )}

                                  {l.seller_discord_id && (
                                    <a
                                      href={`https://discord.com/users/${l.seller_discord_id}`}
                                      target="_blank"
                                      rel="noopener noreferrer"
                                      className="inline-flex items-center gap-1 text-indigo-300 hover:text-indigo-200"
                                    >
                                      <MessageSquare className="w-3 h-3" />
                                      Message on Discord
                                    </a>
                                  )}
                                </div>

                                <div className="flex flex-wrap items-center gap-1.5">
                                  {userId === l.seller_id ? (
                                    <>
                                      <button
                                        type="button"
                                        onClick={() => onEdit(l)}
                                        className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                      >
                                        <Pencil className="w-3 h-3" />
                                        Edit
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => onMarkSold(l)}
                                        className="inline-flex items-center gap-1 bg-amber-600 hover:bg-amber-500 text-white px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                      >
                                        <CheckCircle2 className="w-3 h-3" />
                                        Mark Sold
                                      </button>

                                      <button
                                        type="button"
                                        onClick={() => onDelete(l)}
                                        title="Delete listing"
                                        className="inline-flex items-center gap-1 bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 px-2 py-1 rounded text-[10px] font-medium cursor-pointer"
                                      >
                                        <Trash2 className="w-3 h-3" />
                                        Delete
                                      </button>
                                    </>
                                  ) : null}
                                </div>
                              </div>
                            </div>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </div>
          </section>


      {/* Bottom Search Bar — Filters Materials Price Index Table */}
      <div className="relative">
        <Search className="w-4 h-4 absolute left-3 top-3 text-slate-400" />

        <input
          type="text"
          placeholder="Search materials or sub-types (e.g. Heavy Titanese, Lelori Limb, Diamondique Boulder)..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
          className="w-full bg-slate-900 border border-slate-700 rounded-lg pl-9 pr-4 py-2 text-sm text-white focus:outline-none focus:border-amber-400"
        />
      </div>

      {/* Selected Material Detail Panel */}
      {selected && (
        <div
          ref={selectedPanelRef}
          className="bg-slate-900 border border-amber-500/50 rounded-xl p-5 space-y-4 scroll-mt-4"
        >
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <span className="text-xs uppercase tracking-wider text-amber-400 font-semibold">
                {selected.subcategory}
                {selected.variant ? ` · ${selected.variant}` : ''}
              </span>

              <h2 className="text-2xl font-bold flex items-center gap-1">
                <span>{selected.name}</span>

                <a
                  href={getElanthipediaUrl(selected.name)}
                  target="_blank"
                  rel="noopener noreferrer"
                  title="View material on Elanthipedia"
                  aria-label={`View ${selected.name} on Elanthipedia`}
                  className="inline-flex items-center justify-center text-slate-500 hover:text-amber-400 transition-colors"
                >
                  <ExternalLink className="w-4 h-4" />
                </a>

                {selected.variant ? ` (${selected.variant})` : ''}
              </h2>

              <div className="flex flex-wrap gap-x-6 gap-y-1 mt-1 text-sm text-slate-300">
                <span>
                  Avg Listed / Vol:{' '}
                  <strong>{fmtNum(selected.avg_listed_kronars)}</strong> PK /{' '}
                  <strong>{fmtUsd(selected.avg_listed_usd)}</strong>
                </span>

                <span>
                  Avg Sold / Vol:{' '}
                  <strong className="text-emerald-400">
                    {fmtNum(selected.avg_sold_kronars)}
                  </strong>{' '}
                  PK /{' '}
                  <strong className="text-emerald-400">
                    {fmtUsd(selected.avg_sold_usd)}
                  </strong>
                </span>
              </div>
            </div>

            <div className="flex gap-2">
              {userId && (
                <button
                  type="button"
                  onClick={() => onListMaterial(selected.material_id)}
                  className="bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3 py-1.5 rounded-lg text-xs cursor-pointer"
                >
                  + List {selected.name}
                </button>
              )}

              <button
                type="button"
                onClick={() => setSelectedKey(null)}
                className="bg-slate-800 hover:bg-slate-700 px-3 py-1.5 rounded-lg text-xs cursor-pointer"
              >
                Close
              </button>
            </div>
          </div>


          {/* Material Listing History */}
          <div className="space-y-2">
            {selectedListings.length === 0 ? (
              <p className="text-sm text-slate-400">
                No history yet for {selected.name}.
              </p>
            ) : (
              selectedListings.map((l) => (
                <div
                  key={l.id}
                  className="flex flex-wrap items-center justify-between gap-3 bg-slate-950 border border-slate-800 rounded-lg px-4 py-2.5 text-sm"
                >
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        l.status === 'active'
                          ? 'bg-emerald-500/20 text-emerald-400'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {l.status.toUpperCase()}
                    </span>

                    {l.variant && (
                      <span className="text-amber-400 text-xs font-medium">
                        ({l.variant})
                      </span>
                    )}

                    <span>
                      Vol: <strong>{l.quantity}</strong>
                      {l.quality ? ` (Q${l.quality})` : ''}
                    </span>

                    <span>
                      Listed:{' '}
                      {l.listed_kronars != null && (
                        <strong>{fmtNum(l.listed_kronars)} PK/vol</strong>
                      )}
                      {l.listed_kronars != null &&
                        l.listed_usd != null &&
                        ' / '}
                      {l.listed_usd != null && (
                        <strong>{fmtUsd(l.listed_usd)}/vol</strong>
                      )}
                    </span>

                    {l.status === 'sold' && (
                      <span className="text-emerald-400">
                        Sold:{' '}
                        {l.sold_kronars != null && (
                          <strong>{fmtNum(l.sold_kronars)} PK/vol</strong>
                        )}
                        {l.sold_kronars != null &&
                          l.sold_usd != null &&
                          ' / '}
                        {l.sold_usd != null && (
                          <strong>{fmtUsd(l.sold_usd)}/vol</strong>
                        )}
                      </span>
                    )}
                  </div>

                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <span className="text-slate-300">
                      Seller: <strong>{l.seller_contact}</strong>
                    </span>

                    {l.discord_handle && (
                      <span className="text-indigo-400">
                        ({l.discord_handle})
                      </span>
                    )}

                    {/* Discord Profile Link */}
                    {l.seller_discord_id && (
                      <a
                        href={`https://discord.com/users/${l.seller_discord_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-300 px-2 py-0.5 rounded text-xs font-medium transition"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Message on Discord
                      </a>
                    )}

                    {/* Owner Controls for Active Listings */}
                    {userId === l.seller_id && l.status === 'active' && (
                      <>
                        <button
                          type="button"
                          onClick={() => onEdit(l)}
                          className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                        >
                          <Pencil className="w-3.5 h-3.5" />
                          Edit
                        </button>

                        <button
                          type="button"
                          onClick={() => onMarkSold(l)}
                          className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-xs font-medium cursor-pointer"
                        >
                          <CheckCircle2 className="w-3.5 h-3.5" />
                          Mark Sold
                        </button>
                      </>
                    )}

                    {/* Owner Delete Control */}
                    {userId === l.seller_id && (
                      <button
                        type="button"
                        onClick={() => onDelete(l)}
                        title="Delete listing"
                        className="inline-flex items-center gap-1 bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                      >
                        <Trash2 className="w-3.5 h-3.5" />
                        Delete
                      </button>
                    )}
                  </div>
                </div>
              ))
            )}
          </div>


          {/* Material Buy Order History */}
          <div className="space-y-2">
            {selectedBuyOrders.map((order) => {
              const purchase = salesHistory.find(
                (sale) => sale.buy_order_id === order.id
              );

              const isActive = order.status === 'active';

              return (
                <div
                  key={order.id}
                  className={`flex flex-wrap items-center justify-between gap-3 bg-slate-950 border ${
                    isActive
                      ? 'border-red-500/30'
                      : 'border-emerald-500/30'
                  } rounded-lg px-4 py-2.5 text-sm`}
                >
                  {/* Top Line: Order Status and Pricing */}
                  <div className="flex flex-wrap items-center gap-3">
                    <span
                      className={`px-2 py-0.5 rounded text-xs font-medium ${
                        isActive
                          ? 'bg-red-500/20 text-red-400'
                          : 'bg-emerald-500/20 text-emerald-400'
                      }`}
                    >
                      {isActive ? 'ACTIVE' : 'PURCHASED'}
                    </span>

                    {order.variant && (
                      <span className="text-amber-400 text-xs font-medium">
                        ({order.variant})
                      </span>
                    )}

                    <span>
                      Vol: <strong>{fmtNum(order.quantity)}</strong>
                    </span>

                    {order.min_quality != null && (
                      <span>
                        Minimum Q<strong>{order.min_quality}</strong>
                      </span>
                    )}

                    {isActive ? (
                      <span>
                        Up to:{' '}
                        {order.max_kronars != null && (
                          <strong>{fmtNum(order.max_kronars)} PK/vol</strong>
                        )}
                        {order.max_kronars != null &&
                          order.max_usd != null &&
                          ' / '}
                        {order.max_usd != null && (
                          <strong>{fmtUsd(order.max_usd)}/vol</strong>
                        )}
                      </span>
                    ) : purchase ? (
                      <span className="text-emerald-400">
                        Paid:{' '}
                        {purchase.total_kronars != null && (
                          <strong>{fmtNum(purchase.total_kronars)} PK</strong>
                        )}
                        {purchase.total_kronars != null &&
                          purchase.total_usd != null &&
                          ' / '}
                        {purchase.total_usd != null && (
                          <strong>{fmtUsd(purchase.total_usd)}</strong>
                        )}
                      </span>
                    ) : (
                      <span className="text-slate-500">
                        Purchase details unavailable
                      </span>
                    )}
                  </div>

                  {/* Bottom Line: Buyer Details and Controls */}
                  <div
                    className={`flex flex-wrap items-center gap-3 text-xs ${
                    userId === order.buyer_id ? 'w-full' : ''
                    }`}
                   >
                    <span className="text-slate-300">
                      Buyer: <strong>{order.buyer_contact}</strong>
                    </span>

                    {order.discord_handle && (
                      <span className="text-indigo-400">
                        ({order.discord_handle})
                      </span>
                    )}

                    {order.buyer_discord_id && (
                      <a
                        href={`https://discord.com/users/${order.buyer_discord_id}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="inline-flex items-center gap-1 bg-indigo-600/20 hover:bg-indigo-600/40 border border-indigo-500/40 text-indigo-300 px-2 py-0.5 rounded text-xs font-medium transition"
                      >
                        <MessageSquare className="w-3 h-3" />
                        Message on Discord
                      </a>
                    )}

                    {userId === order.buyer_id && (
                      <>
                        {isActive && (
                          <>
                            <button
                              type="button"
                              onClick={() => onEditBuyOrder(order)}
                              className="inline-flex items-center gap-1 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-200 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                            >
                              <Pencil className="w-3.5 h-3.5" />
                              Edit
                            </button>

                            <button
                              type="button"
                              onClick={() => onMarkPurchased(order)}
                              className="inline-flex items-center gap-1 bg-emerald-600 hover:bg-emerald-500 text-white px-2.5 py-1 rounded text-xs font-medium cursor-pointer"
                            >
                              <CheckCircle2 className="w-3.5 h-3.5" />
                              Mark Purchased
                            </button>
                          </>
                        )}

                        <button
                          type="button"
                          onClick={() => onDeleteBuyOrder(order)}
                          title="Delete buy order"
                          className="inline-flex items-center gap-1 bg-red-600/20 hover:bg-red-600/40 border border-red-500/40 text-red-300 px-2 py-1 rounded text-xs font-medium cursor-pointer"
                        >
                          <Trash2 className="w-3.5 h-3.5" />
                          Delete
                        </button>
                      </>
                    )}
                  </div>

                  {/* Purchase Details for Fulfilled Orders */}
                  {purchase && (
                    <div className="w-full flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-400 border-t border-slate-800 pt-2">
                      <span>
                        Purchased from:{' '}
                        <strong className="text-slate-200">
                          {purchase.seller_handle}
                        </strong>
                      </span>

                      <span>
                        Purchased: {fmtNum(purchase.quantity_sold)} vol
                      </span>

                      {purchase.quality != null && (
                        <span>Quality: {purchase.quality}</span>
                      )}

                      {purchase.sold_kronars != null && (
                        <span>{fmtNum(purchase.sold_kronars)} PK/vol</span>
                      )}

                      {purchase.sold_usd != null && (
                        <span>{fmtUsd(purchase.sold_usd)}/vol</span>
                      )}

                      <span>
                        {new Date(purchase.sold_at).toLocaleDateString()}
                      </span>
                    </div>
                  )}
                </div>
              );
            })}

            {selectedBuyOrders.length === 0 && (
              <p className="text-xs text-slate-500">
                No buy orders for {selected.name}.
              </p>
            )}
          </div>
        </div>
      )}


      {/* Alphabetical Materials Price Index Table */}

      <div className="bg-slate-900 border border-slate-800 rounded-xl overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-950 border-b border-slate-800 text-xs uppercase text-slate-400">
              <tr>
                <th className="px-4 py-3">Material ({filtered.length})</th>
                <th className="px-4 py-3">Type / Variant</th>
                <th className="px-4 py-3 text-right">Active</th>
                <th className="px-4 py-3 text-right">Avg Listed / Vol</th>
                <th className="px-4 py-3 text-right">Sold</th>
                <th className="px-4 py-3 text-right">Avg Sold / Vol</th>
              </tr>
            </thead>

            <tbody className="divide-y divide-slate-800/60">
              {groupedMaterials.map((group) => (
                <React.Fragment key={group.category}>
                  {/* Category Heading */}
                  <tr className="bg-slate-950">
                    <td
                      colSpan={6}
                      className="px-4 py-3 text-amber-400 font-bold uppercase tracking-wider text-xs border-y border-slate-800"
                    >
                      {group.category}
                    </td>
                  </tr>

                  {/* Materials in this Category */}
                  {group.materials.map((m) => {
                    const rowKey = `${m.material_id}:${m.variant || ''}`;

                    return (
                      <tr
                        key={rowKey}
                        onClick={() => setSelectedKey(rowKey)}
                        className="hover:bg-slate-800/60 cursor-pointer transition"
                      >
                        <td className="px-4 py-3 font-medium text-slate-100">
                          <div className="flex items-center gap-1">
                            <span>{m.name}</span>

                            <a
                              href={getElanthipediaUrl(m.name)}
                              target="_blank"
                              rel="noopener noreferrer"
                              title="View material on Elanthipedia"
                              aria-label={`View ${m.name} on Elanthipedia`}
                              className="inline-flex items-center justify-center text-slate-500 hover:text-amber-400 transition-colors"
                              onClick={(e) => e.stopPropagation()}
                            >
                              <ExternalLink className="w-3.5 h-3.5" />
                            </a>

                            {m.variant ? (
                              <span className="ml-1.5 text-amber-400 text-xs">
                                ({m.variant})
                              </span>
                            ) : null}
                          </div>
                        </td>

                        <td className="px-4 py-3 text-xs text-slate-300">
                          {m.subcategory}
                        </td>

                        <td className="px-4 py-3 text-right">
                          {m.active_count}
                        </td>

                        <td className="px-4 py-3 text-right font-mono text-xs">
                          {fmtNum(m.avg_listed_kronars)} PK /{' '}
                          {fmtUsd(m.avg_listed_usd)}
                        </td>

                        <td className="px-4 py-3 text-right">
                          {m.sold_count}
                        </td>

                        <td className="px-4 py-3 text-right font-mono text-xs text-emerald-400">
                          {fmtNum(m.avg_sold_kronars)} PK /{' '}
                          {fmtUsd(m.avg_sold_usd)}
                        </td>
                      </tr>
                    );
                  })}
                </React.Fragment>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>

    {/* Right Sidebar — New Listing Feed */}
    <aside className="w-full lg:w-72 shrink-0 lg:sticky lg:top-36 lg:h-[calc(100vh-9rem)] bg-slate-900 border border-slate-800 rounded-xl p-4 flex flex-col">
      <h2 className="text-sm font-extrabold uppercase tracking-wider text-amber-400 mb-3">
        New Listings!!!
      </h2>

      <div className="flex-1 min-h-0 overflow-y-auto space-y-2 pr-1">
        {newListingsFeed.length === 0 ? (
          <p className="text-sm text-slate-400">
            No new listings in the last 7 days.
          </p>
        ) : (
          newListingsFeed.map((l) => {
            const materialName = nameMap.get(l.material_id) || 'Material';
            const createdTime = new Date(l.created_at).getTime();
            const ageMinutes = Math.max(
              0,
              Math.floor((Date.now() - createdTime) / 60000)
            );

            const ageText = Number.isNaN(createdTime)
              ? 'Date unavailable'
              : ageMinutes < 60
                ? `${ageMinutes}m ago`
                : ageMinutes < 1440
                  ? `${Math.floor(ageMinutes / 60)}h ago`
                  : `${Math.floor(ageMinutes / 1440)}d ago`;

            return (
            <div
              key={l.id}
              onClick={() => {
                setListingSearch('');
                setSelectedListingId(l.id);
              }}
              className="bg-slate-950 border border-amber-500/20 rounded-lg p-3 space-y-2 cursor-pointer hover:border-amber-400/60 hover:bg-slate-900 transition-colors"
            >
              {/* Material Name + NEW Badge */}
              <div className="flex items-start justify-between gap-2">
                <div className="min-w-0">
                  <div className="font-bold text-slate-100 text-sm leading-snug">
                    {materialName}
                    {l.variant ? ` (${l.variant})` : ''}
                  </div>
                </div>

                  <span className="shrink-0 bg-amber-500/15 border border-amber-500/30 text-amber-400 rounded px-1.5 py-0.5 text-[10px] font-bold">
                    NEW
                  </span>
                </div>

                {/* Quantity + Quality */}
                <div className="text-xs text-slate-400">
                  Vol: <strong className="text-slate-200">{l.quantity}</strong>
                  {l.quality ? ` · Q${l.quality}` : ''}
                </div>

                {/* Price */}
                <div className="font-mono text-xs space-y-0.5">
                  {l.listed_kronars != null && (
                    <div className="text-amber-400">
                      {fmtNum(l.listed_kronars)} PK/vol
                    </div>
                  )}

                  {l.listed_usd != null && (
                    <div className="text-amber-400">
                      {fmtUsd(l.listed_usd)}/vol
                    </div>
                  )}

                  {l.listed_kronars == null && l.listed_usd == null && (
                    <div className="text-slate-500">Price unavailable</div>
                  )}
                </div>

                {/* Seller + Age */}
                <div className="flex items-center justify-between gap-2 pt-1 border-t border-slate-800 text-xs">
                  <span className="text-slate-300 truncate">
                    {l.seller_contact}
                  </span>

                  <span className="text-slate-500 shrink-0">
                    {ageText}
                  </span>
                </div>
              </div>
            );
          })
        )}
      </div>
    </aside>
  </div>
);
}