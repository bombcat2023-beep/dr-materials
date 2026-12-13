'use client';

import React, { useEffect, useState, useMemo } from 'react';
import { createClient } from '@/lib/supabase';
import { Plus, LogIn, LogOut, Package, Users, Mail, TrendingUp, Coins, LayoutList, Search, Wrench, Heart } from 'lucide-react';
import { MaterialStat, MaterialListing, MaterialBuyOrder, MaterialSale, CharacterListing, PlatListing, LookingForListing, ServiceListing } from '@/types/market';
import { MaterialsTab } from '@/components/MaterialsTab';
import { PriceIndexTab } from '@/components/PriceIndexTab';
import { SalesHistoryTab } from '@/components/SalesHistoryTab';
import { CharactersTab } from '@/components/CharactersTab';
import { PlatsTab } from '@/components/PlatsTab';
import { MyListingsTab } from '@/components/MyListingsTab';
import { MessagesTab } from '@/components/MessagesTab';
import { ListMaterialModal, ListBuyOrderModal, MarkSoldModal, MarkPurchasedModal, EmailAuthModal } from '@/components/MarketModals';
import { ListCharacterModal, MarkCharacterSoldModal } from '@/components/CharacterModals';
import { ListPlatModal, MarkPlatSoldModal } from '@/components/PlatModals';
import { LookingForTab } from '@/components/LookingForTab';
import { ListLookingForModal } from '@/components/LookingForModals';
import { ServicesTab } from '@/components/ServicesTab';
import { ListServiceModal } from '@/components/ServiceModals';

