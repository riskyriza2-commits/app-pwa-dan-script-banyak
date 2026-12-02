import React, { useEffect, useMemo, useState } from 'react';
import {
  CheckCircle2,
  AlertCircle,
  Star,
  Wallet,
  Truck,
  Footprints,
  MapPin,
  User as UserIcon,
} from 'lucide-react';
import type {
  DeliverySettings,
  LedgerAccountKey,
  LedgerEntry,
  Order,
  PengepulRatingRecord,
  TopupRecord,
  User,
} from '../types/ecoting';
import {
  WASTE_CATEGORIES,
  formatDeliverySummary,
  formatRupiah,
  getDeliverySettings,
  getDisplayName,
  getOrderUnitPrice,
  getPengepulRating,
  getUserDisplayName,
  getUserOrders,
} from '../data/ecotingStore';
import { DrawerModal } from './DrawerModal';
import { OrderCard } from './OrderCard';
import {
  AtmCashIcon,
  ClippedFolderIcon,
  MoneyPinIcon,
  OpenLedgerBookIcon,
  ThreeLeafSproutIcon,
  VerifiedSealIcon,
} from './EcoIcons';

const TOPUP_METHODS = [
  'QRIS',
  'Transfer BCA',
  'Transfer BRI',
  'Transfer Mandiri',
  'Transfer BNI',
  'DANA',
  'GoPay',
  'OVO',
] as const;

const TOPUP_PRESETS = [50000, 100000, 250000, 500000] as const;

interface PengepulDashboardProps {
  user: User;
  users: User[];
  orders: Order[];
  ratings?: PengepulRatingRecord[];
  topups?: TopupRecord[];
  activeModal:
    | 'none'
    | 'kelola'
    | 'pengiriman'
    | 'isiSaldo'
    | 'buku'
    | 'verifikasi';
  setActiveModal: (
    modal:
      | 'none'
      | 'kelola'
      | 'pengiriman'
      | 'isiSaldo'
      | 'buku'
      | 'verifikasi',
  ) => void;
  verifyingOrderId: number | null;
  setVerifyingOrderId: (id: number | null) => void;
  onOpenHistory: () => void;
  onOpenReceipt: (orderId: number) => void;
  onSavePrices: (newPrices: number[]) => void;
  onSaveDeliverySettings: (settings: DeliverySettings) => void;
  onTopupSaldo: (amount: number, metode: string) => void | Promise<void>;
  onApproveOrder: (orderId: number, finalWeight: number) => void;
  onRejectOrder: (orderId: number) => void;
  onToast: (msg: string) => void;
}

const LEDGER_ACCOUNTS: Record<
  LedgerAccountKey,
  { name: string; code: string; normal: 'D' | 'K' }
> = {
  Persediaan: { name: 'Persediaan Sampah', code: '1-101', normal: 'D' },
  Kas: { name: 'Kas', code: '1-100', normal: 'D' },
  Jemput: { name: 'Pendapatan Jasa Jemput', code: '4-101', normal: 'K' },
  Modal: { name: 'Modal Pengepul', code: '3-100', normal: 'K' },
};

