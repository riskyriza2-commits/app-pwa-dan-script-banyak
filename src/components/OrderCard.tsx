import React from 'react';
import { Star, Receipt, MapPin } from 'lucide-react';
import type { Order, User } from '../types/ecoting';
import { formatRupiah, getUserDisplayName } from '../data/ecotingStore';

interface OrderCardProps {
  order: Order;
  users: User[];
  isCollectorView: boolean;
  variant?: 'default' | 'history';
  onOpenReceipt: (orderId: number) => void;
  onOpenRate?: (orderId: number) => void;
  onOpenVerify?: (orderId: number) => void;
  onOpenDetail?: (order: Order) => void;
}

export const OrderCard: React.FC<OrderCardProps> = ({
  order,
  users,
  isCollectorView,
  variant = 'default',
  onOpenReceipt,
  onOpenRate,
  onOpenVerify,
  onOpenDetail,
}) => {
  const counterpart = isCollectorView
    ? getUserDisplayName(users, order.to, order.toName)
    : `Dari ${getUserDisplayName(users, order.by, order.byName)}`;

  const statusBadge = () => {
    if (order.status === 'Selesai') {
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-[#92ca8e] text-[#102916] px-4 py-1 text-xs font-serif-ui font-medium shrink-0">
          selesai
        </span>
      );
    }
    if (order.status === 'Ditolak') {
      return (
        <span className="inline-flex items-center justify-center rounded-full bg-[#fbd5d2] text-[#8a1c16] px-4 py-1 text-xs font-serif-ui font-medium shrink-0">
          ditolak
        </span>
      );
    }
    return (
      <span className="inline-flex items-center justify-center rounded-full bg-[#e8d851] text-[#1f1c00] px-4 py-1 text-xs font-serif-ui font-medium shrink-0">
        Menunggu
      </span>
    );
  };

  const isHistoryCard = variant === 'history';

  return (
    <div
      className={
        isHistoryCard
          ? 'rounded-3xl bg-[#dcdfdc] dark:bg-[#1a291e] border border-[#0f5023]/15 dark:border-[#2e5237] p-4 transition-colors'
          : 'rounded-3xl bg-[#98bd97] dark:bg-[#192b1f] border border-[#0f5023] dark:border-[#2e5237] p-4 transition-colors'
      }
    >
      <div className="flex items-start justify-between gap-3">
        <div
          className={`min-w-0 flex-1 ${onOpenDetail ? 'cursor-pointer' : ''}`}
          onClick={() => onOpenDetail?.(order)}
        >
          <p className="font-bold text-sm sm:text-base text-[#102916] dark:text-[#e8f3ec] truncate">
            {isHistoryCard ? (
              <span className="font-serif-ui font-semibold">{counterpart}</span>
            ) : (
              <>
                {order.jenis} -{' '}
                <span className="font-mono-num">
                  {order.status === 'Selesai' && order.final
                    ? order.final
                    : order.berat}{' '}
                  kg
                </span>
              </>
            )}
          </p>

          {isHistoryCard ? (
            <>
              <p className="font-serif-ui text-[11px] text-[#3b4e3e] dark:text-[#9fc2a7] mt-0.5">
                {order.metode} - {order.tgl}
              </p>
              <p className="font-serif-ui text-xs text-[#102916] dark:text-[#e8f3ec] mt-2">
                {order.jenis} -{' '}
                <span className="font-mono-num">
                  {order.status === 'Selesai' && order.final
                    ? order.final
                    : order.berat}{' '}
                  kg
                </span>
              </p>
            </>
          ) : (
            <>
              <p className="font-serif-ui text-xs text-[#16361c] dark:text-[#a8c7af] mt-1">
                {counterpart}
              </p>
              <p className="font-serif-ui text-[11px] text-[#1c4022] dark:text-[#8eb096] mt-0.5">
                {order.metode} · {order.tgl}
              </p>
            </>
          )}

          {order.metode === 'Dijemput' && order.alamat && (
            <p className="text-[11px] text-[#1e4225] dark:text-[#a8c7af] mt-1 flex items-start gap-1">
              <MapPin className="w-3 h-3 shrink-0 mt-0.5 text-[#0f5023] dark:text-[#6ee7a0]" />
              <span className="line-clamp-2">{order.alamat}</span>
            </p>
          )}

          {!isHistoryCard && (
            <p className="font-serif-ui text-xs text-[#102916] dark:text-[#e8f3ec] mt-2">
              {order.status === 'Selesai' && order.total != null ? (
                <span className="font-mono-num font-bold">
                  Total {formatRupiah(order.total)}
                </span>
              ) : (
                <span>
                  Estimasi{' '}
                  <span className="font-mono-num font-semibold">
                    {formatRupiah(order.est)}
                  </span>
                </span>
              )}
            </p>
          )}
        </div>

        <div className="flex flex-col items-end gap-2 shrink-0">
          {statusBadge()}

          {!isCollectorView && order.status === 'Menunggu' && onOpenVerify && (
            <button
              type="button"
              onClick={() => onOpenVerify(order.id)}
              className="rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] text-white px-5 py-1.5 min-h-[34px] text-xs font-serif-ui font-medium transition-colors whitespace-nowrap"
            >
              Verifikasi
            </button>
          )}

          {order.status === 'Selesai' && (
            <div className="flex flex-col items-end gap-1.5">
              <button
                type="button"
                onClick={() => onOpenReceipt(order.id)}
                className={
                  isHistoryCard
                    ? 'inline-flex items-center gap-1 rounded-full bg-transparent border border-[#0f5023] text-[#102916] dark:text-[#e8f3ec] hover:bg-white/60 px-3.5 py-1 text-[11px] font-serif-ui font-medium transition-colors whitespace-nowrap'
                    : 'inline-flex items-center gap-1 rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] text-white px-3.5 py-1 text-[11px] font-semibold transition-colors whitespace-nowrap'
                }
              >
                {!isHistoryCard && <Receipt className="w-3 h-3" />}
                <span>{isHistoryCard ? 'lihat struk' : 'Struk'}</span>
              </button>

              {isCollectorView &&
                (order.rate ? (
                  <span className="inline-flex items-center gap-1 text-xs font-bold text-amber-700 dark:text-amber-300">
                    <Star className="w-3.5 h-3.5 fill-current" />
                    <span className="font-mono-num">{order.rate}/5</span>
                  </span>
                ) : (
                  onOpenRate && (
                    <button
                      type="button"
                      onClick={() => onOpenRate(order.id)}
                      className="inline-flex items-center gap-1 rounded-full bg-white/90 dark:bg-[#15211a] border border-[#0f5023] px-3 py-1 text-[11px] font-bold hover:bg-white transition-colors"
                    >
                      <Star className="w-3 h-3 text-amber-500" />
                      <span>Nilai</span>
                    </button>
                  )
                ))}
            </div>
          )}

          {isCollectorView && onOpenDetail && order.status === 'Menunggu' && (
            <button
              type="button"
              onClick={() => onOpenDetail(order)}
              className="rounded-full bg-white/90 dark:bg-[#15211a] border border-[#0f5023] px-3.5 py-1 text-[11px] font-bold text-[#102916] dark:text-[#e8f3ec]"
            >
              Detail
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