export default function DRMarketPage() {
  const supabase = useMemo(() => createClient(), []);
  const [user, setUser] = useState<any>(null);
  const [hasNewMessageNotification, setHasNewMessageNotification] = useState(false);
  const [activeTab, setActiveTab] = useState<'materials' | 'sales' | 'prices' | 'characters' | 'plats' | 'lookingfor' | 'services' | 'mine' | 'messages'>('materials');
  const [openConversationId, setOpenConversationId] = useState<string | null>(null);
  const handleMessageSeller = async (listing: MaterialListing) => {
    if (!user) return;
    if (!listing.seller_id || listing.seller_id === user.id) return;

    const listingId = String(listing.id);

    // Check for an existing conversation
    const { data: existing, error: lookupError } = await supabase
      .from('conversations')
      .select('id')
      .eq('buyer_id', user.id)
      .eq('seller_id', listing.seller_id)
      .eq('listing_type', 'material')
      .eq('listing_id', listingId)
      .maybeSingle();

    if (lookupError) {
      console.error('Conversation lookup failed:', lookupError);
      alert('Could not check for an existing conversation.');
      return;
    }

    let conversationId = existing?.id;

    // Create a conversation if one doesn't exist
    if (!conversationId) {
      const { data: created, error: createError } = await supabase
        .from('conversations')
        .insert({
          buyer_id: user.id,
          seller_id: listing.seller_id,
          listing_id: listingId,
          listing_type: 'material',
        })
        .select('id')
        .single();

      if (createError) {
        console.error('Conversation creation failed:', createError);

        // If another request created it at the same time, retrieve that row
        const { data: retry } = await supabase
          .from('conversations')
          .select('id')
          .eq('buyer_id', user.id)
          .eq('seller_id', listing.seller_id)
          .eq('listing_type', 'material')
          .eq('listing_id', listingId)
          .maybeSingle();

        if (!retry?.id) {
          alert('Could not start this conversation.');
          return;
        }

        conversationId = retry.id;
      } else {
        conversationId = created.id;
      }
    }

    setOpenConversationId(conversationId);
    setActiveTab('messages');
  };

  const handleDeleteMaterial = async (
    item: MaterialListing | MaterialBuyOrder
  ) => {
    const isBuyOrder = 'buyer_id' in item;

    const confirmMessage = isBuyOrder
      ? 'Delete this buy order?'
      : 'Delete this material listing?';

    if (!window.confirm(confirmMessage)) return;

    const table = isBuyOrder
      ? 'material_buy_orders'
      : 'material_listings';

    const { error } = await supabase
      .from(table)
      .delete()
      .eq('id', item.id);

    if (error) {
      alert(error.message);
      return;
    }

    await loadAll();
  };

  const [stats, setStats] = useState<MaterialStat[]>([]);
  const [listings, setListings] = useState<MaterialListing[]>([]);
  const [buyOrders, setBuyOrders] = useState<MaterialBuyOrder[]>([]);
  const [salesHistory, setSalesHistory] = useState<MaterialSale[]>([]);
  const [characters, setCharacters] = useState<CharacterListing[]>([]);
  const [plats, setPlats] = useState<PlatListing[]>([]);
  const [lookingFor, setLookingFor] = useState<LookingForListing[]>([]);
  const [services, setServices] = useState<ServiceListing[]>([]);
  const [showListLF, setShowListLF] = useState(false);
  const [editLFTarget, setEditLFTarget] = useState<LookingForListing | null>(null);
  const [showListService, setShowListService] = useState(false);
  const [editServiceTarget, setEditServiceTarget] = useState<ServiceListing | null>(null);
  const [showListMat, setShowListMat] = useState(false);
  const [showListBuyOrder, setShowListBuyOrder] = useState(false);
  const [showListChar, setShowListChar] = useState(false);

  const [editBuyOrderTarget, setEditBuyOrderTarget] = useState<MaterialBuyOrder | null>(null);
  const [showListPlat, setShowListPlat] = useState(false);
  const [showEmailAuth, setShowEmailAuth] = useState(false);

  const [editMatTarget, setEditMatTarget] = useState<MaterialListing | null>(null);
  const [editCharTarget, setEditCharTarget] = useState<CharacterListing | null>(null);
  const [editPlatTarget, setEditPlatTarget] = useState<PlatListing | null>(null);

  const [quickMatId, setQuickMatId] = useState<number | ''>('');
  const [soldTarget, setSoldTarget] = useState<MaterialListing | null>(null);
  const [purchasedTarget, setPurchasedTarget] = useState<MaterialBuyOrder | null>(null);
  const [soldCharTarget, setSoldCharTarget] = useState<CharacterListing | null>(null);
  const [soldPlatTarget, setSoldPlatTarget] = useState<PlatListing | null>(null);
  const [mounted, setMounted] = useState(false);

  const loadAll = async () => {
  const [
  { data: s },
  { data: l },
  { data: b },
  { data: h },
  { data: c },
  { data: p },
  { data: lf },
  { data: sv },
  ] = await Promise.all([
  supabase.from('material_price_stats').select('*').order('name'),
  supabase.from('material_listings').select('*').order('created_at', { ascending: false }),
  supabase.from('material_buy_orders').select('*').order('created_at', { ascending: false }),
  supabase.from('material_sales').select('*').order('sold_at', { ascending: false }),
  supabase.from('character_listings').select('*').order('created_at', { ascending: false }),
  supabase.from('plat_listings').select('*').order('created_at', { ascending: false }),
  supabase.from('looking_for_listings').select('*').order('created_at', { ascending: false }),
  supabase.from('service_listings').select('*').order('created_at', { ascending: false }),
]);

    if (s) setStats(s);
    if (l) setListings(l);
	if (b) setBuyOrders(b);
    if (h) setSalesHistory(h);
    if (c) setCharacters(c);
    if (p) setPlats(p);
    if (lf) setLookingFor(lf);
    if (sv) setServices(sv);
  };

  // Initialize page and listen for authentication changes
  useEffect(() => {
    setMounted(true);
    supabase.auth.getUser().then(({ data }) => setUser(data.user ?? null));

    const { data: listener } = supabase.auth.onAuthStateChange((_e, session) => {
      setUser(session?.user ?? null);
    });

    loadAll();

    return () => listener.subscription.unsubscribe();
  }, []);

  // Check unread messages and listen for new incoming messages
  useEffect(() => {
    if (!user?.id) {
      setHasNewMessageNotification(false);
      return;
    }

    let cancelled = false;

    const checkUnreadMessages = async () => {
      const { data: conversations, error } = await supabase
        .from('conversations')
        .select(
          'id, buyer_id, seller_id, buyer_last_read_at, seller_last_read_at'
        )
        .or(
          `and(buyer_id.eq.${user.id},buyer_deleted_at.is.null),and(seller_id.eq.${user.id},seller_deleted_at.is.null)`
        );

      if (cancelled) return;

      if (error) {
        console.error('Error checking unread notifications:', error);
        return;
      }

      if (!conversations || conversations.length === 0) {
        setHasNewMessageNotification(false);
        return;
      }

      const ids = conversations.map((conversation) => conversation.id);

      const { data: messages, error: messageError } = await supabase
        .from('messages')
        .select('conversation_id, sender_id, created_at')
        .in('conversation_id', ids);

      if (cancelled) return;

      if (messageError) {
        console.error('Error checking unread messages:', messageError);
        return;
      }

      const unread = (messages || []).some((message) => {
        if (message.sender_id === user.id) return false;

        const conversation = conversations.find(
          (item) => item.id === message.conversation_id
        );

        if (!conversation) return false;

        const lastReadAt =
          conversation.buyer_id === user.id
            ? conversation.buyer_last_read_at
            : conversation.seller_last_read_at;

        return (
          !lastReadAt ||
          new Date(message.created_at) > new Date(lastReadAt)
        );
      });

      setHasNewMessageNotification(activeTab !== 'messages' && unread);
    };

    // Clear the main-tab notification while viewing Messages
    if (activeTab === 'messages') {
      setHasNewMessageNotification(false);
    } else {
      checkUnreadMessages();
    }

    const channel = supabase
      .channel(`main-message-notification-${user.id}`)
      .on(
        'postgres_changes',
        {
          event: 'INSERT',
          schema: 'public',
          table: 'messages',
        },
        (payload) => {
          const newMessage = payload.new as {
            sender_id: string;
            conversation_id: string;
          };

          // Ignore messages sent by the current user
          if (newMessage.sender_id === user.id) return;

          // Show notification when browsing other tabs
          if (activeTab !== 'messages') {
            setHasNewMessageNotification(true);
          }
        }
      )
      .subscribe();

    return () => {
      cancelled = true;
      supabase.removeChannel(channel);
    };
  }, [supabase, user?.id, activeTab]);

  const signInWithDiscord = async () => {
    await supabase.auth.signInWithOAuth({
      provider: 'discord',
      options: { redirectTo: window.location.origin + '/auth/callback' },
    });
  };

  const defaultContact = user?.user_metadata?.full_name || '';
  if (!mounted) return null;

  const discordIdentity = user?.identities?.find((i: any) => i.provider === 'discord');
  const sellerDiscordId = discordIdentity?.id || user?.user_metadata?.provider_id || null;

  const handleCreateBuyOrder = async (payload: {
    material_id: number;
    variant: string | null;
    quantity: number;
    min_quality: number | null;
    max_kronars: number | null;
    max_usd: number | null;
    buyer_contact: string;
    discord_handle: string | null;
    notes: string | null;
  }) => {
    if (!user) return;

    const orderData = {
      material_id: payload.material_id,
      variant: payload.variant,
      quantity: payload.quantity,
      min_quality: payload.min_quality,
      max_kronars: payload.max_kronars,
      max_usd: payload.max_usd,
      buyer_contact: payload.buyer_contact,
      discord_handle: payload.discord_handle,
      notes: payload.notes,
    };

    let error;

    if (editBuyOrderTarget) {
      const result = await supabase
        .from('material_buy_orders')
        .update(orderData)
        .eq('id', editBuyOrderTarget.id)
        .eq('buyer_id', user.id);

      error = result.error;
    } else {
      const result = await supabase
        .from('material_buy_orders')
        .insert({
          ...orderData,
          buyer_id: user.id,
          buyer_discord_id: sellerDiscordId,
        });

      error = result.error;
    }

    if (error) {
      console.error('Buy order save failed:', error);
      alert('Could not save your buy order. Please try again.');
      return;
    }

    setShowListBuyOrder(false);
    setEditBuyOrderTarget(null);
    await loadAll();
  };


  const markLookingForFulfilled = async (item: LookingForListing) => {
    if (!window.confirm('Mark this request as fulfilled?')) return;
    const { error } = await supabase
      .from('looking_for_listings')
      .update({ status: 'fulfilled', fulfilled_at: new Date().toISOString() })
      .eq('id', item.id);
    if (error) return alert(error.message);
    await loadAll();
  };

  const deleteLookingFor = async (item: LookingForListing) => {
    if (!window.confirm('Delete this Looking For post?')) return;
    const { error } = await supabase.from('looking_for_listings').delete().eq('id', item.id);
    if (error) return alert(error.message);
    await loadAll();
  };

  const toggleServiceStatus = async (s: ServiceListing) => {
    const { error } = await supabase
      .from('service_listings')
      .update({ status: s.status === 'active' ? 'inactive' : 'active' })
      .eq('id', s.id);
    if (error) return alert(error.message);
    await loadAll();
  };

  const deleteService = async (s: ServiceListing) => {
    if (!window.confirm('Delete this service listing?')) return;
    const { error } = await supabase.from('service_listings').delete().eq('id', s.id);
    if (error) return alert(error.message);
    await loadAll();
  };

  const myActiveCount = user
    ? listings.filter((l) => l.seller_id === user.id && l.status === 'active').length +
      characters.filter((c) => c.seller_id === user.id && c.status === 'active').length +
      plats.filter((p) => p.seller_id === user.id && p.status === 'active').length +
      buyOrders.filter((o) => o.buyer_id === user.id && o.status === 'active').length +
      lookingFor.filter((x) => x.user_id === user.id && x.status === 'active').length +
      services.filter((x) => x.user_id === user.id && x.status === 'active').length
    : 0;
  return (
    <div className="min-h-screen bg-slate-950 text-slate-100">
      <header className="border-b border-slate-800 bg-slate-900/90 sticky top-0 z-20">
        <div className="max-w-6xl mx-auto px-4 py-4 flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4">
            <h1 className="text-xl font-bold tracking-tight text-amber-400">
              Dragonrealms Market Hub
            </h1>
            <a
              href="https://www.paypal.com/donate/?business=ZW2EUASWVQR2A&no_recurring=0&item_name=Creation+and+maintenance+of+a+sales+and+crafting+space+for+Dragonrealms+-+via+the+free+app%3A+https%3A%2F%2Fdr-materials.vercel.app+&currency_code=USD"
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-1.5 bg-sky-600 hover:bg-sky-500 text-white font-semibold px-3.5 py-2 rounded-lg text-sm transition"
            >
              <Heart className="w-4 h-4" />
              Donate
            </a>
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            {user ? (

              <>
                <button
                  type="button"
                  onClick={() => {
                    setEditMatTarget(null);
                    setQuickMatId('');
                    setShowListMat(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-amber-500 hover:bg-amber-400 text-slate-950 font-semibold px-3.5 py-2 rounded-lg text-sm cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                  List Material
                </button>

                <button
                  type="button"
                  onClick={() => {
                    setEditBuyOrderTarget(null);
                    setQuickMatId('');
                    setShowListBuyOrder(true);
                  }}
                  className="inline-flex items-center gap-1.5 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold px-3.5 py-2 rounded-lg text-sm cursor-pointer transition"
                >
                  <Plus className="w-4 h-4" />
                  Post Buy Order
                </button>

                <button
                  type="button"
                  onClick={async () => { await supabase.auth.signOut(); setUser(null); if (activeTab === 'mine') setActiveTab('materials'); }}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 text-slate-200 px-3 py-2 rounded-lg text-sm cursor-pointer transition"
                >
                  <LogOut className="w-4 h-4" />
                  Sign Out
                </button>
              </>
            ) : (
              <>
                <button
                  type="button"
                  onClick={() => setShowEmailAuth(true)}
                  className="inline-flex items-center gap-1.5 bg-slate-800 hover:bg-slate-700 border border-slate-700 text-slate-100 font-medium px-3.5 py-2 rounded-lg text-sm cursor-pointer transition"
                >
                  <Mail className="w-4 h-4" />
                  Sign in with Email
                </button>
                <button
                  type="button"
                  onClick={signInWithDiscord}
                  className="inline-flex items-center gap-1.5 bg-indigo-600 hover:bg-indigo-500 text-white font-medium px-3.5 py-2 rounded-lg text-sm cursor-pointer transition"
                >
                  <LogIn className="w-4 h-4" />
                  Sign in with Discord
                </button>
              </>
            )}
          </div>
        </div>


        <div className="w-[96%] mx-auto px-2 flex flex-wrap justify-center gap-x-4 border-t border-slate-800/60 [&>button]:text-xs [&>button]:gap-1.5">
          <button type="button" onClick={() => setActiveTab('materials')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'materials' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <Package className="w-4 h-4" />
            Marketplace ({stats.length})
          </button>
          <button type="button" onClick={() => setActiveTab('sales')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'sales' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <LayoutList className="w-4 h-4" />
            Sales History ({salesHistory.length})
          </button>
          <button type="button" onClick={() => setActiveTab('prices')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'prices' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <TrendingUp className="w-4 h-4" />
            Price Index &amp; Charts
          </button>
          <button type="button" onClick={() => setActiveTab('characters')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'characters' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <Users className="w-4 h-4" />
            Character Sales ({characters.filter((c) => c.status === 'active').length})
          </button>
          <button type="button" onClick={() => setActiveTab('plats')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'plats' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <Coins className="w-4 h-4" />
            Plats for Sale ({plats.filter((p) => p.status === 'active').length})
          </button>
          <button type="button" onClick={() => setActiveTab('lookingfor')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'lookingfor' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <Search className="w-4 h-4" />
            Looking For ({lookingFor.filter((x) => x.status === 'active').length})
          </button>
          <button type="button" onClick={() => setActiveTab('services')} className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${activeTab === 'services' ? 'border-amber-400 text-amber-400' : 'border-transparent text-slate-400 hover:text-slate-200'}`}>
            <Wrench className="w-4 h-4" />
            Service Providers ({services.filter((x) => x.status === 'active').length})
          </button>
          {user && (
            <button
              type="button"
              onClick={() => setActiveTab('mine')}
              className={`py-3 text-sm font-medium border-b-2 inline-flex items-center gap-2 whitespace-nowrap cursor-pointer transition ${
                activeTab === 'mine'
                  ? 'border-amber-400 text-amber-400'
                  : 'border-transparent text-slate-400 hover:text-slate-200'
              }`}
            >
              <LayoutList className="w-4 h-4" />
              My Listings ({myActiveCount})
            </button>
          )}

	</div>
	</header>

      <main className="w-[90%] mx-auto px-4 py-6">
        {activeTab === 'sales' && (
          <SalesHistoryTab sales={salesHistory} />
        )}

        {activeTab === 'materials' && (
          <MaterialsTab
            stats={stats}
            listings={listings}
            buyOrders={buyOrders}
            salesHistory={salesHistory}
            userId={user?.id}
            onListMaterial={(id) => { setEditMatTarget(null); setQuickMatId(id ?? ''); setShowListMat(true); }}
            onMarkSold={(listing) => setSoldTarget(listing)}
            onEdit={(listing) => { setEditMatTarget(listing); setShowListMat(true); }}
            onEditBuyOrder={(order) => {
              setEditBuyOrderTarget(order);
              setShowListBuyOrder(true);
            }}
            onMarkPurchased={(order) => setPurchasedTarget(order)}
            onDelete={handleDeleteMaterial}
            onDeleteBuyOrder={handleDeleteMaterial}
            onMessageSeller={handleMessageSeller}
          />
        )}

        {activeTab === 'prices' && (
          <PriceIndexTab stats={stats} listings={listings} />
        )}

        {activeTab === 'characters' && (
          <CharactersTab
            characters={characters}
            userId={user?.id}
            onListCharacter={() => { setEditCharTarget(null); setShowListChar(true); }}
            onMarkSold={(char) => setSoldCharTarget(char)}
            onEdit={(char) => { setEditCharTarget(char); setShowListChar(true); }}
            onDelete={async (char) => {
              if (!window.confirm('Delete this character listing?')) return;
              const { error } = await supabase.from('character_listings').delete().eq('id', char.id);
              if (error) return alert(error.message);
              await loadAll();
            }}
          />
        )}

        {activeTab === 'plats' && (
          <PlatsTab
            plats={plats}
            userId={user?.id}
            onListPlat={() => { setEditPlatTarget(null); setShowListPlat(true); }}
            onMarkSold={(plat) => setSoldPlatTarget(plat)}
            onEdit={(plat) => { setEditPlatTarget(plat); setShowListPlat(true); }}
            onDelete={async (plat) => {
              if (!window.confirm('Delete this PK listing?')) return;
              const { error } = await supabase.from('plat_listings').delete().eq('id', plat.id);
              if (error) return alert(error.message);
              await loadAll();
            }}
          />
        )}

        {activeTab === 'lookingfor' && (
          <LookingForTab
            items={lookingFor}
            userId={user?.id}
            onPost={() => { setEditLFTarget(null); setShowListLF(true); }}
            onEdit={(item) => { setEditLFTarget(item); setShowListLF(true); }}
            onMarkFulfilled={markLookingForFulfilled}
            onDelete={deleteLookingFor}
          />
        )}

        {activeTab === 'services' && (
          <ServicesTab
            services={services}
            userId={user?.id}
            onPost={() => { setEditServiceTarget(null); setShowListService(true); }}
            onEdit={(s) => { setEditServiceTarget(s); setShowListService(true); }}
            onToggleStatus={toggleServiceStatus}
            onDelete={deleteService}
          />
        )}

        {activeTab === 'messages' && user && (
          <MessagesTab
            userId={user.id}
            openConversationId={openConversationId}
            stats={stats}
          />
        )}

        {activeTab === 'mine' && user && (
          <MyListingsTab
            userId={user.id}
            stats={stats}
            listings={listings}
            characters={characters}
            plats={plats}
            buyOrders={buyOrders}
            onPostBuyOrder={() => { setEditBuyOrderTarget(null); setQuickMatId(''); setShowListBuyOrder(true); }}
            onEditBuyOrder={(order) => { setEditBuyOrderTarget(order); setShowListBuyOrder(true); }}
            onMarkBuyOrderPurchased={(order) => setPurchasedTarget(order)}
            onDeleteBuyOrder={handleDeleteMaterial}
            lookingFor={lookingFor}
            services={services}
            onPostLookingFor={() => { setEditLFTarget(null); setShowListLF(true); }}
            onEditLookingFor={(item) => { setEditLFTarget(item); setShowListLF(true); }}
            onMarkLookingForFulfilled={markLookingForFulfilled}
            onDeleteLookingFor={deleteLookingFor}
            onPostService={() => { setEditServiceTarget(null); setShowListService(true); }}
            onEditService={(s) => { setEditServiceTarget(s); setShowListService(true); }}
            onToggleService={toggleServiceStatus}
            onDeleteService={deleteService}
            onListMaterial={() => { setEditMatTarget(null); setQuickMatId(''); setShowListMat(true); }}
            onEditMaterial={(listing) => { setEditMatTarget(listing); setShowListMat(true); }}
            onMarkMaterialSold={(listing) => setSoldTarget(listing)}
            onDeleteMaterial={async (listing) => {
              if (!window.confirm('Delete this material listing?')) return;
              const { error } = await supabase.from('material_listings').delete().eq('id', listing.id);
              if (error) return alert(error.message);
              await loadAll();
            }}
            onListCharacter={() => { setEditCharTarget(null); setShowListChar(true); }}
            onEditCharacter={(char) => { setEditCharTarget(char); setShowListChar(true); }}
            onMarkCharacterSold={(char) => setSoldCharTarget(char)}
            onDeleteCharacter={async (char) => {
              if (!window.confirm('Delete this character listing?')) return;
              const { error } = await supabase.from('character_listings').delete().eq('id', char.id);
              if (error) return alert(error.message);
              await loadAll();
            }}
            onListPlat={() => { setEditPlatTarget(null); setShowListPlat(true); }}
            onEditPlat={(plat) => { setEditPlatTarget(plat); setShowListPlat(true); }}
            onMarkPlatSold={(plat) => setSoldPlatTarget(plat)}
            onDeletePlat={async (plat) => {
              if (!window.confirm('Delete this PK listing?')) return;
              const { error } = await supabase.from('plat_listings').delete().eq('id', plat.id);
              if (error) return alert(error.message);
              await loadAll();
            }}
          />
        )}
      </main>

      <EmailAuthModal
        open={showEmailAuth}
        supabase={supabase}
        onClose={() => setShowEmailAuth(false)}
        onSuccess={loadAll}
      />

      <ListMaterialModal
        open={showListMat}
        isDiscordUser={!!sellerDiscordId}
        stats={stats}
        initialMatId={quickMatId}
        defaultContact={defaultContact}
        editing={editMatTarget}
        onClose={() => { setShowListMat(false); setEditMatTarget(null); }}
        onSubmit={async (payload) => {
          const { error } = editMatTarget
            ? await supabase.from('material_listings').update(payload).eq('id', editMatTarget.id)
            : await supabase.from('material_listings').insert({ seller_id: user.id, seller_discord_id: sellerDiscordId, ...payload });
          if (error) return alert(error.message);
          setShowListMat(false);
          setEditMatTarget(null);
          await loadAll();
        }}
      />

      <ListBuyOrderModal
        open={showListBuyOrder}
        isDiscordUser={!!sellerDiscordId}
        stats={stats}
        initialMatId={quickMatId}
        defaultContact={defaultContact}
        editing={editBuyOrderTarget}
        onClose={() => {
          setShowListBuyOrder(false);
          setEditBuyOrderTarget(null);
        }}
        onSubmit={handleCreateBuyOrder}
      />

      <MarkSoldModal
        listing={soldTarget}
        onClose={() => setSoldTarget(null)}
        onConfirm={async (quantitySold, soldKronars, soldUsd) => {
          if (!soldTarget) return;

          const { error } = await supabase.rpc('record_material_sale', {
            p_listing_id: soldTarget.id,
            p_quantity_sold: quantitySold,
            p_sold_kronars: soldKronars,
            p_sold_usd: soldUsd,
          });

          if (error) {
            alert(error.message);
            return;
          }

          setSoldTarget(null);
          await loadAll();
        }}
      />

      <MarkPurchasedModal
        order={purchasedTarget}
        onClose={() => setPurchasedTarget(null)}
        onConfirm={async (sellerHandle, quality, totalKronars, totalUsd) => {
          if (!purchasedTarget) return;

          const { error } = await supabase.rpc('record_buy_order_purchase', {
            p_buy_order_id: purchasedTarget.id,
            p_seller_handle: sellerHandle,
            p_quality: quality,
            p_quantity_purchased: purchasedTarget.quantity,
            p_total_kronars: totalKronars,
            p_total_usd: totalUsd,
          });

          if (error) {
            alert(error.message);
            return;
          }

          setPurchasedTarget(null);
          await loadAll();
        }}
      />

      <ListCharacterModal
        open={showListChar}
        defaultContact={defaultContact}
        editing={editCharTarget}
        onClose={() => { setShowListChar(false); setEditCharTarget(null); }}
        onSubmit={async (payload) => {
          const { error } = editCharTarget
            ? await supabase.from('character_listings').update(payload).eq('id', editCharTarget.id)
            : await supabase.from('character_listings').insert({ seller_id: user.id, seller_discord_id: sellerDiscordId, ...payload });
          if (error) return alert(error.message);
          setShowListChar(false);
          setEditCharTarget(null);
          await loadAll();
        }}
      />

      <MarkCharacterSoldModal
        character={soldCharTarget}
        onClose={() => setSoldCharTarget(null)}
        onConfirm={async (soldPk, soldUsd) => {
          if (!soldCharTarget) return;
          await supabase.from('character_listings').update({
            status: 'sold',
            sold_pk: soldPk,
            sold_usd: soldUsd,
            sold_at: new Date().toISOString(),
          }).eq('id', soldCharTarget.id);
          setSoldCharTarget(null);
          await loadAll();
        }}
      />

      <ListPlatModal
        open={showListPlat}
        defaultContact={defaultContact}
        editing={editPlatTarget}
        onClose={() => { setShowListPlat(false); setEditPlatTarget(null); }}
        onSubmit={async (payload) => {
          const { error } = editPlatTarget
            ? await supabase.from('plat_listings').update(payload).eq('id', editPlatTarget.id)
            : await supabase.from('plat_listings').insert({ seller_id: user.id, seller_discord_id: sellerDiscordId, ...payload });
          if (error) return alert(error.message);
          setShowListPlat(false);
          setEditPlatTarget(null);
          await loadAll();
        }}
      />

      <ListLookingForModal
        open={showListLF}
        defaultContact={defaultContact}
        editing={editLFTarget}
        onClose={() => { setShowListLF(false); setEditLFTarget(null); }}
        onSubmit={async (payload) => {
          const { error } = editLFTarget
            ? await supabase.from('looking_for_listings').update(payload).eq('id', editLFTarget.id)
            : await supabase.from('looking_for_listings').insert({ user_id: user.id, discord_id: sellerDiscordId, ...payload });
          if (error) return alert(error.message);
          setShowListLF(false);
          setEditLFTarget(null);
          await loadAll();
        }}
      />

      <ListServiceModal
        open={showListService}
        defaultContact={defaultContact}
        editing={editServiceTarget}
        onClose={() => { setShowListService(false); setEditServiceTarget(null); }}
        onSubmit={async (payload) => {
          const { error } = editServiceTarget
            ? await supabase.from('service_listings').update(payload).eq('id', editServiceTarget.id)
            : await supabase.from('service_listings').insert({ user_id: user.id, discord_id: sellerDiscordId, ...payload });
          if (error) return alert(error.message);
          setShowListService(false);
          setEditServiceTarget(null);
          await loadAll();
        }}
      />

      <MarkPlatSoldModal
        plat={soldPlatTarget}
        onClose={() => setSoldPlatTarget(null)}
        onConfirm={async (soldRatePer1k) => {
          if (!soldPlatTarget) return;
          await supabase.from('plat_listings').update({
            status: 'sold',
            sold_usd_per_1k: soldRatePer1k,
            sold_at: new Date().toISOString(),
          }).eq('id', soldPlatTarget.id);
          setSoldPlatTarget(null);
          await loadAll();
        }}
      />
    </div>
  );
}
