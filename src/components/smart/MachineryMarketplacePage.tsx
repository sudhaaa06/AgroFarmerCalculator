import React, { useEffect, useMemo, useState } from 'react';
import {
  Calendar,
  MapPin,
  MessageSquare,
  Phone,
  Plus,
  Search,
  Tractor,
  UserCheck,
  X,
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { useAuth } from '../../context/AuthContext';
import { TAMIL_NADU_DISTRICTS } from '../../data/tamilNaduPlaces';
import { MachineType, MachineryBooking, MachineryListing } from '../../types/calculator';
import {
  fetchCloudMachineryListings,
  publishMachineryListingToCloud,
  submitMachineryBookingToCloud,
} from '../../utils/firebaseSync';
import { formatINR, getTodayISO } from '../../utils/format';
import {
  createId,
  loadMachineryBookings,
  loadMachineryListings,
  saveMachineryBookings,
  saveMachineryListings,
} from '../../utils/storage';

const SAMPLE_LISTINGS: MachineryListing[] = [
  {
    id: 'mach-sample-1',
    ownerUid: 'sample-owner-1',
    ownerName: 'Senthil Kumar (Custom Hiring)',
    phone: '+91 98420 11223',
    district: 'Thanjavur',
    taluk: 'Orathanadu',
    machineType: 'tractor',
    title: 'Mahindra 575 DI Tractor + 42-Blade Rotavator',
    ratePerHour: 1100,
    ratePerAcre: 1650,
    available: true,
    specs: '45 HP • Laser Leveller & Rotavator ready',
    isSample: true,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'mach-sample-2',
    ownerUid: 'sample-owner-2',
    ownerName: 'Murugan Earthmovers',
    phone: '+91 94431 55678',
    district: 'Erode',
    taluk: 'Gobichettipalayam',
    machineType: 'jcb',
    title: 'JCB 3DX Backhoe Loader (Bund & Pond Digging)',
    ratePerHour: 1350,
    ratePerAcre: 0,
    available: true,
    specs: 'Includes experienced operator & trenching bucket',
    isSample: true,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'mach-sample-3',
    ownerUid: 'sample-owner-3',
    ownerName: 'Cauvery FPO Harvester Unit',
    phone: '+91 97890 44321',
    district: 'Tiruvarur',
    taluk: 'Mannargudi',
    machineType: 'harvester',
    title: 'Chain-Type Paddy Combine Harvester',
    ratePerHour: 2400,
    ratePerAcre: 2600,
    available: true,
    specs: 'Wet-field rubber crawler track • Zero grain loss blower',
    isSample: true,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  },
  {
    id: 'mach-sample-4',
    ownerUid: 'sample-owner-4',
    ownerName: 'Kovai Agro Drone Services',
    phone: '+91 90032 77889',
    district: 'Coimbatore',
    taluk: 'Pollachi',
    machineType: 'drone',
    title: '10L Agri Spraying Drone (DGCA Certified Pilot)',
    ratePerHour: 0,
    ratePerAcre: 550,
    available: true,
    specs: '1 acre in 8 mins • Covers Paddy, Coconut & Maize',
    isSample: true,
    createdAt: '2026-12-01T08:00:00Z',
    updatedAt: '2026-12-01T08:00:00Z',
  },
];

const MACHINE_TYPES: Array<{ id: 'all' | MachineType; label: string }> = [
  { id: 'all', label: 'All Machinery' },
  { id: 'tractor', label: 'Tractor' },
  { id: 'jcb', label: 'JCB / Excavator' },
  { id: 'harvester', label: 'Harvester' },
  { id: 'rotavator', label: 'Rotavator' },
  { id: 'drone', label: 'Agri Drone' },
  { id: 'tiller', label: 'Power Tiller' },
];

export const MachineryMarketplacePage: React.FC = () => {
  const { currentUser, openAuthModal } = useAuth();
  const { cloudUid, showToast } = useApp();

  const [customListings, setCustomListings] = useState<MachineryListing[]>(() =>
    loadMachineryListings()
  );
  const [cloudListings, setCloudListings] = useState<MachineryListing[]>([]);
  const [bookings, setBookings] = useState<MachineryBooking[]>(() =>
    loadMachineryBookings()
  );

  const [typeFilter, setTypeFilter] = useState<'all' | MachineType>('all');
  const [query, setQuery] = useState('');
  const [showPostForm, setShowPostForm] = useState(false);

  // Post Machinery form
  const [mType, setMType] = useState<MachineType>('tractor');
  const [title, setTitle] = useState('');
  const [ownerName, setOwnerName] = useState(currentUser?.name || '');
  const [phone, setPhone] = useState(currentUser?.phone || '');
  const [district, setDistrict] = useState('Thanjavur');
  const [taluk, setTaluk] = useState('');
  const [rateHour, setRateHour] = useState('1100');
  const [rateAcre, setRateAcre] = useState('1600');
  const [specs, setSpecs] = useState('');

  // Booking request modal
  const [bookingTarget, setBookingTarget] = useState<MachineryListing | null>(null);
  const [workDate, setWorkDate] = useState(getTodayISO());
  const [estUnits, setEstUnits] = useState('3');
  const [reqPhone, setReqPhone] = useState(currentUser?.phone || '');
  const [reqNotes, setReqNotes] = useState('');

  useEffect(() => {
    if (!cloudUid) return;
    void fetchCloudMachineryListings().then((items) => {
      if (items.length > 0) setCloudListings(items);
    });
  }, [cloudUid]);

  const allListings = useMemo(() => {
    const map = new Map<string, MachineryListing>();
    SAMPLE_LISTINGS.forEach((s) => map.set(s.id, s));
    customListings.forEach((c) => map.set(c.id, c));
    cloudListings.forEach((cl) => map.set(cl.id, cl));
    return Array.from(map.values()).filter((item) => {
      if (typeFilter !== 'all' && item.machineType !== typeFilter) return false;
      const q = query.trim().toLowerCase();
      if (!q) return true;
      return (
        item.title.toLowerCase().includes(q) ||
        item.district.toLowerCase().includes(q) ||
        item.taluk.toLowerCase().includes(q) ||
        item.ownerName.toLowerCase().includes(q)
      );
    });
  }, [customListings, cloudListings, typeFilter, query]);

  const handlePublish = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !ownerName.trim() || !phone.trim()) {
      showToast('Enter machine title, owner name, and phone number', 'error');
      return;
    }
    const now = new Date().toISOString();
    const item: MachineryListing = {
      id: createId('mach'),
      ownerUid: cloudUid || currentUser?.id || 'local-owner',
      ownerName: ownerName.trim(),
      phone: phone.trim(),
      district,
      taluk: taluk.trim() || district,
      machineType: mType,
      title: title.trim(),
      ratePerHour: Math.max(0, Number(rateHour) || 0),
      ratePerAcre: Math.max(0, Number(rateAcre) || 0),
      available: true,
      specs: specs.trim() || 'Available for local farm hire',
      createdAt: now,
      updatedAt: now,
    };

    const next = [item, ...customListings];
    setCustomListings(next);
    saveMachineryListings(next);

    if (cloudUid) {
      const synced = await publishMachineryListingToCloud(item);
      showToast(
        synced
          ? 'Machinery listing published to Firebase Marketplace'
          : 'Machinery listing saved locally'
      );
    } else {
      showToast('Machinery listing saved locally (Sign in to publish to cloud)');
    }
    setTitle('');
    setSpecs('');
    setShowPostForm(false);
  };

  const handleSendBooking = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!bookingTarget) return;
    if (!reqPhone.trim()) {
      showToast('Enter your contact phone number for callback', 'error');
      return;
    }
    const now = new Date().toISOString();
    const booking: MachineryBooking = {
      id: createId('book'),
      listingId: bookingTarget.id,
      machineTitle: bookingTarget.title,
      ownerUid: bookingTarget.ownerUid,
      requesterUid: cloudUid || currentUser?.id || 'guest-farmer',
      requesterName: currentUser?.name || 'Farmer',
      requesterPhone: reqPhone.trim(),
      workDate,
      estimatedUnits: Math.max(1, Number(estUnits) || 1),
      status: 'requested',
      notes: reqNotes.trim() || undefined,
      createdAt: now,
      updatedAt: now,
    };

    const next = [booking, ...bookings];
    setBookings(next);
    saveMachineryBookings(next);

    if (cloudUid && !bookingTarget.isSample) {
      await submitMachineryBookingToCloud(booking);
    }

    showToast(`Booking request submitted for ${bookingTarget.title}`);
    setBookingTarget(null);
    setReqNotes('');
  };

  return (
    <div className="space-y-5">
      {/* Toolbar */}
      <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
          <div className="relative flex-1 max-w-md">
            <Search className="w-4 h-4 text-gray-400 absolute left-3.5 top-1/2 -translate-y-1/2" />
            <input
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search tractor, JCB, district, taluk, owner..."
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 pl-10 pr-8 py-2 text-sm"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                className="absolute right-2.5 top-1/2 -translate-y-1/2 text-gray-400"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <button
            type="button"
            onClick={() => setShowPostForm((v) => !v)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-[#15803D] hover:bg-[#14532D] text-white text-xs sm:text-sm font-bold self-start"
          >
            <Plus className="w-4 h-4" />
            <span>List Your Machinery for Rent</span>
          </button>
        </div>

        <div className="flex flex-wrap gap-2">
          {MACHINE_TYPES.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={`px-3 py-1.5 rounded-xl text-xs font-semibold ${
                typeFilter === t.id
                  ? 'bg-[#15803D] text-white'
                  : 'bg-gray-100 dark:bg-gray-800 text-gray-700 dark:text-gray-300'
              }`}
            >
              {t.label}
            </button>
          ))}
        </div>
      </div>

      {/* Publish Form */}
      {showPostForm && (
        <form
          onSubmit={(e) => void handlePublish(e)}
          className="bg-white dark:bg-gray-900 rounded-2xl border border-emerald-200 dark:border-emerald-900 p-5 space-y-3"
        >
          <div className="flex items-center justify-between">
            <h3 className="text-base font-bold text-gray-900 dark:text-white">
              Add Tractor / JCB / Harvester Rental Listing
            </h3>
            {!currentUser && (
              <button
                type="button"
                onClick={() => openAuthModal('login')}
                className="text-xs font-bold text-[#15803D] hover:underline"
              >
                Sign in to publish to Firebase Cloud
              </button>
            )}
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-3">
            <select
              value={mType}
              onChange={(e) => setMType(e.target.value as MachineType)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            >
              <option value="tractor">Tractor</option>
              <option value="jcb">JCB / Excavator</option>
              <option value="harvester">Harvester</option>
              <option value="rotavator">Rotavator</option>
              <option value="drone">Agri Drone</option>
              <option value="tiller">Power Tiller</option>
            </select>
            <input
              type="text"
              placeholder="Machine Title (e.g., John Deere 5050D)"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="sm:col-span-2 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Owner Name"
              value={ownerName}
              onChange={(e) => setOwnerName(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="tel"
              placeholder="Phone (+91...)"
              value={phone}
              onChange={(e) => setPhone(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <select
              value={district}
              onChange={(e) => setDistrict(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            >
              {TAMIL_NADU_DISTRICTS.map((d) => (
                <option key={d.id} value={d.name}>
                  {d.name}
                </option>
              ))}
            </select>
            <input
              type="text"
              placeholder="Taluk / Block"
              value={taluk}
              onChange={(e) => setTaluk(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Rate ₹/hour"
              value={rateHour}
              onChange={(e) => setRateHour(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="number"
              placeholder="Rate ₹/acre"
              value={rateAcre}
              onChange={(e) => setRateAcre(e.target.value)}
              className="rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <input
              type="text"
              placeholder="Implements / Specs"
              value={specs}
              onChange={(e) => setSpecs(e.target.value)}
              className="sm:col-span-3 rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
          </div>
          <div className="flex justify-end gap-2">
            <button
              type="button"
              onClick={() => setShowPostForm(false)}
              className="px-3 py-2 text-xs font-semibold text-gray-500"
            >
              Cancel
            </button>
            <button
              type="submit"
              className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
            >
              Publish Listing
            </button>
          </div>
        </form>
      )}

      {/* Listings Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {allListings.map((item) => {
          const digitsPhone = item.phone.replace(/[^0-9+]/g, '');
          return (
            <div
              key={item.id}
              className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-3"
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-100 text-amber-800 dark:bg-amber-950 dark:text-amber-300 uppercase">
                      {item.machineType}
                    </span>
                    <span
                      className={`px-2 py-0.5 rounded-full text-[10px] font-bold ${
                        item.isSample
                          ? 'bg-gray-100 text-gray-600 dark:bg-gray-800 dark:text-gray-300'
                          : 'bg-[#DCFCE7] text-[#14532D]'
                      }`}
                    >
                      {item.isSample ? 'Sample Directory Profile' : 'Owner Listing'}
                    </span>
                  </div>
                  <h3 className="text-base font-extrabold text-gray-900 dark:text-white mt-1.5 flex items-center gap-1.5">
                    <Tractor className="w-4 h-4 text-[#15803D] shrink-0" />
                    <span>{item.title}</span>
                  </h3>
                </div>
              </div>

              <div className="text-xs text-gray-600 dark:text-gray-300 space-y-1">
                <p className="flex items-center gap-1.5 font-semibold">
                  <UserCheck className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>{item.ownerName}</span>
                </p>
                <p className="flex items-center gap-1.5">
                  <MapPin className="w-3.5 h-3.5 text-[#15803D]" />
                  <span>
                    {item.taluk}, <strong>{item.district}</strong>
                  </span>
                </p>
                <p className="text-gray-500 dark:text-gray-400">{item.specs}</p>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-2 border-t border-gray-100 dark:border-gray-800">
                <div className="text-xs sm:text-sm font-extrabold text-[#15803D] dark:text-emerald-400">
                  {item.ratePerHour > 0 && <span>{formatINR(item.ratePerHour)}/hr</span>}
                  {item.ratePerHour > 0 && item.ratePerAcre > 0 && <span> • </span>}
                  {item.ratePerAcre > 0 && <span>{formatINR(item.ratePerAcre)}/ac</span>}
                </div>

                <div className="flex items-center gap-2">
                  <a
                    href={`tel:${digitsPhone}`}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-gray-100 dark:bg-gray-800 text-xs font-bold text-gray-800 dark:text-gray-200"
                  >
                    <Phone className="w-3.5 h-3.5" />
                    <span>Call</span>
                  </a>
                  <button
                    type="button"
                    onClick={() => setBookingTarget(item)}
                    className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-[#15803D] text-white text-xs font-bold"
                  >
                    <Calendar className="w-3.5 h-3.5" />
                    <span>Book</span>
                  </button>
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Recent Booking Requests */}
      {bookings.length > 0 && (
        <div className="bg-white dark:bg-gray-900 rounded-2xl border border-gray-200/80 dark:border-gray-800 p-4 space-y-2.5">
          <h3 className="text-sm font-bold text-gray-900 dark:text-white flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-[#15803D]" />
            <span>Your Booking Requests ({bookings.length})</span>
          </h3>
          <div className="space-y-2">
            {bookings.slice(0, 5).map((b) => (
              <div
                key={b.id}
                className="flex flex-wrap items-center justify-between gap-2 rounded-xl bg-[#F8FAF7] dark:bg-gray-800/60 px-3 py-2 text-xs"
              >
                <div>
                  <strong className="text-gray-900 dark:text-white">{b.machineTitle}</strong>
                  <span className="text-gray-500">
                    {' '}• Date: {b.workDate} • Est. {b.estimatedUnits} hrs/acres
                  </span>
                </div>
                <span className="px-2 py-0.5 rounded-full font-bold bg-[#DCFCE7] text-[#14532D] uppercase">
                  {b.status}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* Booking Modal */}
      {bookingTarget && (
        <div className="fixed inset-0 z-50 bg-black/50 backdrop-blur-xs flex items-center justify-center p-4">
          <form
            onSubmit={(e) => void handleSendBooking(e)}
            className="w-full max-w-md bg-white dark:bg-gray-900 rounded-2xl border border-gray-200 dark:border-gray-800 p-5 space-y-3 shadow-2xl"
          >
            <div className="flex items-center justify-between">
              <h3 className="text-base font-extrabold text-gray-900 dark:text-white">
                Request Booking
              </h3>
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className="p-1 text-gray-400"
              >
                <X className="w-5 h-5" />
              </button>
            </div>
            <p className="text-xs font-semibold text-[#15803D]">{bookingTarget.title}</p>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label className="block text-xs text-gray-500 mb-1">Work Date</label>
                <input
                  type="date"
                  value={workDate}
                  onChange={(e) => setWorkDate(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
              <div>
                <label className="block text-xs text-gray-500 mb-1">Hours / Acres</label>
                <input
                  type="number"
                  min="1"
                  value={estUnits}
                  onChange={(e) => setEstUnits(e.target.value)}
                  className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
                />
              </div>
            </div>
            <input
              type="tel"
              placeholder="Your Mobile Number"
              value={reqPhone}
              onChange={(e) => setReqPhone(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <textarea
              rows={2}
              placeholder="Village / field notes (optional)"
              value={reqNotes}
              onChange={(e) => setReqNotes(e.target.value)}
              className="w-full rounded-xl border border-gray-200 dark:border-gray-700 bg-gray-50 dark:bg-gray-800 px-3 py-2 text-sm"
            />
            <div className="flex justify-end gap-2 pt-1">
              <button
                type="button"
                onClick={() => setBookingTarget(null)}
                className="px-3 py-2 text-xs font-semibold text-gray-500"
              >
                Cancel
              </button>
              <button
                type="submit"
                className="px-4 py-2 rounded-xl bg-[#15803D] text-white text-xs font-bold"
              >
                Submit Booking Request
              </button>
            </div>
          </form>
        </div>
      )}
    </div>
  );
};