export const PengepulDashboard: React.FC<PengepulDashboardProps> = ({
  user,
  users,
  orders,
  ratings,
  topups = [],
  activeModal,
  setActiveModal,
  verifyingOrderId,
  setVerifyingOrderId,
  onOpenHistory,
  onOpenReceipt,
  onSavePrices,
  onSaveDeliverySettings,
  onTopupSaldo,
  onApproveOrder,
  onRejectOrder,
  onToast,
}) => {
  const myOrders = useMemo(() => getUserOrders(orders, user), [orders, user]);
  const waitingOrders = useMemo(
    () => myOrders.filter((o) => o.status === 'Menunggu'),
    [myOrders],
  );
  const doneOrders = useMemo(
    () => myOrders.filter((o) => o.status === 'Selesai'),
    [myOrders],
  );
  const totalKg = useMemo(
    () => doneOrders.reduce((acc, o) => acc + (o.final || 0), 0),
    [doneOrders],
  );
  const totalPaid = useMemo(
    () => doneOrders.reduce((acc, o) => acc + ((o.total || 0) - o.ongkir), 0),
    [doneOrders],
  );
  const rating = useMemo(
    () => getPengepulRating(user, orders, ratings),
    [user, orders, ratings],
  );

  // Kelola Harga state
  const [enabledCats, setEnabledCats] = useState<boolean[]>([]);
  const [priceInputs, setPriceInputs] = useState<string[]>([]);

  useEffect(() => {
    if (activeModal === 'kelola') {
      const prices = user.harga || WASTE_CATEGORIES.map((c) => c.defaultPrice);
      setEnabledCats(WASTE_CATEGORIES.map((_, idx) => (prices[idx] || 0) > 0));
      setPriceInputs(
        WASTE_CATEGORIES.map((cat, idx) =>
          String((prices[idx] || 0) > 0 ? prices[idx] : cat.defaultPrice),
        ),
      );
    }
  }, [activeModal, user]);

  // Opsi Pengiriman state
  const currentDelivery = useMemo(() => getDeliverySettings(user), [user]);
  const [terimaAntar, setTerimaAntar] = useState(true);
  const [terimaJemput, setTerimaJemput] = useState(true);
  const [ongkirInput, setOngkirInput] = useState('3000');
  const [catatanInput, setCatatanInput] = useState('');

  useEffect(() => {
    if (activeModal === 'pengiriman') {
      const cfg = getDeliverySettings(user);
      setTerimaAntar(cfg.terimaAntar);
      setTerimaJemput(cfg.terimaJemput);
      setOngkirInput(String(cfg.ongkirJemput));
      setCatatanInput(cfg.catatan || '');
    }
  }, [activeModal, user]);

  // Isi Saldo state
  const [topupAmount, setTopupAmount] = useState('100000');
  const [topupMethod, setTopupMethod] = useState<string>('QRIS');
  const [topupSubmitting, setTopupSubmitting] = useState(false);

  // Verifikasi single order
  const verifyingOrder = useMemo(
    () => orders.find((o) => o.id === verifyingOrderId) || null,
    [orders, verifyingOrderId],
  );
  const [weighedKg, setWeighedKg] = useState('');

  useEffect(() => {
    if (verifyingOrder) {
      setWeighedKg(String(verifyingOrder.berat));
    }
  }, [verifyingOrder]);

  const netPayForVerifying = useMemo(() => {
    if (!verifyingOrder) return 0;
    const weight = parseFloat(weighedKg) || 0;
    return Math.max(
      0,
      weight * getOrderUnitPrice(verifyingOrder) - verifyingOrder.ongkir,
    );
  }, [verifyingOrder, weighedKg]);

  const insufficientBalance = verifyingOrder
    ? netPayForVerifying > user.saldo
    : false;

  const [ledgerTab, setLedgerTab] = useState<LedgerAccountKey>('Persediaan');

  const ledgerData = useMemo(() => {
    const entries: Record<LedgerAccountKey, LedgerEntry[]> = {
      Persediaan: [],
      Kas: [],
      Jemput: [],
      Modal: [],
    };

    const totalTopup = topups.reduce((sum, t) => sum + t.n, 0);
    const totalPaidNet = doneOrders.reduce(
      (sum, o) => sum + Math.max(0, (o.total || 0) - o.ongkir),
      0,
    );
    const initialSaldo = Math.max(
      0,
      Math.round(user.saldo + totalPaidNet - totalTopup),
    );

    // Saldo awal Kas & Modal Pengepul
    entries.Kas.push({
      t: '-',
      b: 'SA-0001',
      k: 'Saldo awal Kas Eco-Pay',
      d: initialSaldo,
      c: 0,
    });
    entries.Modal.push({
      t: '-',
      b: 'SA-0001',
      k: 'Modal awal Eco-Pay',
      d: 0,
      c: initialSaldo,
    });

    type TimelineEvent =
      | { kind: 'topup'; ts: number; topup: TopupRecord; idx: number }
      | { kind: 'order'; ts: number; order: Order };

    const events: TimelineEvent[] = [
      ...topups.map((topup, idx) => ({
        kind: 'topup' as const,
        ts: topup.ts ?? idx,
        topup,
        idx,
      })),
      ...doneOrders.map((order) => ({
        kind: 'order' as const,
        ts: order.ts ?? order.id,
        order,
      })),
    ].sort((a, b) => a.ts - b.ts);

    events.forEach((ev) => {
      if (ev.kind === 'topup') {
        const tp = ev.topup;
        const rawCode = tp.id
          ? tp.id.replace(/\D/g, '').slice(-6)
          : String(ev.idx + 1).padStart(4, '0');
        const bukti = `TU-${rawCode || String(ev.idx + 1).padStart(4, '0')}`;

        entries.Kas.push({
          t: tp.t,
          b: bukti,
          k: `Isi saldo Eco-Pay (${tp.metode})`,
          d: tp.n,
          c: 0,
        });

        entries.Modal.push({
          t: tp.t,
          b: bukti,
          k: `Setoran modal / Isi saldo (${tp.metode})`,
          d: 0,
          c: tp.n,
        });
        return;
      }

      const o = ev.order;
      const bukti = 'ET-' + String(o.id).slice(-6);
      const collectorName = getUserDisplayName(users, o.by, o.byName);
      const total = o.total || 0;
      const finalWeight = o.final || o.berat;

      entries.Persediaan.push({
        t: o.tgl,
        b: bukti,
        k: `Beli ${o.jenis} ${finalWeight} kg dari ${collectorName}`,
        d: total,
        c: 0,
      });

      entries.Kas.push({
        t: o.tgl,
        b: bukti,
        k: `Bayar pembelian ${o.jenis} ${collectorName}`,
        d: 0,
        c: total,
      });

      if (o.ongkir > 0) {
        entries.Kas.push({
          t: o.tgl,
          b: bukti,
          k: `Terima pendapatan ongkir jemput ${collectorName}`,
          d: o.ongkir,
          c: 0,
        });

        entries.Jemput.push({
          t: o.tgl,
          b: bukti,
          k: `Ongkir jemput ${collectorName}`,
          d: 0,
          c: o.ongkir,
        });
      }
    });

    let allDebit = 0;
    let allCredit = 0;
    (Object.keys(entries) as LedgerAccountKey[]).forEach((key) => {
      entries[key].forEach((r) => {
        allDebit += r.d;
        allCredit += r.c;
      });
    });

    return { entries, allDebit, allCredit };
  }, [doneOrders, topups, user.saldo, users]);

  const handleSaveKelola = () => {
    const updated: number[] = [];
    let activeCount = 0;
    for (let i = 0; i < WASTE_CATEGORIES.length; i++) {
      const on = enabledCats[i];
      const val = parseInt(priceInputs[i] || '0', 10);
      if (on && !(val > 0)) {
        onToast(`Isi harga untuk ${WASTE_CATEGORIES[i].name}`);
        return;
      }
      updated.push(on ? val : 0);
      if (on) activeCount++;
    }
    onSavePrices(updated);
    setActiveModal('none');
    onToast(
      activeCount
        ? `${activeCount} jenis sampah aktif. Harga disimpan`
        : 'Semua jenis dinonaktifkan',
    );
  };

  const handleSaveDelivery = () => {
    if (!terimaAntar && !terimaJemput) {
      onToast('Aktifkan minimal satu opsi pengiriman');
      return;
    }
    const parsedOngkir =
      ongkirInput.trim() === '' ? 0 : parseInt(ongkirInput, 10);
    if (terimaJemput && (Number.isNaN(parsedOngkir) || parsedOngkir < 0)) {
      onToast('Tarif ongkir jemput tidak valid');
      return;
    }

    const nextSettings: DeliverySettings = {
      terimaAntar,
      terimaJemput,
      ongkirJemput: terimaJemput ? parsedOngkir : currentDelivery.ongkirJemput,
      catatan: catatanInput.trim() || undefined,
    };

    onSaveDeliverySettings(nextSettings);
    setActiveModal('none');
    onToast('Opsi pengiriman berhasil disimpan');
  };

  const handleConfirmTopup = async (e: React.FormEvent) => {
    e.preventDefault();
    const nominal = Math.round(Number(topupAmount) || 0);
    if (nominal < 10000) {
      onToast('Minimal isi saldo Rp10.000');
      return;
    }
    if (nominal > 100000000) {
      onToast('Maksimal isi saldo Rp100.000.000 per transaksi');
      return;
    }
    if (topupSubmitting) return;
    setTopupSubmitting(true);
    try {
      await onTopupSaldo(nominal, topupMethod);
      setActiveModal('none');
    } finally {
      setTopupSubmitting(false);
    }
  };

  const handleApprove = () => {
    if (!verifyingOrder) return;
    const weight = parseFloat(weighedKg);
    if (!(weight > 0)) {
      onToast('Isi berat hasil timbang');
      return;
    }
    if (netPayForVerifying > user.saldo) {
      onToast('Saldo Eco-Pay belum cukup. Silakan isi saldo terlebih dahulu.');
      return;
    }
    onApproveOrder(verifyingOrder.id, weight);
    setVerifyingOrderId(null);
  };

  const handleReject = () => {
    if (!verifyingOrder) return;
    onRejectOrder(verifyingOrder.id);
    setVerifyingOrderId(null);
  };

  const currentAccount = LEDGER_ACCOUNTS[ledgerTab];
  const currentRows = ledgerData.entries[ledgerTab];
  let runningBalance = 0;
  let sumDebit = 0;
  let sumCredit = 0;
  let txSeq = 0;
  const computedRows = currentRows.map((row) => {
    sumDebit += row.d;
    sumCredit += row.c;
    runningBalance =
      currentAccount.normal === 'D'
        ? runningBalance + row.d - row.c
        : runningBalance + row.c - row.d;
    const txNo =
      row.b === 'SA-0001'
        ? 'AWAL'
        : `TS-${String(++txSeq).padStart(4, '0')}`;
    return { ...row, txNo, balance: runningBalance };
  });

  const isBalanced = Math.abs(ledgerData.allDebit - ledgerData.allCredit) < 1;

  return (
    <div className="space-y-6">
      {/* Top Soft Green Header + Overlapping Saldo Card */}
      <section className="relative">
        <div className="rounded-t-3xl rounded-b-[40px] bg-gradient-to-b from-[#3c7d4d] via-[#5ca06c] to-[#98cba2] dark:from-[#126825] dark:via-[#17782e] dark:to-[#1d3b24] text-white px-5 pt-5 pb-16 shadow-sm">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="w-12 h-12 rounded-full border-2 border-white bg-white/15 flex items-center justify-center shrink-0">
                <UserIcon className="w-6 h-6 text-white" />
              </div>
              <div className="min-w-0">
                <p className="font-serif-ui text-xs text-white/95">Halo,</p>
                <div className="flex items-center gap-2">
                  <p className="font-serif-ui text-base font-bold truncate">
                    {getDisplayName(user)}
                  </p>
                  <span className="inline-flex items-center gap-1 rounded-full bg-white/15 px-2 py-0.5 text-[11px] font-semibold shrink-0">
                    <Star className="w-3 h-3 text-amber-300 fill-amber-300" />
                    <span className="font-mono-num">
                      {rating.count > 0 ? rating.avg.toFixed(1) : 'Baru'}
                    </span>
                  </span>
                </div>
              </div>
            </div>

            <div className="w-12 h-12 rounded-full bg-white p-1 shadow-xs flex items-center justify-center shrink-0">
              <img
                src="/ecoting-logo.png"
                alt="ECO-TING"
                className="w-full h-full object-contain"
              />
            </div>
          </div>
        </div>

        {/* Overlapping Floating Saldo Eco-Pay Card */}
        <div className="mx-3 md:mx-5 -mt-11 rounded-3xl bg-[#f4f7f4] dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] p-4 md:p-5 shadow-md">
          <div className="flex items-center justify-between gap-3">
            <span className="font-serif-ui text-sm font-medium text-[#102916] dark:text-[#a8c7af]">
              Saldo Eco-Pay
            </span>
            <button
              type="button"
              onClick={() => setActiveModal('isiSaldo')}
              className="inline-flex items-center gap-1.5 rounded-full bg-[#e2e5e2] dark:bg-[#1e2e23] border border-[#0f5023]/20 dark:border-[#2d4a34] px-3.5 py-1.5 min-h-[34px] text-xs font-serif-ui font-medium text-[#102916] dark:text-[#e8f3ec] hover:border-[#0f5023] transition-colors whitespace-nowrap"
            >
              <AtmCashIcon className="w-4 h-4 shrink-0" />
              <span>Isi Saldo</span>
            </button>
          </div>
          <div className="flex items-end justify-between gap-2 mt-2">
            <h1 className="font-serif-ui text-2xl md:text-3xl font-bold text-[#0c2612] dark:text-white">
              {formatRupiah(user.saldo)}
            </h1>
            <p className="text-[11px] text-[#3a5c3f] dark:text-[#8eb096] font-mono-num">
              Pembelian: {formatRupiah(totalPaid)}
            </p>
          </div>
        </div>
      </section>

      {/* 4-Column Quick Service Row matching mockup 0020 */}
      <section className="grid grid-cols-4 gap-2.5 md:gap-4 px-1">
        <button
          type="button"
          onClick={() => setActiveModal('kelola')}
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] flex items-center justify-center shadow-xs group-hover:scale-[1.03] transition-transform p-1.5">
            <MoneyPinIcon className="w-full h-full" />
          </div>
          <span className="font-serif-ui text-[10px] md:text-xs font-semibold tracking-tight text-center text-[#102916] dark:text-[#e8f3ec] leading-tight">
            ATUR PENJUALAN
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('verifikasi')}
          className="flex flex-col items-center gap-1.5 group relative"
        >
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] flex items-center justify-center shadow-xs group-hover:scale-[1.03] transition-transform p-1.5 relative">
            <VerifiedSealIcon className="w-full h-full" />
            {waitingOrders.length > 0 && (
              <span className="absolute -top-2 -right-2 font-mono-num min-w-[20px] h-[20px] px-1 rounded-full bg-[#c95b53] text-white text-[11px] font-extrabold flex items-center justify-center shadow-xs">
                {waitingOrders.length}
              </span>
            )}
          </div>
          <span className="font-serif-ui text-[10px] md:text-xs font-semibold tracking-tight text-center text-[#102916] dark:text-[#e8f3ec] leading-tight">
            VERIFIKASI
          </span>
        </button>

        <button
          type="button"
          onClick={onOpenHistory}
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] flex items-center justify-center shadow-xs group-hover:scale-[1.03] transition-transform p-1.5">
            <ClippedFolderIcon className="w-full h-full" />
          </div>
          <span className="font-serif-ui text-[10px] md:text-xs font-semibold tracking-tight text-center text-[#102916] dark:text-[#e8f3ec] leading-tight">
            RIWAYAT
          </span>
        </button>

        <button
          type="button"
          onClick={() => setActiveModal('buku')}
          className="flex flex-col items-center gap-1.5 group"
        >
          <div className="w-16 h-16 rounded-2xl bg-white dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] flex items-center justify-center shadow-xs group-hover:scale-[1.03] transition-transform p-1.5">
            <OpenLedgerBookIcon className="w-full h-full" />
          </div>
          <span className="font-serif-ui text-[10px] md:text-xs font-semibold tracking-tight text-center text-[#102916] dark:text-[#e8f3ec] leading-tight">
            BUKU BESAR
          </span>
        </button>
      </section>

      {/* Unified Stat Bar + Net Zero Waste Banner matching mockup 0020 */}
      <section className="space-y-4">
        <div className="rounded-2xl bg-white dark:bg-[#15211a] border-2 border-[#0f5023] dark:border-[#3c7344] py-3 px-2 grid grid-cols-3 divide-x divide-[#0f5023]/60 dark:divide-[#3c7344] text-center shadow-2xs">
          <div className="px-2">
            <p className="font-serif-ui text-xl font-semibold text-[#102916] dark:text-[#6ee7a0]">
              {waitingOrders.length}
            </p>
            <p className="font-serif-ui text-[11px] font-medium text-[#1b3a1f] dark:text-[#93a89b]">
              menunggu
            </p>
          </div>
          <div className="px-2">
            <p className="font-serif-ui text-xl font-semibold text-[#102916] dark:text-[#6ee7a0]">
              {totalKg.toFixed(1)}
            </p>
            <p className="font-serif-ui text-[11px] font-medium text-[#1b3a1f] dark:text-[#93a89b]">
              kg masuk
            </p>
          </div>
          <div className="px-2">
            <p className="font-serif-ui text-xl font-semibold text-[#102916] dark:text-[#6ee7a0]">
              {doneOrders.length}
            </p>
            <p className="font-serif-ui text-[11px] font-medium text-[#1b3a1f] dark:text-[#93a89b]">
              selesai
            </p>
          </div>
        </div>

        <div className="rounded-2xl bg-gradient-to-r from-[#184f29] via-[#2b7040] to-[#87bd92] dark:from-[#083415] dark:via-[#135324] dark:to-[#1f502a] text-white p-5 flex items-center gap-4 shadow-sm">
          <div className="w-12 h-12 flex items-center justify-center shrink-0">
            <ThreeLeafSproutIcon className="w-12 h-12" />
          </div>
          <div className="min-w-0 flex-1">
            <h2 className="font-extrabold text-base leading-snug">
              Dukung Net Zero Waste
            </h2>
            <p className="text-xs text-white/95 mt-0.5 leading-relaxed">
              Setiap setoran membuat sampah Tembalang lebih terpilah.
            </p>
          </div>
        </div>

        {/* Opsi Pengiriman Bar (preserved) */}
        <div className="rounded-2xl bg-[#eef3ed] dark:bg-[#1b3121] border-2 border-[#0f5023]/60 dark:border-[#2d4d35] px-4 py-3 flex flex-wrap items-center justify-between gap-3">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-9 h-9 rounded-xl bg-white dark:bg-[#15211a] border border-[#0f5023]/40 flex items-center justify-center text-[#0f5023] dark:text-[#6ee7a0] shrink-0">
              <Truck className="w-4 h-4" />
            </div>
            <div className="min-w-0">
              <p className="text-xs font-extrabold text-[#102916] dark:text-white">
                Opsi Pengiriman
              </p>
              <p className="text-[11px] font-semibold text-[#3a5c3f] dark:text-[#93a89b] truncate">
                {formatDeliverySummary(user)}
              </p>
              {currentDelivery.catatan && (
                <p className="text-[11px] text-[#4b6e50] dark:text-[#8eb096] truncate">
                  {currentDelivery.catatan}
                </p>
              )}
            </div>
          </div>

          <button
            type="button"
            onClick={() => setActiveModal('pengiriman')}
            className="min-h-[38px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] text-white px-4 py-1.5 text-xs font-serif-ui font-medium transition-colors whitespace-nowrap shrink-0"
          >
            Atur Pengiriman
          </button>
        </div>
      </section>

      {/* Inline Pending Orders Section */}
      <section className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <h2 className="text-sm font-extrabold">Antrean verifikasi pembelian</h2>
          {doneOrders.length > 0 && (
            <button
              type="button"
              onClick={onOpenHistory}
              className="text-xs font-bold text-[#0f7a35] dark:text-[#6ee7a0] hover:underline"
            >
              Riwayat selesai
            </button>
          )}
        </div>

        {waitingOrders.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            {waitingOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                users={users}
                isCollectorView={false}
                onOpenReceipt={onOpenReceipt}
                onOpenVerify={(id) => setVerifyingOrderId(id)}
              />
            ))}
          </div>
        ) : (
          <div className="rounded-2xl bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] p-6 text-center text-xs text-[#5f7367] dark:text-[#93a89b]">
            Tidak ada pembelian yang perlu diverifikasi saat ini.
          </div>
        )}
      </section>

      {/* Modal: Kelola Harga matching mockup 0024 & 0025 */}
      <DrawerModal
        open={activeModal === 'kelola'}
        onClose={() => setActiveModal('none')}
        title="Kelola Harga"
        subtitle="Aktifkan jenis sampah yang akan diterima dan tetapkan harga beli per kg."
      >
        <div className="space-y-3.5 pt-1">
          {WASTE_CATEGORIES.map((cat, idx) => {
            const isChecked = enabledCats[idx] ?? false;
            return (
              <div
                key={cat.id}
                className="rounded-full bg-[#dcdfdc] dark:bg-[#1a2b1f] px-4 py-2.5 flex items-center justify-between gap-2"
              >
                <label className="flex items-center gap-2.5 cursor-pointer min-w-0">
                  <input
                    type="checkbox"
                    checked={isChecked}
                    onChange={(e) => {
                      const next = [...enabledCats];
                      next[idx] = e.target.checked;
                      setEnabledCats(next);
                    }}
                    className="w-4 h-4 accent-[#0f5023] rounded shrink-0"
                  />
                  <span className="font-serif-ui text-sm font-medium text-[#102916] dark:text-[#e8f3ec] truncate">
                    {cat.name}
                  </span>
                </label>

                <div className="flex items-center gap-1.5 shrink-0">
                  <input
                    type="number"
                    min="1"
                    step="100"
                    disabled={!isChecked}
                    aria-label={`Harga ${cat.name} per kg`}
                    value={priceInputs[idx] || ''}
                    onChange={(e) => {
                      const next = [...priceInputs];
                      next[idx] = e.target.value;
                      setPriceInputs(next);
                    }}
                    className="w-24 min-h-[34px] rounded-full border border-[#0f5023] bg-white/55 dark:bg-[#15211a] px-3 py-1 text-xs sm:text-sm font-serif-ui text-center text-[#102916] dark:text-white disabled:opacity-45 focus:outline-2 focus:outline-[#0f5023]"
                  />
                  <span className="font-serif-ui text-xs sm:text-sm font-medium text-[#102916] dark:text-[#e8f3ec]">
                    /kg
                  </span>
                </div>
              </div>
            );
          })}

          <div className="pt-4 flex justify-center">
            <button
              type="button"
              onClick={handleSaveKelola}
              className="w-64 min-h-[48px] rounded-full bg-[#7ca878] hover:bg-[#5e8f5b] text-[#102916] dark:text-white font-serif-ui text-base shadow-2xs transition-colors"
            >
              Simpan perubahan
            </button>
          </div>
        </div>
      </DrawerModal>

      {/* Modal: Opsi Pengiriman */}
      <DrawerModal
        open={activeModal === 'pengiriman'}
        onClose={() => setActiveModal('none')}
        title="Opsi Pengiriman"
        subtitle="Atur metode pengiriman yang tersedia untuk pengumpul serta tarif penjemputan."
        maxWidthClass="md:max-w-md"
      >
        <div className="space-y-3.5">
          <label className="rounded-2xl bg-[#e9f1e8] dark:bg-[#1a2b1f] border border-[#5f8f5b]/60 p-3.5 flex items-start gap-3 cursor-pointer">
            <input
              type="checkbox"
              checked={terimaAntar}
              onChange={(e) => setTerimaAntar(e.target.checked)}
              className="mt-1 w-4 h-4 accent-[#0f7a35] rounded shrink-0"
            />
            <div className="min-w-0 flex-1">
              <div className="flex items-center gap-2">
                <Footprints className="w-4 h-4 text-[#0f7a35] dark:text-[#6ee7a0]" />
                <span className="text-sm font-extrabold">
                  Antar Sendiri (Drop-off)
                </span>
              </div>
              <p className="text-xs opacity-80 mt-0.5">
                Pengumpul mengantar sampah langsung ke lokasi pengepul tanpa biaya ongkir.
              </p>
            </div>
          </label>

          <div className="rounded-2xl bg-[#e9f1e8] dark:bg-[#1a2b1f] border border-[#5f8f5b]/60 p-3.5 space-y-3">
            <label className="flex items-start gap-3 cursor-pointer">
              <input
                type="checkbox"
                checked={terimaJemput}
                onChange={(e) => setTerimaJemput(e.target.checked)}
                className="mt-1 w-4 h-4 accent-[#0f7a35] rounded shrink-0"
              />
              <div className="min-w-0 flex-1">
                <div className="flex items-center gap-2">
                  <Truck className="w-4 h-4 text-[#0f7a35] dark:text-[#6ee7a0]" />
                  <span className="text-sm font-extrabold">
                    Dijemput Kurir (Pick-up)
                  </span>
                </div>
                <p className="text-xs opacity-80 mt-0.5">
                  Pengepul menjemput sampah ke alamat pengumpul dengan tarif ongkir per transaksi.
                </p>
              </div>
            </label>

            <div className="pl-7 space-y-1">
              <label
                htmlFor="ongkir-jemput-input"
                className="block text-xs font-bold"
              >
                Tarif ongkir jemput (Rp)
              </label>
              <input
                id="ongkir-jemput-input"
                type="number"
                min="0"
                step="500"
                disabled={!terimaJemput}
                value={ongkirInput}
                onChange={(e) => setOngkirInput(e.target.value)}
                className="w-full min-h-[40px] rounded-full border border-[#4d7c49] bg-white dark:bg-[#15211a] px-4 py-1.5 text-sm font-mono-num disabled:opacity-45 focus:outline-2 focus:outline-[#0f7a35]"
              />
              <p className="text-[11px] opacity-75">
                Isi 0 untuk memberikan layanan gratis ongkir jemput.
              </p>
            </div>
          </div>

          <div>
            <label
              htmlFor="catatan-pengiriman-input"
              className="block text-xs font-bold mb-1.5"
            >
              Catatan / jadwal pengambilan (opsional)
            </label>
            <input
              id="catatan-pengiriman-input"
              type="text"
              value={catatanInput}
              onChange={(e) => setCatatanInput(e.target.value)}
              placeholder="Contoh: Senin–Sabtu 08.00–17.00 · Area Tembalang"
              className="w-full min-h-[42px] rounded-xl border border-[#4d7c49] bg-[#e9f1e8] dark:bg-[#15211a] px-3.5 py-2 text-xs sm:text-sm focus:outline-2 focus:outline-[#0f7a35]"
            />
          </div>

          <div className="pt-2 flex justify-center">
            <button
              type="button"
              onClick={handleSaveDelivery}
              className="w-60 min-h-[44px] rounded-full bg-[#4b8b42] hover:bg-[#3b7533] text-white font-extrabold text-sm transition-colors"
            >
              Simpan opsi pengiriman
            </button>
          </div>
        </div>
      </DrawerModal>

      {/* Modal: Verifikasi Pembelian (Figma Screenshot 4, Bottom Screen 3) */}
      <DrawerModal
        open={activeModal === 'verifikasi'}
        onClose={() => setActiveModal('none')}
        title="Verifikasi Pembelian"
        subtitle="Timbang sampah yang masuk, lalu terima atau tolak."
      >
        <div className="space-y-3">
          {waitingOrders.length > 0 ? (
            waitingOrders.map((order) => (
              <OrderCard
                key={order.id}
                order={order}
                users={users}
                isCollectorView={false}
                onOpenReceipt={onOpenReceipt}
                onOpenVerify={(id) => {
                  setActiveModal('none');
                  setVerifyingOrderId(id);
                }}
              />
            ))
          ) : (
            <p className="py-10 text-center text-sm opacity-75">
              Tidak ada pembelian yang perlu diverifikasi.
            </p>
          )}
        </div>
      </DrawerModal>

      {/* Modal: Verifikasi Sampah matching mockup 0022 & 0023 */}
      <DrawerModal
        open={!!verifyingOrder}
        onClose={() => setVerifyingOrderId(null)}
        title="Verifikasi Sampah"
        maxWidthClass="md:max-w-md"
      >
        {verifyingOrder && (
          <div className="space-y-4">
            <div className="font-serif-ui text-xs sm:text-sm text-[#102916] dark:text-[#a8c7af] space-y-0.5 px-1">
              <p className="font-semibold text-[#102916] dark:text-white">
                Dari {getUserDisplayName(users, verifyingOrder.by, verifyingOrder.byName)}
              </p>
              <p>
                {verifyingOrder.metode} · {verifyingOrder.tgl}
              </p>
              {verifyingOrder.alamat && (
                <p className="flex items-start gap-1.5 text-[#102916] dark:text-[#e8f3ec] pt-0.5">
                  <MapPin className="w-3.5 h-3.5 text-[#0f5023] dark:text-[#6ee7a0] shrink-0 mt-0.5" />
                  <span>{verifyingOrder.alamat}</span>
                </p>
              )}
            </div>

            <div className="rounded-3xl border border-[#0f5023] bg-[#98bd97] dark:bg-[#192b1f] p-4 space-y-3">
              <div>
                <p className="font-serif-ui text-lg font-medium text-[#102916] dark:text-white">
                  {verifyingOrder.jenis}
                </p>
                <p className="font-serif-ui text-xs text-[#193b1e] dark:text-[#a8c7af]">
                  Perkiraan Berat - {verifyingOrder.berat} kg
                </p>
              </div>

              <div>
                <label
                  htmlFor="weighed-input"
                  className="block font-serif-ui text-xs font-medium text-[#102916] dark:text-white mb-1"
                >
                  Berat aktual hasil timbang (kg)
                </label>
                <input
                  id="weighed-input"
                  type="number"
                  step="0.1"
                  min="0"
                  value={weighedKg}
                  onChange={(e) => setWeighedKg(e.target.value)}
                  className="w-full min-h-[40px] rounded-full border border-[#0f5023] bg-[#dcdfdc] dark:bg-[#15211a] px-4 py-1.5 text-sm font-serif-ui text-[#102916] dark:text-white focus:outline-2 focus:outline-[#0f5023]"
                />
              </div>

              <div className="rounded-full bg-[#dcdfdc] dark:bg-[#15211a] px-4 py-2 flex items-center justify-between font-serif-ui text-xs sm:text-sm text-[#102916] dark:text-[#e8f3ec]">
                <span>Harga Beli Sampah</span>
                <span>
                  {formatRupiah(
                    (parseFloat(weighedKg) || 0) * getOrderUnitPrice(verifyingOrder),
                  )}
                </span>
              </div>
            </div>

            <div className="space-y-2">
              <div className="rounded-full bg-[#dcdfdc] dark:bg-[#1a2b1f] px-4 py-2.5 flex items-center justify-between font-serif-ui text-sm text-[#102916] dark:text-white">
                <span>Dibayar ke pengumpul</span>
                <span className="font-semibold">
                  {formatRupiah(netPayForVerifying)}
                </span>
              </div>

              <div className="flex items-center justify-between px-2 text-[11px] font-semibold text-[#193b1e] dark:text-[#93a89b]">
                <span>Saldo Eco-Pay Anda</span>
                <span className="font-mono-num font-bold text-[#102916] dark:text-white">
                  {formatRupiah(user.saldo)}
                </span>
              </div>

              {insufficientBalance && (
                <div className="rounded-2xl bg-amber-50 dark:bg-amber-950/40 border border-amber-300 dark:border-amber-700 p-3 flex items-center justify-between gap-2 text-xs">
                  <p className="text-amber-900 dark:text-amber-200 font-semibold leading-snug">
                    Saldo Eco-Pay belum cukup untuk membayar setoran ini.
                  </p>
                  <button
                    type="button"
                    onClick={() => {
                      setVerifyingOrderId(null);
                      setActiveModal('isiSaldo');
                    }}
                    className="shrink-0 rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] text-white px-3 py-1.5 text-[11px] font-extrabold whitespace-nowrap"
                  >
                    Isi Saldo
                  </button>
                </div>
              )}
            </div>

            <div className="space-y-2.5 pt-1">
              <button
                type="button"
                disabled={insufficientBalance}
                onClick={handleApprove}
                className="w-full min-h-[46px] rounded-full bg-[#6d9d67] hover:bg-[#5c8d56] disabled:opacity-45 disabled:cursor-not-allowed text-[#102916] dark:text-white font-serif-ui text-base transition-colors"
              >
                Terima &amp; Bayar
              </button>
              <button
                type="button"
                onClick={handleReject}
                className="w-full min-h-[46px] rounded-full bg-[#c4564e] hover:bg-[#b04840] text-[#102916] dark:text-white font-serif-ui text-base transition-colors"
              >
                Tolak Sampah
              </button>
            </div>
          </div>
        )}
      </DrawerModal>

      {/* Modal: Isi Saldo Eco-Pay */}
      <DrawerModal
        open={activeModal === 'isiSaldo'}
        onClose={() => setActiveModal('none')}
        title="Isi Saldo Eco-Pay"
        subtitle="Tambah saldo untuk membayar setoran sampah pengumpul secara langsung."
        maxWidthClass="md:max-w-md"
      >
        <form onSubmit={handleConfirmTopup} className="space-y-4">
          <div className="rounded-2xl bg-[#e9f1e8] dark:bg-[#1a2b1f] border border-[#5f8f5b]/60 p-3.5 flex items-center justify-between gap-3">
            <div>
              <p className="text-[11px] font-semibold text-[#3a5c3f] dark:text-[#93a89b]">
                Saldo Eco-Pay saat ini
              </p>
              <p className="font-mono-num text-xl font-extrabold text-[#102916] dark:text-white mt-0.5">
                {formatRupiah(user.saldo)}
              </p>
            </div>
            <div className="w-10 h-10 rounded-xl bg-white dark:bg-[#15211a] border border-[#5f8f5b]/40 flex items-center justify-center text-[#0f7a35] dark:text-[#6ee7a0]">
              <Wallet className="w-5 h-5" />
            </div>
          </div>

          <div>
            <p className="text-xs font-bold mb-2">Pilih nominal cepat</p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2">
              {TOPUP_PRESETS.map((preset) => {
                const isSelected = Number(topupAmount) === preset;
                return (
                  <button
                    key={preset}
                    type="button"
                    onClick={() => setTopupAmount(String(preset))}
                    className={`min-h-[38px] rounded-full px-3 py-1.5 text-xs font-mono-num font-bold border transition-colors ${
                      isSelected
                        ? 'bg-[#4c8c5c] border-[#4c8c5c] text-white'
                        : 'bg-[#e9f1e8] dark:bg-[#1a2b1f] border-[#5f8f5b]/50 text-[#102916] dark:text-[#e8f3ec] hover:bg-white dark:hover:bg-[#233d29]'
                    }`}
                  >
                    {formatRupiah(preset)}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <label
              htmlFor="topup-amount-input"
              className="block text-xs font-bold mb-1.5"
            >
              Nominal isi saldo (Rp)
            </label>
            <input
              id="topup-amount-input"
              type="number"
              min="10000"
              max="100000000"
              step="5000"
              required
              value={topupAmount}
              onChange={(e) => setTopupAmount(e.target.value)}
              className="w-full min-h-[44px] rounded-full border border-[#4d7c49] bg-[#e9f1e8] dark:bg-[#15211a] px-4 py-2 text-sm font-mono-num font-bold focus:outline-2 focus:outline-[#0f7a35]"
            />
            <p className="text-[11px] opacity-75 mt-1 px-1">
              Minimal Rp10.000 · Maksimal Rp100.000.000 per isi saldo.
            </p>
          </div>

          <div>
            <label
              htmlFor="topup-method-select"
              className="block text-xs font-bold mb-1.5"
            >
              Metode pembayaran
            </label>
            <select
              id="topup-method-select"
              value={topupMethod}
              onChange={(e) => setTopupMethod(e.target.value)}
              className="w-full min-h-[44px] rounded-full border border-[#4d7c49] bg-[#e9f1e8] dark:bg-[#15211a] px-4 py-2 text-sm font-semibold focus:outline-2 focus:outline-[#0f7a35]"
            >
              {TOPUP_METHODS.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
          </div>

          <button
            type="submit"
            disabled={topupSubmitting}
            className="w-full min-h-[44px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] disabled:opacity-50 text-white font-extrabold text-sm transition-colors"
          >
            {topupSubmitting ? 'Memproses...' : 'Konfirmasi Isi Saldo'}
          </button>

          {topups.length > 0 && (
            <div className="pt-2 border-t border-[#d6ecd8] dark:border-[#243329] space-y-2">
              <p className="text-xs font-extrabold">Riwayat isi saldo terbaru</p>
              <div className="space-y-1.5 max-h-40 overflow-y-auto pr-0.5">
                {[...topups]
                  .reverse()
                  .slice(0, 6)
                  .map((item, idx) => (
                    <div
                      key={`${item.t}-${item.n}-${idx}`}
                      className="rounded-xl bg-[#e9f1e8] dark:bg-[#1a2b1f] px-3 py-2 flex items-center justify-between text-xs"
                    >
                      <div>
                        <p className="font-bold">{item.metode}</p>
                        <p className="text-[11px] opacity-75">{item.t}</p>
                      </div>
                      <span className="font-mono-num font-extrabold text-[#0f7a35] dark:text-[#6ee7a0]">
                        +{formatRupiah(item.n)}
                      </span>
                    </div>
                  ))}
              </div>
            </div>
          )}
        </form>
      </DrawerModal>

      {/* Modal: Buku Besar Digital matching mockup 0029 & 0030 */}
      <DrawerModal
        open={activeModal === 'buku'}
        onClose={() => setActiveModal('none')}
        title="Buku Besar Digital"
        subtitle={`${getDisplayName(user)} - saldo awal, isi saldo (top up), dan transaksi selesai dicatat otomatis.`}
        maxWidthClass="md:max-w-3xl"
      >
        <div className="space-y-4">
          <div className="flex flex-wrap gap-2">
            {(Object.keys(LEDGER_ACCOUNTS) as LedgerAccountKey[]).map((key) => (
              <button
                key={key}
                type="button"
                onClick={() => setLedgerTab(key)}
                className={`min-h-[38px] rounded-full px-4 py-1.5 font-serif-ui text-xs font-medium transition-colors whitespace-nowrap ${
                  ledgerTab === key
                    ? 'bg-[#0f5023] text-white'
                    : 'bg-white dark:bg-[#1a2b1f] border border-[#0f5023] text-[#102916] dark:text-[#e8f3ec]'
                }`}
              >
                {LEDGER_ACCOUNTS[key].name}
              </button>
            ))}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-2 text-xs px-1 font-serif-ui">
            <span className="font-bold text-sm text-[#102916] dark:text-white">
              {currentAccount.name}
            </span>
            <span className="opacity-85">
              Kode {currentAccount.code} · saldo normal{' '}
              {currentAccount.normal === 'D' ? 'debit' : 'kredit'}
            </span>
          </div>

          {computedRows.length > 0 ? (
            <div className="overflow-x-auto">
              <table className="w-full min-w-[620px] border-collapse font-serif-ui text-xs">
                <thead className="border-b border-[#0f5023]/30">
                  <tr>
                    <th className="py-2 px-2 text-left font-medium">Tanggal</th>
                    <th className="py-2 px-2 text-left font-medium">
                      No. Transaksi
                    </th>
                    <th className="py-2 px-2 text-left font-medium">No. Bukti</th>
                    <th className="py-2 px-2 text-left font-medium">
                      Keterangan
                    </th>
                    <th className="py-2 px-2 text-right font-medium">Debit</th>
                    <th className="py-2 px-2 text-right font-medium">Kredit</th>
                    <th className="py-2 px-2 text-right font-medium">Saldo</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-[#0f5023]/15">
                  {computedRows.map((row, idx) => (
                    <tr key={`${row.b}-${idx}`}>
                      <td className="py-2.5 px-2 whitespace-nowrap">{row.t}</td>
                      <td className="py-2.5 px-2 whitespace-nowrap">
                        {row.txNo}
                      </td>
                      <td className="py-2.5 px-2 whitespace-nowrap">{row.b}</td>
                      <td className="py-2.5 px-2">{row.k}</td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        {row.d ? formatRupiah(row.d) : '-'}
                      </td>
                      <td className="py-2.5 px-2 text-right whitespace-nowrap">
                        {row.c ? formatRupiah(row.c) : '-'}
                      </td>
                      <td className="py-2.5 px-2 text-right font-semibold whitespace-nowrap">
                        {formatRupiah(row.balance)}
                      </td>
                    </tr>
                  ))}
                </tbody>
                <tfoot className="font-bold border-t border-[#0f5023]/35">
                  <tr>
                    <td colSpan={4} className="py-2.5 px-2">
                      Total
                    </td>
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      {formatRupiah(sumDebit)}
                    </td>
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      {formatRupiah(sumCredit)}
                    </td>
                    <td className="py-2.5 px-2 text-right whitespace-nowrap">
                      {formatRupiah(runningBalance)}
                    </td>
                  </tr>
                </tfoot>
              </table>
            </div>
          ) : (
            <p className="py-8 text-center font-serif-ui text-sm opacity-75">
              Belum ada pencatatan. Transaksi yang sudah diterima akan masuk otomatis.
            </p>
          )}

          <div className="rounded-2xl bg-[#e9f1e8] dark:bg-[#1a2b1f] border border-[#4d7c49]/50 p-4 space-y-1.5 text-xs">
            <div className="flex justify-between">
              <span>Total debit semua akun</span>
              <span className="font-mono-num font-bold">
                {formatRupiah(ledgerData.allDebit)}
              </span>
            </div>
            <div className="flex justify-between">
              <span>Total kredit semua akun</span>
              <span className="font-mono-num font-bold">
                {formatRupiah(ledgerData.allCredit)}
              </span>
            </div>
            <div className="pt-1.5 flex items-center gap-1.5 font-bold">
              {isBalanced ? (
                <>
                  <CheckCircle2 className="w-3.5 h-3.5 text-[#0f7a35] dark:text-[#6ee7a0]" />
                  <span className="text-[#0f7a35] dark:text-[#6ee7a0]">Seimbang</span>
                </>
              ) : (
                <>
                  <AlertCircle className="w-3.5 h-3.5 text-[#c95b53]" />
                  <span className="text-[#c95b53]">Tidak seimbang</span>
                </>
              )}
            </div>
          </div>
        </div>
      </DrawerModal>
    </div>
  );
};
