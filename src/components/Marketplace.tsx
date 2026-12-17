import React, { useState, useEffect } from 'react';
import { useLanguage } from '../i18n/LanguageContext';
import {
  CROPS,
  DISTRICTS,
  VEHICLES,
  MarketplaceLot,
  OrderItem,
  calculateRoadDistanceKm
} from '../data/raithaData';
import {
  ShoppingBag,
  PlusCircle,
  Truck,
  CheckCircle2,
  Clock,
  Printer,
  X,
  Search,
  Filter,
  PhoneCall,
  UserCheck,
  ShieldAlert,
  ArrowRight,
  Package,
  Layers,
  Check,
  Play,
  Sparkles,
  RotateCcw,
  Trash2,
  Sprout,
  QrCode
} from 'lucide-react';

import { useAuth } from '../context/AuthContext';
import { MarketplaceQRScanner, TransportEPassData } from './MarketplaceQRScanner';

interface MarketplaceProps {
  farmerDistrictId: string;
  initialCropId?: string;
  autoOpenSellModal?: boolean;
  onSpeakText?: (text: string, lang?: string) => void;
}

const LOTS_STORAGE_KEY = 'raitha_marketplace_lots_v3';
const ORDERS_STORAGE_KEY = 'raitha_marketplace_orders_v3';

