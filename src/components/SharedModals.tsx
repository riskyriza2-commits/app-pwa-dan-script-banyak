import React from 'react';
import { Star, ArrowDownLeft } from 'lucide-react';
import type { Order, User, Withdrawal } from '../types/ecoting';
import {
  formatRupiah,
  getOrderUnitPrice,
  getUserDisplayName,
  getUserOrders,
} from '../data/ecotingStore';
import { DrawerModal } from './DrawerModal';
import { OrderCard } from './OrderCard';
import { WasteIcon } from './WasteIcon';

interface HistoryModalProps {
  open: boolean;
  onClose: () => void;
  user: User;
  users: User[];
  orders: Order[];
  withdrawals: Withdrawal[];
  onOpenReceipt: (orderId: number) => void;
  onOpenRate: (orderId: number) => void;
  onOpenDetail?: (order: Order) => void;
}

export const HistoryModal: React.FC<HistoryModalProps> = ({
  open,
  onClose,
  user,
  users,
  orders,
  withdrawals,
  onOpenReceipt,
  onOpenRate,
  onOpenDetail,
}) => {
  const isCollector = user.role === 'pengumpul';
  const list = getUserOrders(orders, user).filter(
    (o) => isCollector || o.status === 'Selesai',
  );
  const myWithdrawals = withdrawals
    .filter((w) => w.u === user.id)
    .slice()
    .reverse();

  return (
    <DrawerModal
      open={open}
      onClose={onClose}
      title={isCollector ? 'Riwayat Transaksi' : 'Riwayat Pembelian'}
      subtitle={
        isCollector
          ? 'Seluruh setoran dan penarikan saldo'
          : 'Pembelian yang sudah selesai'
      }
    >
      <div className="space-y-3">
        {list.length > 0 ? (
          list.map((o) => (
            <OrderCard
              key={o.id}
              order={o}
              users={users}
              isCollectorView={isCollector}
              variant="history"
              onOpenReceipt={onOpenReceipt}
              onOpenRate={isCollector ? onOpenRate : undefined}
              onOpenDetail={onOpenDetail}
            />
          ))
        ) : (
          <div className="rounded-3xl bg-[#dcdfdc]/85 dark:bg-[#1a2b1f] p-8 text-center font-serif-ui text-sm font-medium text-[#244729] dark:text-[#9fc2a7]">
            {isCollector
              ? 'Belum ada transaksi setoran.'
              : 'Belum ada pembelian yang selesai.'}
          </div>
        )}

        {isCollector && myWithdrawals.length > 0 && (
          <div className="pt-3 border-t border-[#5f8f5b]/40">
            <h3 className="font-serif-ui text-sm font-bold mb-2.5">
              Penarikan saldo
            </h3>
            <div className="space-y-2">
              {myWithdrawals.map((w, idx) => (
                <div
                  key={`${w.t}-${idx}`}
                  className="flex items-center justify-between rounded-3xl bg-[#dcdfdc] dark:bg-[#1a2b1f] border border-[#0f5023]/20 px-4 py-2.5"
                >
                  <div className="flex items-center gap-2.5 text-xs">
                    <ArrowDownLeft className="w-4 h-4 text-[#0f5023] dark:text-[#6ee7a0]" />
                    <span className="font-serif-ui font-medium">
                      {w.m} · {w.t}
                    </span>
                  </div>
                  <span className="font-mono-num text-sm font-bold">
                    -{formatRupiah(w.n)}
                  </span>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </DrawerModal>
  );
};

interface OrderDetailModalProps {
  order: Order | null;
  users: User[];
  onClose: () => void;
  onOpenReceipt: (id: number) => void;
}

export const OrderDetailModal: React.FC<OrderDetailModalProps> = ({
  order,
  users,
  onClose,
  onOpenReceipt,
}) => {
  if (!order) return null;
  const code = `ET-${String(order.id).slice(-6)}`;
  const finalKg = order.final ?? order.berat;
  const estOrTotal = order.total ?? order.est;
  const unitPrice =
    finalKg > 0 ? estOrTotal / finalKg : getOrderUnitPrice(order);

  return (
    <DrawerModal
      open={!!order}
      onClose={onClose}
      title={`Detail ${code}`}
      headerStyle="white-bar"
      maxWidthClass="md:max-w-md"
    >
      <div className="space-y-4 pt-2">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-2.5">
            <WasteIcon
              categoryId={order.jid}
              className="w-5 h-5 text-[#0f5023] dark:text-[#6ee7a0]"
            />
            <span className="font-serif-ui text-lg font-medium text-[#102916] dark:text-white">
              {order.jenis}
            </span>
          </div>
          <span className="inline-flex items-center justify-center rounded-full bg-[#d4d8d4] dark:bg-[#1e3524] border border-[#0f5023] px-4 py-1 text-xs font-serif-ui font-medium text-[#102916] dark:text-[#e8f3ec]">
            {order.status}
          </span>
        </div>

        {/* Crisp white rectangular rows matching mockup 0013 */}
        <div className="space-y-2.5">
          <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
            <span>Jumlah</span>
            <span>{finalKg} kg</span>
          </div>
          <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
            <span>Harga per kg</span>
            <span>{formatRupiah(unitPrice)}</span>
          </div>
          <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
            <span>Total</span>
            <span className="font-semibold">{formatRupiah(estOrTotal)}</span>
          </div>
        </div>

        <div className="flex items-center justify-between gap-3 pt-1">
          <span className="font-serif-ui text-lg font-medium text-[#102916] dark:text-white">
            Biaya Lainnya
          </span>
          <span className="inline-flex items-center justify-center rounded-full bg-[#d4d8d4] dark:bg-[#1e3524] border border-[#0f5023] px-4 py-1 text-xs font-serif-ui font-medium text-[#102916] dark:text-[#e8f3ec]">
            {order.metode}
          </span>
        </div>

        <div className="space-y-2.5">
          <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between gap-3 font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
            <span>Pengepul</span>
            <span className="text-right">
              {getUserDisplayName(users, order.to, order.toName)}
            </span>
          </div>
          <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between gap-3 font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
            <span>Tanggal</span>
            <span>{order.tgl}</span>
          </div>
          {order.ongkir > 0 && (
            <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-center justify-between font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
              <span>Ongkos Kirim</span>
              <span>{formatRupiah(order.ongkir)}</span>
            </div>
          )}
          {order.metode === 'Dijemput' && order.alamat && (
            <div className="bg-white dark:bg-[#15211a] px-4 py-2.5 flex items-start justify-between gap-3 font-serif-ui text-sm text-[#102916] dark:text-[#e8f3ec]">
              <span className="shrink-0">Alamat Jemput</span>
              <span className="text-right">{order.alamat}</span>
            </div>
          )}
        </div>

        <div className="flex justify-center pt-2">
          {order.status === 'Selesai' ? (
            <button
              type="button"
              onClick={() => {
                onClose();
                onOpenReceipt(order.id);
              }}
              className="w-64 min-h-[46px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] text-white font-serif-ui text-base shadow-sm transition-colors"
            >
              Cetak Struk
            </button>
          ) : (
            <button
              type="button"
              onClick={onClose}
              className="w-64 min-h-[46px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] text-white font-serif-ui text-base shadow-sm transition-colors"
            >
              Tutup
            </button>
          )}
        </div>
      </div>
    </DrawerModal>
  );
};

interface ReceiptModalProps {
  order: Order | null;
  users: User[];
  onClose: () => void;
}

export const ReceiptModal: React.FC<ReceiptModalProps> = ({
  order,
  users,
  onClose,
}) => {
  if (!order) return null;
  const finalWeight = order.final ?? order.berat;
  const totalAmount = order.total ?? order.est;
  const unitPrice =
    finalWeight > 0 ? totalAmount / finalWeight : getOrderUnitPrice(order);
  const netReceived = totalAmount - order.ongkir;

  return (
    <DrawerModal
      open={!!order}
      onClose={onClose}
      title="Struk Digital"
      subtitle={`Bukti transaksi #ET-${String(order.id).slice(-6)}`}
      maxWidthClass="md:max-w-md"
    >
      <div className="rounded-3xl bg-white dark:bg-[#15211a] p-5 shadow-xs">
        <h3 className="font-serif-ui text-lg font-semibold text-[#102916] dark:text-white mb-3">
          Struk Digital
        </h3>

        <div className="rounded-2xl border border-dashed border-[#0f5023] dark:border-[#4c8856] p-4 space-y-2 text-xs sm:text-sm font-serif-ui text-[#102916] dark:text-[#e8f3ec]">
          <div className="flex justify-between gap-2">
            <span>No.</span>
            <span>ET-{String(order.id).slice(-6)}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Tanggal</span>
            <span>{order.tgl}</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Pengumpul</span>
            <span className="text-right">
              {getUserDisplayName(users, order.by, order.byName)}
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Pengepul</span>
            <span className="text-right">
              {getUserDisplayName(users, order.to, order.toName)}
            </span>
          </div>

          <div className="pt-1.5 flex justify-between gap-2">
            <span>Jenis - Berat</span>
            <span className="text-right">
              {order.jenis} - {finalWeight} kg
            </span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Harga/kg</span>
            <span>{formatRupiah(unitPrice)}/kg</span>
          </div>
          <div className="flex justify-between gap-2">
            <span>Ongkir</span>
            <span>
              {order.ongkir > 0 ? `-${formatRupiah(order.ongkir)}` : 'Rp0'}
            </span>
          </div>

          <div className="pt-2.5 border-t border-[#9fb0a0] dark:border-[#2e5237] flex justify-between items-center font-bold">
            <span>Diterima</span>
            <span className="text-base">{formatRupiah(netReceived)}</span>
          </div>
        </div>
      </div>

      <div className="flex justify-center mt-5">
        <button
          type="button"
          onClick={onClose}
          className="w-64 min-h-[46px] rounded-full bg-white dark:bg-[#1a2b1f] text-[#102916] dark:text-white font-serif-ui text-base shadow-xs hover:opacity-90 transition-opacity"
        >
          Tutup
        </button>
      </div>
    </DrawerModal>
  );
};

interface RatingModalProps {
  order: Order | null;
  users: User[];
  onRate: (orderId: number, rating: number) => void;
  onClose: () => void;
}

export const RatingModal: React.FC<RatingModalProps> = ({
  order,
  users,
  onRate,
  onClose,
}) => {
  if (!order) return null;

  return (
    <DrawerModal
      open={!!order}
      onClose={onClose}
      title="Beri Nilai Pengepul"
      subtitle={`Bagaimana pelayanan dan timbangan dari ${getUserDisplayName(users, order.to, order.toName)}?`}
      maxWidthClass="md:max-w-md"
    >
      <div className="grid grid-cols-5 gap-2 py-3">
        {[1, 2, 3, 4, 5].map((num) => (
          <button
            key={num}
            type="button"
            onClick={() => onRate(order.id, num)}
            aria-label={`${num} bintang`}
            className="min-h-[56px] rounded-2xl border border-[#4d7c49] bg-[#e9f1e8] dark:bg-[#1a2b1f] hover:bg-white flex flex-col items-center justify-center gap-1 transition-colors"
          >
            <Star className="w-5 h-5 text-amber-500 fill-amber-400" />
            <span className="font-mono-num text-xs font-bold">{num}</span>
          </button>
        ))}
      </div>
    </DrawerModal>
  );
};