export const Marketplace: React.FC<MarketplaceProps> = ({
  farmerDistrictId,
  initialCropId,
  autoOpenSellModal,
  onSpeakText,
}) => {
  const { language, t, formatCurrency } = useLanguage();
  const { user } = useAuth();

  // Load lots from localStorage or start fresh (Zero Demo Data)
  const [lots, setLots] = useState<MarketplaceLot[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        // Purge old demo storage keys from browser cache
        localStorage.removeItem('raitha_marketplace_lots');
        localStorage.removeItem('raitha_marketplace_lots_v2');

        const saved = localStorage.getItem(LOTS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) {
            return parsed;
          }
        }
      }
    } catch {
      // fallback
    }
    return [];
  });

  // Load orders from localStorage or start fresh (Zero Demo Orders)
  const [orders, setOrders] = useState<OrderItem[]>(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem('raitha_orders');
        const saved = localStorage.getItem(ORDERS_STORAGE_KEY);
        if (saved) {
          const parsed = JSON.parse(saved);
          if (Array.isArray(parsed)) return parsed;
        }
      }
    } catch {
      // fallback
    }
    return [];
  });

  const [activeSubTab, setActiveSubTab] = useState<'buy' | 'sell' | 'orders'>('buy');
  const [justAddedLotId, setJustAddedLotId] = useState<string | null>(null);

  // Sync lots to localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(LOTS_STORAGE_KEY, JSON.stringify(lots));
      }
    } catch {
      // ignore
    }
  }, [lots]);

  // Sync orders to localStorage
  useEffect(() => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.setItem(ORDERS_STORAGE_KEY, JSON.stringify(orders));
      }
    } catch {
      // ignore
    }
  }, [orders]);

  // Filters for Buy View
  const [searchQuery, setSearchQuery] = useState('');
  const [cropFilter, setCropFilter] = useState('all');
  const [organicOnly, setOrganicOnly] = useState(false);

  // New Listing Form State (Farmer Desk)
  const [newLotModalOpen, setNewLotModalOpen] = useState(false);
  const [newCropId, setNewCropId] = useState(initialCropId || 'tomato');
  const [newFarmerName, setNewFarmerName] = useState(user?.name || '');
  const [newFarmerPhone, setNewFarmerPhone] = useState(user?.phone || '');
  const [newDistrictId, setNewDistrictId] = useState(user?.districtId || farmerDistrictId);
  const [newPlaceName, setNewPlaceName] = useState(user?.talukVillage || '');
  const [newQtyKg, setNewQtyKg] = useState<number>(500);
  const [newAskingPrice, setNewAskingPrice] = useState<number>(24);
  const [newIsOrganic, setNewIsOrganic] = useState(false);
  const [newNotes, setNewNotes] = useState('');

  // Auto-fill from user profile when logged in
  useEffect(() => {
    if (user) {
      if (!newFarmerName) setNewFarmerName(user.name);
      if (!newFarmerPhone) setNewFarmerPhone(user.phone);
      if (user.districtId) setNewDistrictId(user.districtId);
      if (user.talukVillage && !newPlaceName) setNewPlaceName(user.talukVillage);
    }
  }, [user]);

  // Handle incoming initialCropId or autoOpenSellModal
  useEffect(() => {
    if (initialCropId) {
      setNewCropId(initialCropId);
      const cropObj = CROPS.find((c) => c.id === initialCropId);
      if (cropObj) {
        setNewAskingPrice(Math.round(cropObj.base * 1.15));
      }
    }
    if (autoOpenSellModal) {
      setNewLotModalOpen(true);
    }
  }, [initialCropId, autoOpenSellModal]);

  // Purchase Modal State (Buyer)
  const [purchaseModalOpen, setPurchaseModalOpen] = useState(false);
  const [selectedLotForBuy, setSelectedLotForBuy] = useState<MarketplaceLot | null>(null);
  const [buyQty, setBuyQty] = useState(500);
  const [buyerName, setBuyerName] = useState(user?.name || '');
  const [buyerPhone, setBuyerPhone] = useState(user?.phone || '');
  const [buyerDistrictId, setBuyerDistrictId] = useState('bengaluru-urban');
  const [buyerAddress, setBuyerAddress] = useState('');
  const [selectedVehicleId, setSelectedVehicleId] = useState('pickup');
  const [paymentMode, setPaymentMode] = useState<'online' | 'bank_transfer' | 'cod'>('online');

  // Selected Order for Tracking & Receipt Modal (Starts empty, no demo order)
  const [selectedOrderForTrack, setSelectedOrderForTrack] = useState<OrderItem | null>(null);
  const [receiptModalOpen, setReceiptModalOpen] = useState(false);
  const [isScannerOpen, setIsScannerOpen] = useState(false);

  const STATUS_STEPS = [
    { key: 'placed', label: t('status.placed', 'Order Placed') },
    { key: 'accepted', label: t('status.accepted', 'Farmer Accepted') },
    { key: 'preparing', label: t('status.preparing', 'Preparing / Packed') },
    { key: 'picked_up', label: t('status.picked_up', 'Driver Picked Up') },
    { key: 'in_transit', label: t('status.in_transit', 'In Transit') },
    { key: 'out_for_delivery', label: t('status.out_for_delivery', 'Out for Delivery') },
    { key: 'delivered', label: t('status.delivered', 'Delivered') },
    { key: 'completed', label: t('status.completed', 'Completed & Paid') },
  ];

  // Filter lots
  const filteredLots = lots.filter((lot) => {
    const matchesCrop = cropFilter === 'all' || lot.cropId === cropFilter;
    const matchesOrganic = !organicOnly || lot.isOrganic;
    const matchesSearch =
      lot.placeName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.farmerName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      lot.cropId.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCrop && matchesOrganic && matchesSearch;
  });

  // Handler: Add New Lot (Post Harvest to Sell)
  const handleCreateLot = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFarmerName.trim() || !newFarmerPhone.trim() || !newPlaceName.trim()) return;

    const newLot: MarketplaceLot = {
      id: `lot-${Date.now()}`,
      cropId: newCropId,
      farmerName: newFarmerName.trim(),
      farmerPhone: newFarmerPhone.trim(),
      districtId: newDistrictId,
      placeName: newPlaceName.trim(),
      qtyKg: Number(newQtyKg) || 100,
      askingPricePerKg: Number(newAskingPrice) || 20,
      isOrganic: newIsOrganic,
      notes: newNotes.trim() || (language === 'kn' ? 'ನೇರ ತಾಜಾ ಕೊಯ್ಲು ದಾಸ್ತಾನು, ಉತ್ತಮ ಗುಣಮಟ್ಟ.' : 'Direct fresh farm harvest lot.'),
      listedDate: language === 'kn' ? 'ಈಗಷ್ಟೇ ಪ್ರಕಟಿಸಲಾಗಿದೆ' : 'Just now'
    };

    const updatedLots = [newLot, ...lots];
    setLots(updatedLots);
    setJustAddedLotId(newLot.id);

    try {
      localStorage.setItem(LOTS_STORAGE_KEY, JSON.stringify(updatedLots));
    } catch {
      // ignore
    }

    setNewLotModalOpen(false);
    // Reset notes
    setNewNotes('');

    // CRITICAL: Automatically switch to 'buy' tab so farmer sees their produce listed under the BUY option!
    setActiveSubTab('buy');
    window.scrollTo({ top: 320, behavior: 'smooth' });

    // Warm, respectful Kannada voice announcement with honorifics
    if (onSpeakText) {
      const cropObj = CROPS.find((c) => c.id === newCropId);
      const cropName = language === 'kn' ? (cropObj?.kn || 'ಬೆಳೆ') : (cropObj?.en || 'crop');
      const confirmKn = `ಖಂಡಿತ ಅಣ್ಣಾವ್ರೇ! ನಿಮ್ಮ ${cropName} ಬೆಳೆಯ ${newQtyKg} ಕೆಜಿ ಮಾರಾಟ ಪ್ರಕಟಣೆ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕಟವಾಗಿದೆ! ಈಗ ಖರೀದಿದಾರರ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಬೆಳೆ ಲೈವ್ ಆಗಿ ಕಾಣಿಸುತ್ತಿದೆ. ನಿಮ್ಮ ಶ್ರಮಕ್ಕೆ ಒಳ್ಳೆಯ ಬೆಲೆ ಸಿಗಲಿ ಅಣ್ಣಾವ್ರೇ!`;
      const confirmEn = `Annavre, your ${newQtyKg} kg of ${cropName} is now listed live in the marketplace. Verified buyers can now purchase directly.`;
      onSpeakText(language === 'kn' ? confirmKn : confirmEn, language === 'kn' ? 'kn' : 'en');
    }
  };

  // Reset & Clear All Demo / Saved Data to execute completely from the beginning
  const handleClearAllDemoData = () => {
    try {
      if (typeof window !== 'undefined') {
        localStorage.removeItem(LOTS_STORAGE_KEY);
        localStorage.removeItem(ORDERS_STORAGE_KEY);
        localStorage.removeItem('raitha_marketplace_lots');
        localStorage.removeItem('raitha_marketplace_lots_v2');
      }
    } catch {
      // ignore
    }
    setLots([]);
    setOrders([]);
    setSelectedOrderForTrack(null);
    setJustAddedLotId(null);

    if (onSpeakText) {
      const msgKn = 'ಅಣ್ಣಾವ್ರೇ, ಎಲ್ಲಾ ಹಳೆಯ ಡೆಮೊ ದತ್ತಾಂಶವನ್ನು ಸಂಪೂರ್ಣವಾಗಿ ಅಳಿಸಲಾಗಿದೆ! ಈಗ ನಾವು ಮೊದಲಿನಿಂದ ಹೊಸದಾಗಿ ಪ್ರಾರಂಭಿಸುತ್ತಿದ್ದೇವೆ. ನಿಮ್ಮ ಫಸಲನ್ನು ನೇರವಾಗಿ ನೋಂದಾಯಿಸಿಕೊಳ್ಳಿ.';
      const msgEn = 'All demo marketplace records have been completely cleared. You are ready to start fresh from the beginning.';
      onSpeakText(language === 'kn' ? msgKn : msgEn, language === 'kn' ? 'kn' : 'en');
    }
  };

  const handleDeleteLot = (lotId: string) => {
    const updated = lots.filter((l) => l.id !== lotId);
    setLots(updated);
    try {
      localStorage.setItem(LOTS_STORAGE_KEY, JSON.stringify(updated));
    } catch {
      // ignore
    }
  };

  const handleLoadSampleLots = () => {
    const sampleLots: MarketplaceLot[] = [
      {
        id: 'lot-sample-1',
        cropId: 'tomato',
        farmerName: 'Shivanna Gowda',
        farmerPhone: '+91 98452 11029',
        districtId: 'kolar',
        placeName: 'Vemgal Hobli, Kolar',
        qtyKg: 2000,
        askingPricePerKg: 26,
        isOrganic: false,
        notes: 'Freshly harvested Shivam hybrid tomatoes. Uniform grading, 80 crates ready for direct pickup.',
        listedDate: new Date().toLocaleDateString('en-IN')
      },
      {
        id: 'lot-sample-2',
        cropId: 'onion',
        farmerName: 'Basavaraj Patil',
        farmerPhone: '+91 94481 44520',
        districtId: 'dharwad',
        placeName: 'Navalgund, Hubballi',
        qtyKg: 4000,
        askingPricePerKg: 32,
        isOrganic: false,
        notes: 'Dry cured Bellary Red medium size onions, 50kg gunny bags, zero rotting.',
        listedDate: new Date().toLocaleDateString('en-IN')
      },
      {
        id: 'lot-sample-3',
        cropId: 'potato',
        farmerName: 'Manjunath Gowda',
        farmerPhone: '+91 98801 77312',
        districtId: 'hassan',
        placeName: 'Belur Road, Hassan',
        qtyKg: 3500,
        askingPricePerKg: 24,
        isOrganic: true,
        notes: 'Kufri Jyoti table potatoes. Grown with organic compost and neem cake, uniform size.',
        listedDate: new Date().toLocaleDateString('en-IN')
      },
      {
        id: 'lot-sample-4',
        cropId: 'ragi',
        farmerName: 'Siddegowda',
        farmerPhone: '+91 97412 88904',
        districtId: 'mandya',
        placeName: 'K Maddur, Mandya',
        qtyKg: 2500,
        askingPricePerKg: 38,
        isOrganic: true,
        notes: 'ML-365 high protein ragi millet, double cleaned, destoned and bagged.',
        listedDate: new Date().toLocaleDateString('en-IN')
      }
    ];
    setLots(sampleLots);
    try {
      localStorage.setItem(LOTS_STORAGE_KEY, JSON.stringify(sampleLots));
    } catch {
      // ignore
    }
  };

  // Handler: Open Buy Modal
  const handleOpenBuyModal = (lot: MarketplaceLot) => {
    setSelectedLotForBuy(lot);
    setBuyQty(Math.min(500, lot.qtyKg));
    setPurchaseModalOpen(true);
  };

  // Handler: Confirm Order
  const handleConfirmPurchase = (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedLotForBuy || !buyerName || !buyerPhone || !buyerAddress) return;

    const originDistrict = DISTRICTS.find((d) => d.id === selectedLotForBuy.districtId) || DISTRICTS[0];
    const destinationDistrict = DISTRICTS.find((d) => d.id === buyerDistrictId) || DISTRICTS[0];
    const vehicle = VEHICLES.find((v) => v.id === selectedVehicleId) || VEHICLES[1];

    const distanceKm = calculateRoadDistanceKm(
      originDistrict.lat,
      originDistrict.lng,
      destinationDistrict.lat,
      destinationDistrict.lng
    );

    const transportCharge = distanceKm * vehicle.ratePerKm;
    const totalProductAmount = buyQty * selectedLotForBuy.askingPricePerKg;
    const totalAmount = totalProductAmount + transportCharge;

    const newOrder: OrderItem = {
      id: `RS-KA-2026-${Math.floor(1000 + Math.random() * 9000)}`,
      lotId: selectedLotForBuy.id,
      cropId: selectedLotForBuy.cropId,
      cropName: `${selectedLotForBuy.cropId.toUpperCase()} (${selectedLotForBuy.isOrganic ? 'Organic' : 'Standard'})`,
      quantityKg: buyQty,
      pricePerKg: selectedLotForBuy.askingPricePerKg,
      farmerName: selectedLotForBuy.farmerName,
      farmerPhone: selectedLotForBuy.farmerPhone,
      originDistrict: originDistrict.en,
      originPlace: selectedLotForBuy.placeName,
      buyerName: buyerName,
      buyerPhone: buyerPhone,
      deliveryAddress: buyerAddress,
      deliveryDistrict: destinationDistrict.en,
      vehicleId: vehicle.id,
      distanceKm: distanceKm,
      transportCharge: transportCharge,
      totalProductAmount: totalProductAmount,
      totalAmount: totalAmount,
      paymentMode: paymentMode,
      paymentStatus: paymentMode === 'online' || paymentMode === 'bank_transfer' ? 'paid' : 'pending',
      status: 'placed',
      placedAt: 'Just now',
      driverName: 'Suresh Kumar (Assigned Driver)',
      driverPhone: '94819 88321',
      vehicleNumber: `KA-${Math.floor(10 + Math.random() * 89)}-E-${Math.floor(1000 + Math.random() * 9000)} (${vehicle.en})`,
      timeline: [
        {
          status: 'placed',
          timestamp: 'Just now',
          note: `Purchase confirmed by ${buyerName}. Payment mode: ${
            paymentMode === 'online'
              ? 'Instant UPI / Online Paid'
              : paymentMode === 'bank_transfer'
              ? 'Bank Transfer (NEFT)'
              : 'Cash On Delivery'
          }.`
        }
      ]
    };

    setOrders([newOrder, ...orders]);
    setSelectedOrderForTrack(newOrder);
    setPurchaseModalOpen(false);
    setActiveSubTab('orders');
  };

  // Handler: Advance Order Lifecycle Step (for testing & interactive tracking)
  const handleAdvanceOrderStatus = (orderId: string) => {
    const statusOrder: OrderItem['status'][] = [
      'placed',
      'accepted',
      'preparing',
      'picked_up',
      'in_transit',
      'out_for_delivery',
      'delivered',
      'completed'
    ];

    setOrders((prev) =>
      prev.map((ord) => {
        if (ord.id !== orderId) return ord;
        const currentIndex = statusOrder.indexOf(ord.status);
        if (currentIndex >= statusOrder.length - 1) return ord; // already finished
        const nextStatus = statusOrder[currentIndex + 1];

        const notes: Record<string, string> = {
          accepted: 'Farmer confirmed availability and reserved the harvest lot.',
          preparing: 'Produce cleaned, weighed and loaded into standard crates.',
          picked_up: 'Assigned transport driver loaded crates at farm gate.',
          in_transit: 'Vehicle moving along highway transit corridor.',
          out_for_delivery: 'Vehicle reached recipient taluk/hub, out for delivery.',
          delivered: 'Package unloaded at destination warehouse/market.',
          completed: 'Inspection passed, digital payment settlement completed.'
        };

        const updatedTimeline = [
          ...ord.timeline,
          {
            status: nextStatus,
            timestamp: 'Just now',
            note: notes[nextStatus] || 'Status advanced.'
          }
        ];

        const updatedOrder: OrderItem = {
          ...ord,
          status: nextStatus,
          paymentStatus: nextStatus === 'completed' ? 'paid' : ord.paymentStatus,
          timeline: updatedTimeline
        };

        if (selectedOrderForTrack && selectedOrderForTrack.id === orderId) {
          setSelectedOrderForTrack(updatedOrder);
        }

        return updatedOrder;
      })
    );
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      {/* Header and Persona Navigation */}
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold text-emerald-700 uppercase tracking-wider mb-1">
            <ShoppingBag className="w-4 h-4" />
            <span>Karnataka Direct Farm-Gate Exchange</span>
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-slate-900 font-display">
            {activeSubTab === 'buy'
              ? t('market.title', "Today's Harvest Marketplace")
              : activeSubTab === 'sell'
              ? 'Farmer Listing Desk'
              : t('track.title', 'Live Order & Transport Tracking')}
          </h1>
          <p className="text-sm text-slate-500 mt-1">
            {activeSubTab === 'buy'
              ? t('market.sub', 'Lots listed by farmers across Karnataka. Open a lot to see details.')
              : activeSubTab === 'sell'
              ? 'List your harvest directly to bulk buyers, food processors and exporters.'
              : t('track.sub', 'Every step from the farm gate to your door with live transport status.')}
          </p>
        </div>

        {/* View Switcher Tabs & Reset Clean State CTA */}
        <div className="flex flex-wrap items-center gap-2 self-start md:self-auto">
          <div className="flex items-center gap-1.5 bg-slate-100 p-1 rounded-xl">
            <button
              onClick={() => setActiveSubTab('buy')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeSubTab === 'buy'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('nav.buy', 'Buy Produce')} ({lots.length})
            </button>
            <button
              onClick={() => setActiveSubTab('sell')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeSubTab === 'sell'
                  ? 'bg-white text-emerald-950 shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('nav.sell', 'Farmer Desk')}
            </button>
            <button
              onClick={() => setActiveSubTab('orders')}
              className={`px-3.5 py-1.5 rounded-lg text-xs font-bold transition-colors ${
                activeSubTab === 'orders'
                  ? 'bg-emerald-800 text-white shadow-xs'
                  : 'text-slate-600 hover:text-slate-900'
              }`}
            >
              {t('order.track', 'Orders & Tracking')} ({orders.length})
            </button>
          </div>

          {/* Scan Buyer E-Pass Button */}
          <button
            onClick={() => setIsScannerOpen(true)}
            className="px-3.5 py-1.5 rounded-xl border border-emerald-300 bg-emerald-50 hover:bg-emerald-100 text-emerald-900 text-xs font-bold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-2xs"
            title={t('scan.btn', 'Scan Buyer E-Pass')}
          >
            <QrCode className="w-3.5 h-3.5 text-emerald-700" />
            <span>{t('scan.btn', 'Scan E-Pass')}</span>
          </button>

          {/* Reset Clean Slate Button */}
          <button
            onClick={handleClearAllDemoData}
            className="px-3 py-1.5 rounded-xl border border-rose-200 bg-rose-50 hover:bg-rose-100 text-rose-700 text-xs font-semibold flex items-center gap-1.5 transition-all active:scale-95 cursor-pointer shadow-2xs"
            title="Delete all demo data and start clean from the beginning"
          >
            <Trash2 className="w-3.5 h-3.5 text-rose-600" />
            <span>{language === 'kn' ? 'ಡೆಮೊ ತೆರವು' : 'Clear Demo'}</span>
          </button>
        </div>
      </div>

      {/* SUB-VIEW 1: BUY PRODUCE */}
      {activeSubTab === 'buy' && (
        <div className="space-y-6">
          {/* List Produce CTA Banner */}
          <div className="bg-gradient-to-r from-emerald-900 to-green-950 text-white p-4 sm:p-5 rounded-2xl flex flex-col sm:flex-row items-start sm:items-center justify-between gap-3 shadow-sm border border-emerald-800/40">
            <div>
              <span className="text-[10px] font-bold uppercase tracking-wider text-amber-300 block mb-0.5">
                {language === 'kn' ? 'ನೇರ ರೈತ ಮಾರುಕಟ್ಟೆ' : 'Direct Farm-Gate Portal'}
              </span>
              <h3 className="text-sm sm:text-base font-bold font-serif text-amber-50">
                {language === 'kn' ? 'ನಿಮ್ಮ ಹೊಲದ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಲು ಬಯಸುವಿರಾ?' : 'Want to Sell Your Harvest Directly?'}
              </h3>
              <p className="text-xs text-emerald-100 mt-0.5">
                {language === 'kn'
                  ? 'ಮಧ್ಯವರ್ತಿಗಳಿಲ್ಲದೆ ಸಗಟು ಖರೀದಿದಾರರಿಗೆ ನೇರವಾಗಿ ಪ್ರಕಟಿಸಿ ಮತ್ತು ಉತ್ತಮ ಬೆಲೆ ಪಡೆಯಿರಿ.'
                  : 'Post your harvest directly to APMC wholesale aggregators with zero middleman commission.'}
              </p>
            </div>
            <button
              onClick={() => setNewLotModalOpen(true)}
              className="px-4 py-2.5 bg-amber-400 hover:bg-amber-300 text-emerald-950 rounded-xl text-xs font-bold transition-all flex items-center gap-1.5 shadow-xs shrink-0 self-stretch sm:self-auto justify-center"
            >
              <PlusCircle className="w-4 h-4 text-emerald-950" />
              <span>{language === 'kn' ? 'ಬೆಳೆ ಮಾರಾಟಕ್ಕೆ ಸೇರಿಸಿ' : 'List Harvest to Sell'}</span>
            </button>
          </div>

          {/* Just-Added Success Banner */}
          {justAddedLotId && (
            <div className="bg-emerald-100 border border-emerald-300 text-emerald-950 p-4 rounded-2xl flex items-center justify-between gap-3 text-xs font-medium animate-in slide-in-from-top-2 shadow-xs">
              <div className="flex items-center gap-2.5">
                <CheckCircle2 className="w-5 h-5 text-emerald-700 shrink-0" />
                <div>
                  <span className="font-bold block">
                    {language === 'kn'
                      ? 'ನಿಮ್ಮ ಬೆಳೆ ಯಶಸ್ವಿಯಾಗಿ ಪ್ರಕಟವಾಗಿದೆ!'
                      : 'Your harvest lot is now live in the marketplace!'}
                  </span>
                  <span className="text-emerald-800 text-[11px]">
                    {language === 'kn'
                      ? 'ಖರೀದಿದಾರರು ಕೆಳಗಿನ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಬೆಳೆ ಕಂಡು ನೇರವಾಗಿ ಕರೆ ಅಥವಾ ಆನ್‌ಲೈನ್ ಬುಕ್ ಮಾಡಬಹುದು.'
                      : 'Buyers can view your listing below and contact you directly.'}
                  </span>
                </div>
              </div>
              <button
                onClick={() => setJustAddedLotId(null)}
                className="text-emerald-800 hover:text-emerald-950 text-xs font-bold px-2 py-1 rounded-md hover:bg-emerald-200/60"
              >
                ✕
              </button>
            </div>
          )}

          {/* Search & Filters */}
          <div className="flex flex-col sm:flex-row items-stretch sm:items-center justify-between gap-3">
            <div className="flex flex-wrap items-center gap-2">
              {/* Crop Filter */}
              <select
                value={cropFilter}
                onChange={(e) => setCropFilter(e.target.value)}
                className="text-xs font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2 text-slate-800 focus:outline-hidden"
              >
                <option value="all">All Crops (ಎಲ್ಲಾ ಬೆಳೆಗಳು)</option>
                {CROPS.map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.glyph} {language === 'kn' ? c.kn : c.en}
                  </option>
                ))}
              </select>

              {/* Organic Toggle */}
              <button
                type="button"
                onClick={() => setOrganicOnly(!organicOnly)}
                className={`px-3 py-2 text-xs font-semibold rounded-xl border transition-colors ${
                  organicOnly
                    ? 'bg-emerald-100 text-emerald-800 border-emerald-400'
                    : 'bg-white text-slate-600 border-slate-300 hover:bg-slate-50'
                }`}
              >
                🌱 {t('common.organic', 'Organic only')}
              </button>
            </div>

            {/* Search */}
            <div className="relative w-full sm:w-auto sm:min-w-[240px]">
              <Search className="w-4 h-4 text-slate-400 absolute left-3 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder={t('market.search', 'Search crop, farmer, place...')}
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full pl-9 pr-3 py-2 text-xs sm:text-sm bg-white border border-slate-200 rounded-xl focus:ring-2 focus:ring-emerald-500 focus:outline-hidden"
              />
            </div>
          </div>

          {/* Lots Grid or Clean Slate State */}
          {filteredLots.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
              {filteredLots.map((lot) => {
                const crop = CROPS.find((c) => c.id === lot.cropId) || CROPS[0];
                const isUserOwned =
                  lot.id === justAddedLotId ||
                  (user && user.phone && lot.farmerPhone.replace(/\D/g, '') === user.phone.replace(/\D/g, ''));

                return (
                  <div
                    key={lot.id}
                    className={`bg-white rounded-2xl border p-5 sm:p-6 transition-all flex flex-col justify-between ${
                      isUserOwned
                        ? 'border-emerald-500 ring-2 ring-emerald-400/40 shadow-md bg-emerald-50/20'
                        : 'border-slate-200 hover:border-emerald-500 hover:shadow-md'
                    }`}
                  >
                    <div>
                      {isUserOwned && (
                        <div className="mb-2 flex items-center justify-between bg-emerald-100 text-emerald-950 px-2.5 py-1 rounded-lg text-[11px] font-bold">
                          <span className="flex items-center gap-1">
                            <Sparkles className="w-3.5 h-3.5 text-amber-600" />
                            <span>{language === 'kn' ? 'ನಿಮ್ಮ ಬೆಳೆ (Listed by You)' : 'Your Harvest Listing'}</span>
                          </span>
                          <button
                            onClick={() => handleDeleteLot(lot.id)}
                            className="text-rose-600 hover:text-rose-800 text-[10px] font-bold ml-2 underline"
                            title="Remove this listing"
                          >
                            {language === 'kn' ? 'ತೆಗೆದುಹಾಕಿ' : 'Delete'}
                          </button>
                        </div>
                      )}

                      <div className="flex items-center justify-between mb-3">
                        <span className="text-3xl">{crop.glyph}</span>
                        <span
                          className={`text-xs font-semibold px-2.5 py-0.5 rounded-full ${
                            lot.isOrganic
                              ? 'bg-emerald-100 text-emerald-800 border border-emerald-300'
                              : 'bg-slate-100 text-slate-600'
                          }`}
                        >
                          {lot.isOrganic ? '🌱 Organic' : 'Standard'}
                        </span>
                      </div>

                      <h3 className="font-bold text-slate-900 text-lg leading-tight">
                        {language === 'kn' ? crop.kn : crop.en}
                      </h3>
                      <p className="text-xs text-slate-500 mt-1 flex items-center gap-1">
                        <span>{lot.farmerName}</span>
                        <span>·</span>
                        <span>{lot.placeName}</span>
                      </p>

                      <p className="text-xs text-slate-600 mt-3 bg-slate-50 p-2.5 rounded-lg line-clamp-2 border border-slate-100">
                        "{lot.notes}"
                      </p>

                      <div className="mt-4 pt-3 border-t border-slate-100 grid grid-cols-2 gap-2">
                        <div>
                          <span className="text-[11px] text-slate-400 block">{t('market.asking', 'Asking Price')}</span>
                          <span className="text-xl font-bold font-mono text-emerald-950 tabular-nums">
                            ₹{lot.askingPricePerKg}
                          </span>
                          <span className="text-xs text-slate-500"> / kg</span>
                        </div>
                        <div className="text-right">
                          <span className="text-[11px] text-slate-400 block">{t('market.qty', 'Available Lot')}</span>
                          <span className="text-sm font-semibold font-mono text-slate-800 tabular-nums">
                            {lot.qtyKg} kg
                          </span>
                          <span className="text-[11px] text-slate-400 block">
                            {(lot.qtyKg / 1000).toFixed(1)} tonnes
                          </span>
                        </div>
                      </div>
                    </div>

                    <div className="mt-5 pt-3 border-t border-slate-100 flex items-center justify-between gap-3">
                      <a
                        href={`tel:${lot.farmerPhone.replace(/\s+/g, '')}`}
                        className="text-xs font-semibold text-slate-700 hover:text-emerald-700 flex items-center gap-1.5"
                      >
                        <PhoneCall className="w-4 h-4 text-emerald-600" />
                        <span>{lot.farmerPhone}</span>
                      </a>

                      <button
                        type="button"
                        onClick={() => handleOpenBuyModal(lot)}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold shadow-xs transition-colors flex items-center gap-1.5"
                      >
                        <ShoppingBag className="w-3.5 h-3.5" />
                        <span>Buy Produce</span>
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-3xl border-2 border-dashed border-emerald-200/90 p-8 sm:p-12 text-center space-y-4">
              <div className="w-16 h-16 rounded-2xl bg-emerald-100 text-emerald-800 flex items-center justify-center mx-auto shadow-inner">
                <Sprout className="w-8 h-8 text-emerald-700" />
              </div>
              <div className="space-y-1">
                <h3 className="text-lg sm:text-xl font-bold text-slate-900 font-display">
                  {language === 'kn' ? 'ಯಾವುದೇ ಹಳೆಯ ಡೆಮೊ ಬೆಳೆಗಳಿಲ್ಲ — ಸ್ವಚ್ಛ ನೂತನ ಆರಂಭ' : 'Zero Demo Listings — Clean Slate'}
                </h3>
                <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                  {language === 'kn'
                    ? 'ಅಣ್ಣಾವ್ರೇ, ನಿಮ್ಮ ಹೊಲದ ಮೊದಲ ತಾಜಾ ಫಸಲನ್ನು ಮಾರಾಟ ಮಾಡಲು ಕೆಳಗಿನ ಬಟನ್ ಒತ್ತಿ. ಇಲ್ಲಿ ಪ್ರಕಟಿಸಿದ ತಕ್ಷಣವೇ ಖರೀದಿದಾರರ ಪಟ್ಟಿಯಲ್ಲಿ ನಿಮ್ಮ ಬೆಳೆ ಲೈವ್ ಆಗಿ ಕಾಣಿಸುತ್ತದೆ!'
                    : 'List your freshly harvested crop directly to verified Karnataka buyers without paying middleman brokerage.'}
                </p>
              </div>
              <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
                <button
                  onClick={() => {
                    setNewLotModalOpen(true);
                    if (onSpeakText) {
                      onSpeakText('ಖಂಡಿತ ಅಣ್ಣಾವ್ರೇ! ನಿಮ್ಮ ಬೆಳೆ ವಿವರ, ಪ್ರಮಾಣ ಮತ್ತು ನಿಗದಿತ ದರವನ್ನು ನಮೂದಿಸಿ ನೇರವಾಗಿ ಮಾರಾಟಕ್ಕೆ ಪ್ರಕಟಿಸಿ!', 'kn');
                    }
                  }}
                  className="w-full sm:w-auto px-6 py-3 bg-emerald-800 hover:bg-emerald-700 active:scale-95 text-amber-300 font-bold text-sm rounded-xl inline-flex items-center justify-center gap-2 shadow-md transition-all cursor-pointer"
                >
                  <PlusCircle className="w-4 h-4 text-amber-300" />
                  <span>{language === 'kn' ? '+ ಹೊಸ ಬೆಳೆ ಮಾರಾಟ ಮಾಡಿ (ಮೊದಲ ಪ್ರಕಟಣೆ)' : '+ Post First Harvest to Sell'}</span>
                </button>

                <button
                  onClick={handleLoadSampleLots}
                  className="w-full sm:w-auto px-5 py-3 bg-slate-100 hover:bg-slate-200 active:scale-95 text-slate-800 font-bold text-sm rounded-xl inline-flex items-center justify-center gap-2 border border-slate-300 transition-all cursor-pointer"
                >
                  <RotateCcw className="w-4 h-4 text-emerald-700" />
                  <span>{language === 'kn' ? 'ಉಲ್ಲೇಖ ಬೆಳೆಗಳು ಲೋಡ್ ಮಾಡಿ' : 'Load Reference Karnataka Lots'}</span>
                </button>
              </div>
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 2: FARMER DESK (SELL & MANAGE) */}
      {activeSubTab === 'sell' && (
        <div className="space-y-6">
          <div className="bg-gradient-to-r from-emerald-900 to-green-900 text-white rounded-2xl p-6 sm:p-8 flex flex-col sm:flex-row sm:items-center justify-between gap-6 shadow-md">
            <div>
              <span className="text-xs font-bold text-amber-300 uppercase tracking-wider block mb-1">
                Direct Farmer Dispatches
              </span>
              <h2 className="text-2xl font-bold font-display text-white">
                List Your Farm Produce
              </h2>
              <p className="text-sm text-emerald-100 mt-1 max-w-xl">
                Get paid direct to bank or cash-on-pickup without paying APMC middlemen commissions.
              </p>
            </div>
            <button
              onClick={() => setNewLotModalOpen(true)}
              className="px-5 py-3 rounded-xl bg-amber-400 hover:bg-amber-300 text-emerald-950 font-bold text-sm shadow-md transition-all flex items-center gap-2 self-start sm:self-auto"
            >
              <PlusCircle className="w-4 h-4" />
              <span>List New Harvest Lot</span>
            </button>
          </div>

          <h3 className="text-lg font-bold text-slate-900 font-display">
            Active Farm Listings ({lots.length})
          </h3>

          {lots.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {lots.map((lot) => {
                const crop = CROPS.find((c) => c.id === lot.cropId) || CROPS[0];
                return (
                  <div key={lot.id} className="bg-white rounded-xl border border-slate-200 p-5 flex items-center justify-between gap-4">
                    <div className="flex items-center gap-4">
                      <span className="text-3xl">{crop.glyph}</span>
                      <div>
                        <h4 className="font-bold text-slate-900 text-base">
                          {language === 'kn' ? crop.kn : crop.en} · {lot.qtyKg} kg
                        </h4>
                        <p className="text-xs text-slate-500">
                          ₹{lot.askingPricePerKg}/kg · {lot.placeName} ({lot.farmerName})
                        </p>
                        <span className="text-[11px] text-emerald-700 font-medium">
                          Listed {lot.listedDate}
                        </span>
                      </div>
                    </div>

                    <span className="text-xs font-bold text-emerald-800 bg-emerald-50 px-2.5 py-1 rounded-lg border border-emerald-200">
                      Live Active
                    </span>
                  </div>
                );
              })}
            </div>
          ) : (
            <div className="bg-white rounded-2xl border-2 border-dashed border-slate-200 p-8 text-center space-y-3">
              <Package className="w-10 h-10 text-slate-400 mx-auto" />
              <h4 className="font-bold text-slate-800 text-base">
                {language === 'kn' ? 'ನೀವು ಇನ್ನೂ ಯಾವುದೇ ಬೆಳೆ ಪ್ರಕಟಿಸಿಲ್ಲ' : 'No Harvest Lots Listed Yet'}
              </h4>
              <p className="text-xs text-slate-500 max-w-sm mx-auto">
                {language === 'kn'
                  ? 'ಅಣ್ಣಾವ್ರೇ, ನಿಮ್ಮ ಜಮೀನಿನ ಬೆಳೆ ವಿವರ ನಮೂದಿಸಿ ಇಲ್ಲಿ ಪ್ರಕಟಿಸಿ. ನೇರ ಖರೀದಿದಾರರು ನಿಮ್ಮನ್ನು ಸಂಪರ್ಕಿಸುತ್ತಾರೆ.'
                  : 'Post your harvest produce directly to reach certified wholesale buyers across Karnataka.'}
              </p>
              <button
                onClick={() => setNewLotModalOpen(true)}
                className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-amber-300 font-bold text-xs rounded-xl shadow-xs inline-flex items-center gap-1.5"
              >
                <PlusCircle className="w-3.5 h-3.5" />
                <span>{language === 'kn' ? '+ ಹೊಸ ಬೆಳೆ ಸೇರಿಸಿ' : '+ Add Harvest Lot'}</span>
              </button>
            </div>
          )}
        </div>
      )}

      {/* SUB-VIEW 3: LIVE ORDER TRACKING & RECEIPTS */}
      {activeSubTab === 'orders' && (
        <div className="space-y-8">
          {orders.length > 0 ? (
            orders.map((order) => {
            const currentStepIndex = STATUS_STEPS.findIndex((s) => s.key === order.status);
            const isFinished = order.status === 'completed';

            return (
              <div
                key={order.id}
                className="bg-white rounded-2xl border border-slate-200 shadow-sm p-6 sm:p-8 space-y-6"
              >
                {/* Order Top Bar */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-6 border-b border-slate-100">
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="text-xs font-mono font-bold text-emerald-800 bg-emerald-50 px-2 py-0.5 rounded-md">
                        {order.id}
                      </span>
                      <span className="text-xs text-slate-400">· {order.placedAt}</span>
                    </div>
                    <h3 className="text-xl font-bold text-slate-900 mt-1">
                      {order.cropName} · {order.quantityKg} kg
                    </h3>
                    <p className="text-xs text-slate-500 mt-0.5">
                      Origin: {order.originPlace} ➔ Destination: {order.deliveryAddress}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    <button
                      onClick={() => {
                        setSelectedOrderForTrack(order);
                        setReceiptModalOpen(true);
                      }}
                      className="px-3.5 py-2 bg-slate-100 hover:bg-slate-200 text-slate-800 rounded-xl text-xs font-semibold flex items-center gap-1.5 transition-colors"
                    >
                      <Printer className="w-3.5 h-3.5" />
                      <span>{t('order.print', 'Print Receipt')}</span>
                    </button>

                    {!isFinished && (
                      <button
                        onClick={() => handleAdvanceOrderStatus(order.id)}
                        className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white rounded-xl text-xs font-bold flex items-center gap-1.5 shadow-xs transition-colors"
                        title={language === 'kn' ? 'ರವಾನೆ ಹಂತ ನವೀಕರಿಸಿ' : 'Update dispatch & delivery stage'}
                      >
                        <Play className="w-3.5 h-3.5" />
                        <span>{language === 'kn' ? 'ರವಾನೆ ಹಂತ ನವೀಕರಿಸಿ' : 'Update Transit Step'}</span>
                      </button>
                    )}
                  </div>
                </div>

                {/* 8-Stage Interactive Stepper */}
                <div>
                  <div className="flex items-center justify-between mb-2">
                    <span className="text-xs font-semibold text-slate-600 uppercase tracking-wider">
                      Shipment Lifecycle Progress (8 Stages)
                    </span>
                    <span className="text-xs font-bold text-emerald-800 font-mono">
                      Step {currentStepIndex + 1} of {STATUS_STEPS.length}
                    </span>
                  </div>

                  <div className="grid grid-cols-2 sm:grid-cols-4 lg:grid-cols-8 gap-2 pt-2">
                    {STATUS_STEPS.map((step, idx) => {
                      const isCompleted = idx <= currentStepIndex;
                      const isCurrent = idx === currentStepIndex;

                      return (
                        <div
                          key={step.key}
                          className={`p-2.5 rounded-xl border text-center transition-all ${
                            isCurrent
                              ? 'bg-amber-50 border-amber-400 ring-2 ring-amber-400/30'
                              : isCompleted
                              ? 'bg-emerald-50 border-emerald-200 text-emerald-900'
                              : 'bg-slate-50 border-slate-200 opacity-50'
                          }`}
                        >
                          <div className="flex items-center justify-center mb-1">
                            {isCompleted ? (
                              <CheckCircle2 className={`w-4 h-4 ${isCurrent ? 'text-amber-600' : 'text-emerald-700'}`} />
                            ) : (
                              <div className="w-4 h-4 rounded-full border border-slate-300" />
                            )}
                          </div>
                          <span className="text-[11px] font-bold block leading-tight">
                            {step.label}
                          </span>
                        </div>
                      );
                    })}
                  </div>
                </div>

                {/* Logistics & Payment Details Grid */}
                <div className="grid grid-cols-1 md:grid-cols-3 gap-4 pt-2">
                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Assigned Transporter
                    </span>
                    <p className="font-bold text-slate-900 text-sm">{order.driverName}</p>
                    <p className="text-xs font-mono text-emerald-800 mt-0.5">{order.vehicleNumber}</p>
                    <a
                      href={`tel:${order.driverPhone}`}
                      className="text-xs font-semibold text-emerald-700 hover:text-emerald-800 flex items-center gap-1 mt-2"
                    >
                      <PhoneCall className="w-3.5 h-3.5" />
                      <span>{order.driverPhone}</span>
                    </a>
                  </div>

                  <div className="bg-slate-50 rounded-xl p-4 border border-slate-200/80">
                    <span className="text-xs font-semibold text-slate-500 uppercase tracking-wider block mb-1">
                      Farm & Buyer Contacts
                    </span>
                    <p className="text-xs text-slate-700">
                      Farmer: <strong className="text-slate-900">{order.farmerName}</strong> ({order.farmerPhone})
                    </p>
                    <p className="text-xs text-slate-700 mt-1">
                      Buyer: <strong className="text-slate-900">{order.buyerName}</strong> ({order.buyerPhone})
                    </p>
                  </div>

                  <div className="bg-emerald-50/70 rounded-xl p-4 border border-emerald-100 flex flex-col justify-between">
                    <div>
                      <span className="text-xs font-semibold text-emerald-800 uppercase tracking-wider block mb-1">
                        Invoice Total
                      </span>
                      <span className="text-2xl font-bold font-mono text-emerald-950 tabular-nums">
                        {formatCurrency(order.totalAmount)}
                      </span>
                    </div>
                    <div className="text-xs text-slate-600 mt-2 flex items-center justify-between">
                      <span>Produce: ₹{order.totalProductAmount}</span>
                      <span>Freight: ₹{order.transportCharge}</span>
                    </div>
                  </div>
                </div>

                {/* Timeline Log */}
                <div className="pt-2">
                  <span className="text-xs font-bold text-slate-800 uppercase tracking-wider block mb-3">
                    Status Updates & Chain of Custody
                  </span>
                  <div className="space-y-2.5">
                    {order.timeline.map((item, idx) => (
                      <div key={idx} className="flex items-start gap-3 text-xs">
                        <div className="w-2 h-2 rounded-full bg-emerald-600 mt-1.5 shrink-0" />
                        <div>
                          <span className="font-semibold text-slate-800">{item.status.toUpperCase()}</span>
                          <span className="text-slate-400 font-mono ml-2">({item.timestamp})</span>
                          <p className="text-slate-600 mt-0.5">{item.note}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            );
          })
        ) : (
          <div className="bg-white rounded-3xl border-2 border-dashed border-slate-200 p-8 sm:p-12 text-center space-y-4">
            <div className="w-16 h-16 rounded-2xl bg-amber-50 text-amber-800 flex items-center justify-center mx-auto border border-amber-200">
              <Truck className="w-8 h-8 text-amber-700" />
            </div>
            <div className="space-y-1">
              <h3 className="text-lg font-bold text-slate-900 font-display">
                {language === 'kn' ? 'ಯಾವುದೇ ಹಳೆಯ ಡೆಮೊ ಆರ್ಡರ್‌ಗಳಿಲ್ಲ' : 'No Active Dispatch Orders'}
              </h3>
              <p className="text-xs sm:text-sm text-slate-500 max-w-md mx-auto">
                {language === 'kn'
                  ? 'ಅಣ್ಣಾವ್ರೇ, ಮಾರುಕಟ್ಟೆಯಲ್ಲಿ ಹೊಸ ಬೆಳೆ ಖರೀದಿಸಿದ ಅಥವಾ ಮಾರಾಟವಾದ ನಂತರ 8 ಹಂತಗಳ ಲೈವ್ ವಾಹನ ಟ್ರ್ಯಾಕಿಂಗ್ ಮತ್ತು ಡಿಜಿಟಲ್ ರಶೀದಿ ಇಲ್ಲಿ ಲೈವ್ ಆಗಿ ಕಾಣಿಸುತ್ತದೆ.'
                  : 'Once produce is booked or purchased, live 8-stage GPS transport dispatch tracking and digital APMC receipt will appear here.'}
              </p>
            </div>
            <button
              onClick={() => setActiveSubTab('buy')}
              className="px-5 py-2.5 bg-emerald-800 hover:bg-emerald-700 text-white font-semibold text-xs rounded-xl shadow-xs"
            >
              {language === 'kn' ? 'ಮಾರುಕಟ್ಟೆ ವೀಕ್ಷಿಸಿ' : 'Browse Marketplace'}
            </button>
          </div>
        )}
        </div>
      )}

      {/* MODAL: BUY PRODUCE */}
      {purchaseModalOpen && selectedLotForBuy && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setPurchaseModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 font-display mb-1">
              Confirm Direct Farm Purchase
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Buying directly from {selectedLotForBuy.farmerName} ({selectedLotForBuy.placeName}).
            </p>

            <form onSubmit={handleConfirmPurchase} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quantity (Max {selectedLotForBuy.qtyKg} kg available)
                </label>
                <input
                  type="number"
                  min="50"
                  max={selectedLotForBuy.qtyKg}
                  value={buyQty}
                  onChange={(e) => setBuyQty(Math.min(selectedLotForBuy.qtyKg, Math.max(10, Number(e.target.value))))}
                  className="w-full text-sm font-bold font-mono bg-white border border-slate-300 rounded-xl px-3.5 py-2.5"
                  required
                />
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Your Name / Trading Firm
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Anand Kumar"
                    value={buyerName}
                    onChange={(e) => setBuyerName(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Contact Phone
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 98450 12345"
                    value={buyerPhone}
                    onChange={(e) => setBuyerPhone(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Delivery District
                </label>
                <select
                  value={buyerDistrictId}
                  onChange={(e) => setBuyerDistrictId(e.target.value)}
                  className="w-full text-xs sm:text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2"
                >
                  {DISTRICTS.map((d) => (
                    <option key={d.id} value={d.id}>
                      {language === 'kn' ? d.kn : d.en}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Street Address / Market Hub Depot
                </label>
                <input
                  type="text"
                  placeholder="e.g. Shop 14, APMC Yard or Warehouse Road"
                  value={buyerAddress}
                  onChange={(e) => setBuyerAddress(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                  required
                />
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Transport Vehicle Selection
                </label>
                <select
                  value={selectedVehicleId}
                  onChange={(e) => setSelectedVehicleId(e.target.value)}
                  className="w-full text-xs sm:text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2"
                >
                  {VEHICLES.map((v) => (
                    <option key={v.id} value={v.id}>
                      {v.en} (Cap: {v.capacityKg}kg · ₹{v.ratePerKm}/km)
                    </option>
                  ))}
                </select>
              </div>

              {/* Payment Mode */}
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1.5">
                  Payment Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <button
                    type="button"
                    onClick={() => setPaymentMode('online')}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-colors ${
                      paymentMode === 'online'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    💳 UPI / Online
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('bank_transfer')}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-colors ${
                      paymentMode === 'bank_transfer'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    🏦 Bank NEFT
                  </button>
                  <button
                    type="button"
                    onClick={() => setPaymentMode('cod')}
                    className={`p-2.5 rounded-xl border text-left text-xs transition-colors ${
                      paymentMode === 'cod'
                        ? 'border-emerald-700 bg-emerald-50 text-emerald-950 font-bold ring-1 ring-emerald-700'
                        : 'border-slate-200 text-slate-600 hover:bg-slate-50'
                    }`}
                  >
                    💵 Pay on Delivery
                  </button>
                </div>
              </div>

              {/* Cost Summary Box */}
              <div className="bg-slate-50 p-3.5 rounded-xl border border-slate-200 text-xs space-y-1.5">
                <div className="flex justify-between">
                  <span className="text-slate-500">Produce: {buyQty} kg × ₹{selectedLotForBuy.askingPricePerKg}</span>
                  <span className="font-mono font-bold text-slate-800">
                    ₹{buyQty * selectedLotForBuy.askingPricePerKg}
                  </span>
                </div>
                <div className="flex justify-between">
                  <span className="text-slate-500">Estimated Transport Logistics:</span>
                  <span className="font-mono font-bold text-emerald-800">
                    Calculated by distance
                  </span>
                </div>
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors"
              >
                Place Order & Launch Tracker
              </button>
            </form>
          </div>
        </div>
      )}

      {/* MODAL: LIST NEW HARVEST LOT (Farmer Desk) */}
      {newLotModalOpen && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-lg w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setNewLotModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg"
            >
              <X className="w-5 h-5" />
            </button>

            <h3 className="text-xl font-bold text-slate-900 font-display mb-1">
              List Your Harvest for Sale
            </h3>
            <p className="text-xs text-slate-500 mb-6">
              Post your harvest directly to Karnataka buyers with transparent asking prices.
            </p>

            <form onSubmit={handleCreateLot} className="space-y-4">
              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Crop Type
                </label>
                <select
                  value={newCropId}
                  onChange={(e) => setNewCropId(e.target.value)}
                  className="w-full text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2.5"
                >
                  {CROPS.map((c) => (
                    <option key={c.id} value={c.id}>
                      {c.glyph} {language === 'kn' ? c.kn : c.en}
                    </option>
                  ))}
                </select>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Farmer Name
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Siddaramaiah"
                    value={newFarmerName}
                    onChange={(e) => setNewFarmerName(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Phone Number
                  </label>
                  <input
                    type="tel"
                    placeholder="e.g. 98450 99881"
                    value={newFarmerPhone}
                    onChange={(e) => setNewFarmerPhone(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    District
                  </label>
                  <select
                    value={newDistrictId}
                    onChange={(e) => setNewDistrictId(e.target.value)}
                    className="w-full text-xs sm:text-sm font-semibold bg-white border border-slate-300 rounded-xl px-3 py-2"
                  >
                    {DISTRICTS.map((d) => (
                      <option key={d.id} value={d.id}>
                        {language === 'kn' ? d.kn : d.en}
                      </option>
                    ))}
                  </select>
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Village / Taluk
                  </label>
                  <input
                    type="text"
                    placeholder="e.g. Maddur, Mandya"
                    value={newPlaceName}
                    onChange={(e) => setNewPlaceName(e.target.value)}
                    className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Lot Size (kg)
                  </label>
                  <input
                    type="number"
                    min="50"
                    value={newQtyKg}
                    onChange={(e) => setNewQtyKg(Number(e.target.value))}
                    className="w-full text-sm font-bold font-mono bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
                <div>
                  <label className="block text-xs font-semibold text-slate-700 mb-1">
                    Asking Price (₹/kg)
                  </label>
                  <input
                    type="number"
                    min="1"
                    value={newAskingPrice}
                    onChange={(e) => setNewAskingPrice(Number(e.target.value))}
                    className="w-full text-sm font-bold font-mono bg-white border border-slate-300 rounded-xl px-3 py-2"
                    required
                  />
                </div>
              </div>

              <div className="flex items-center gap-2 pt-1">
                <input
                  type="checkbox"
                  id="organicCheck"
                  checked={newIsOrganic}
                  onChange={(e) => setNewIsOrganic(e.target.checked)}
                  className="rounded text-emerald-700 focus:ring-emerald-500 w-4 h-4"
                />
                <label htmlFor="organicCheck" className="text-xs font-medium text-slate-700 cursor-pointer">
                  Certified Organic / Zero Chemical Spray
                </label>
              </div>

              <div>
                <label className="block text-xs font-semibold text-slate-700 mb-1">
                  Quality Notes & Grade
                </label>
                <textarea
                  rows={2}
                  placeholder="e.g. Grade-A fresh harvest, packed in crates, ready for pickup."
                  value={newNotes}
                  onChange={(e) => setNewNotes(e.target.value)}
                  className="w-full text-xs sm:text-sm bg-white border border-slate-300 rounded-xl px-3 py-2"
                />
              </div>

              <button
                type="submit"
                className="w-full py-3 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl text-sm shadow-md transition-colors"
              >
                Publish Lot to Marketplace
              </button>
            </form>
          </div>
        </div>
      )}

      {/* PRINTABLE RECEIPT MODAL */}
      {receiptModalOpen && selectedOrderForTrack && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-4 bg-slate-950/60 backdrop-blur-xs overflow-y-auto">
          <div className="bg-white rounded-2xl max-w-xl w-full p-5 sm:p-8 shadow-2xl border border-slate-200 relative my-auto max-h-[92vh] overflow-y-auto">
            <button
              onClick={() => setReceiptModalOpen(false)}
              className="absolute top-4 right-4 text-slate-400 hover:text-slate-600 p-1 rounded-lg no-print"
            >
              <X className="w-5 h-5" />
            </button>

            {/* Printable Tax Invoice Content */}
            <div className="space-y-6">
              <div className="text-center border-b border-slate-200 pb-4">
                <div className="w-10 h-10 rounded-lg bg-emerald-800 text-amber-300 font-bold text-xl flex items-center justify-center mx-auto mb-2">
                  ರ
                </div>
                <h3 className="text-lg font-bold text-slate-900">RAITHA SAHAYAKA</h3>
                <p className="text-xs text-slate-500">Government of Karnataka Farm-Gate Direct Exchange</p>
                <p className="text-[11px] font-mono text-slate-400 mt-1">Invoice Ref: {selectedOrderForTrack.id}</p>
              </div>

              <div className="grid grid-cols-2 gap-4 text-xs">
                <div>
                  <span className="font-bold text-slate-500 uppercase block">Farmer Origin</span>
                  <p className="font-semibold text-slate-800">{selectedOrderForTrack.farmerName}</p>
                  <p className="text-slate-600">{selectedOrderForTrack.originPlace}</p>
                  <p className="font-mono text-slate-500">{selectedOrderForTrack.farmerPhone}</p>
                </div>
                <div className="text-right">
                  <span className="font-bold text-slate-500 uppercase block">Buyer Destination</span>
                  <p className="font-semibold text-slate-800">{selectedOrderForTrack.buyerName}</p>
                  <p className="text-slate-600">{selectedOrderForTrack.deliveryAddress}</p>
                  <p className="font-mono text-slate-500">{selectedOrderForTrack.buyerPhone}</p>
                </div>
              </div>

              <table className="w-full text-xs border border-slate-200 rounded-lg overflow-hidden">
                <thead className="bg-slate-50 text-slate-700">
                  <tr className="divide-x divide-slate-200">
                    <th className="py-2 px-3 text-left">Item Description</th>
                    <th className="py-2 px-3 text-right">Quantity</th>
                    <th className="py-2 px-3 text-right">Rate</th>
                    <th className="py-2 px-3 text-right">Amount</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-200">
                  <tr className="divide-x divide-slate-200">
                    <td className="py-2 px-3 font-semibold text-slate-800">{selectedOrderForTrack.cropName}</td>
                    <td className="py-2 px-3 text-right font-mono">{selectedOrderForTrack.quantityKg} kg</td>
                    <td className="py-2 px-3 text-right font-mono">₹{selectedOrderForTrack.pricePerKg}/kg</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">₹{selectedOrderForTrack.totalProductAmount}</td>
                  </tr>
                  <tr className="divide-x divide-slate-200 bg-slate-50/50">
                    <td className="py-2 px-3 text-slate-600">Transport & Dispatch ({selectedOrderForTrack.distanceKm} km)</td>
                    <td className="py-2 px-3 text-right font-mono">1 lot</td>
                    <td className="py-2 px-3 text-right font-mono">₹{selectedOrderForTrack.transportCharge}</td>
                    <td className="py-2 px-3 text-right font-mono font-bold">₹{selectedOrderForTrack.transportCharge}</td>
                  </tr>
                </tbody>
                <tfoot>
                  <tr className="border-t border-slate-300 bg-emerald-50 text-emerald-950 font-bold">
                    <td colSpan={3} className="py-2.5 px-3 text-right text-xs uppercase">Total Paid / Payable</td>
                    <td className="py-2.5 px-3 text-right font-mono text-sm">
                      {formatCurrency(selectedOrderForTrack.totalAmount)}
                    </td>
                  </tr>
                </tfoot>
              </table>

              <div className="text-[11px] text-slate-500 space-y-1">
                <p>Payment Mode: <strong className="text-slate-700">{selectedOrderForTrack.paymentMode.toUpperCase()}</strong> · Status: <strong className="text-emerald-700">{selectedOrderForTrack.paymentStatus.toUpperCase()}</strong></p>
                <p>Logistics Driver: <strong className="text-slate-700">{selectedOrderForTrack.driverName}</strong> ({selectedOrderForTrack.vehicleNumber})</p>
              </div>

              <div className="flex items-center justify-end gap-3 pt-4 border-t border-slate-200 no-print">
                <button
                  type="button"
                  onClick={() => setReceiptModalOpen(false)}
                  className="px-4 py-2 text-xs font-semibold text-slate-600 hover:text-slate-800"
                >
                  Close
                </button>
                <button
                  type="button"
                  onClick={() => window.print()}
                  className="px-4 py-2 bg-emerald-800 hover:bg-emerald-700 text-white font-bold rounded-xl text-xs flex items-center gap-1.5 shadow-xs"
                >
                  <Printer className="w-3.5 h-3.5" />
                  <span>Print Receipt / PDF</span>
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Floating Action Button for Mobile Camera QR Scanner */}
      <div className="fixed bottom-20 right-4 sm:bottom-8 sm:right-8 z-30">
        <button
          onClick={() => setIsScannerOpen(true)}
          className="flex items-center gap-2 px-4 py-3 bg-emerald-800 hover:bg-emerald-700 text-white rounded-full shadow-2xl shadow-emerald-950/40 border-2 border-emerald-400 font-bold text-xs sm:text-sm active:scale-95 transition-all group"
          title={t('scan.btn', 'Scan Buyer E-Pass')}
        >
          <QrCode className="w-4 h-4 sm:w-5 sm:h-5 text-amber-300 group-hover:rotate-12 transition-transform" />
          <span className="whitespace-nowrap">{t('scan.btn', 'Scan E-Pass')}</span>
        </button>
      </div>

      {/* Camera QR Scanner Modal */}
      <MarketplaceQRScanner
        isOpen={isScannerOpen}
        onClose={() => setIsScannerOpen(false)}
        onSpeakText={onSpeakText}
      />
    </div>
  );
};

