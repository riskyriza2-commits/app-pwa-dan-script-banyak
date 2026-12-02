import React, { useEffect, useState } from 'react';
import {
  AlertTriangle,
  Building2,
  Check,
  CheckCircle2,
  Copy,
  CreditCard,
  Eye,
  EyeOff,
  KeyRound,
  LogOut,
  MapPin,
  Moon,
  Pencil,
  Phone,
  RotateCcw,
  Share2,
  ShieldCheck,
  Smartphone,
  Sun,
  User as UserIcon,
} from 'lucide-react';
import type { User } from '../types/ecoting';
import { BANK_OPTIONS, getDisplayName } from '../data/ecotingStore';
import { usePWAInstall } from '../hooks/usePWAInstall';
import { PWAInstallButton } from './PWAInstallButton';
import { DrawerModal } from './DrawerModal';

const TEMBALANG_AREA_CHIPS = [
  'Tembalang, Semarang',
  'Bulusan, Tembalang',
  'Pedalangan, Tembalang',
  'Ngesrep, Banyumanik',
] as const;

interface AccountViewProps {
  user: User;
  isCloudMode?: boolean;
  canResetPassword?: boolean;
  theme: 'light' | 'dark';
  onToggleTheme: () => void;
  onUpdateProfile: (updates: {
    nama: string;
    alamat: string;
    bank: string;
    rek: string;
    usaha?: string;
    phone?: string;
  }) => Promise<void>;
  onSendPasswordReset?: () => Promise<void>;
  onResetDemo: () => void;
  onLogout: () => void;
  onToast: (msg: string) => void;
}

export const AccountView: React.FC<AccountViewProps> = ({
  user,
  isCloudMode = false,
  canResetPassword = false,
  theme,
  onToggleTheme,
  onUpdateProfile,
  onSendPasswordReset,
  onResetDemo,
  onLogout,
  onToast,
}) => {
  const { isInstalled } = usePWAInstall();

  const [editProfileOpen, setEditProfileOpen] = useState(false);
  const [editBankOpen, setEditBankOpen] = useState(false);
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmLogout, setConfirmLogout] = useState(false);
  const [showFullRek, setShowFullRek] = useState(false);
  const [copiedRek, setCopiedRek] = useState(false);
  const [copiedShare, setCopiedShare] = useState(false);
  const [saving, setSaving] = useState(false);
  const [sendingReset, setSendingReset] = useState(false);

  // Edit profile form state
  const [namaInput, setNamaInput] = useState(user.nama);
  const [usahaInput, setUsahaInput] = useState(user.usaha || '');
  const [phoneInput, setPhoneInput] = useState(user.phone || '');
  const [alamatInput, setAlamatInput] = useState(user.alamat || '');

  // Edit bank form state
  const [bankInput, setBankInput] = useState(user.bank || BANK_OPTIONS[0]);
  const [rekInput, setRekInput] = useState(user.rek || '');

  useEffect(() => {
    if (editProfileOpen) {
      setNamaInput(user.nama);
      setUsahaInput(user.usaha || '');
      setPhoneInput(user.phone || '');
      setAlamatInput(user.alamat || '');
    }
  }, [editProfileOpen, user]);

  useEffect(() => {
    if (editBankOpen) {
      setBankInput(user.bank || BANK_OPTIONS[0]);
      setRekInput(user.rek || '');
    }
  }, [editBankOpen, user]);

  const maskedRek = (() => {
    const raw = user.rek || '';
    if (!raw) return 'Belum diisi';
    if (showFullRek || raw.length <= 4) return raw;
    return `${'•'.repeat(Math.max(4, raw.length - 4))}${raw.slice(-4)}`;
  })();

  const handleCopyRek = async () => {
    if (!user.rek) return;
    try {
      await navigator.clipboard.writeText(user.rek);
      setCopiedRek(true);
      onToast('Nomor rekening disalin');
      setTimeout(() => setCopiedRek(false), 2000);
    } catch {
      onToast('Gagal menyalin nomor rekening');
    }
  };

  const handleShareAppLink = async () => {
    try {
      await navigator.clipboard.writeText(window.location.origin);
      setCopiedShare(true);
      onToast('Link aplikasi ECO-TING disalin untuk dibagikan');
      setTimeout(() => setCopiedShare(false), 2500);
    } catch {
      onToast('Salin link aplikasi dari bilah alamat browser');
    }
  };

  const handleSaveProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const cleanNama = namaInput.trim();
    const cleanUsaha = usahaInput.trim();
    if (!cleanNama) {
      onToast('Isi nama lengkap terlebih dahulu');
      return;
    }
    if (user.role === 'pengepul' && !cleanUsaha) {
      onToast('Isi nama usaha / bank sampah');
      return;
    }

    setSaving(true);
    try {
      await onUpdateProfile({
        nama: cleanNama,
        alamat: alamatInput.trim() || 'Tembalang, Semarang',
        bank: user.bank || BANK_OPTIONS[0],
        rek: user.rek || '',
        usaha: user.role === 'pengepul' ? cleanUsaha : undefined,
        phone: phoneInput.trim(),
      });
      setEditProfileOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handleSaveBank = async (e: React.FormEvent) => {
    e.preventDefault();
    if (saving) return;

    const cleanRek = rekInput.replace(/[\s-]/g, '');
    if (!/^[0-9]{8,16}$/.test(cleanRek)) {
      onToast('Nomor rekening harus 8–16 digit angka');
      return;
    }

    setSaving(true);
    try {
      await onUpdateProfile({
        nama: user.nama,
        alamat: user.alamat || 'Tembalang, Semarang',
        bank: bankInput,
        rek: cleanRek,
        usaha: user.role === 'pengepul' ? user.usaha : undefined,
        phone: user.phone,
      });
      setEditBankOpen(false);
    } finally {
      setSaving(false);
    }
  };

  const handlePasswordReset = async () => {
    if (!onSendPasswordReset || sendingReset) return;
    setSendingReset(true);
    try {
      await onSendPasswordReset();
    } finally {
      setSendingReset(false);
    }
  };

  return (
    <div className="space-y-6">
      {/* Header Banner */}
      <section className="rounded-3xl bg-gradient-to-b from-[#3c7d4d] via-[#5ca06c] to-[#7cb889] dark:from-[#126825] dark:to-[#0d4619] text-white p-6 md:p-8 shadow-sm">
        <div className="flex flex-wrap items-center justify-between gap-4">
          <div className="flex items-center gap-4 min-w-0">
            <div className="w-16 h-16 rounded-full border-2 border-white bg-white/20 flex items-center justify-center text-2xl font-extrabold shrink-0 shadow-xs">
              {getDisplayName(user)[0]?.toUpperCase() || 'E'}
            </div>
            <div className="min-w-0">
              <div className="flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center rounded-full bg-white/20 px-2.5 py-0.5 text-[11px] font-bold">
                  {user.role === 'pengumpul' ? 'Akun Pengumpul' : 'Akun Pengepul'}
                </span>
                <span className="inline-flex items-center gap-1 text-[11px] text-emerald-50 font-semibold">
                  <ShieldCheck className="w-3.5 h-3.5" />
                  {isCloudMode ? 'Cloud Terverifikasi' : 'Mode Demo'}
                </span>
              </div>
              <h1 className="text-xl md:text-2xl font-extrabold truncate mt-1">
                {getDisplayName(user)}
              </h1>
              <p className="text-xs text-emerald-50/90 mt-0.5 truncate">
                {user.role === 'pengepul' && user.usaha
                  ? `Penanggung jawab: ${user.nama} · `
                  : ''}
                {user.email || user.phone || '-'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditProfileOpen(true)}
            className="min-h-[40px] rounded-full bg-white text-[#285e36] hover:bg-[#edf5ef] px-4 py-2 text-xs font-bold inline-flex items-center gap-1.5 shadow-xs transition-colors shrink-0"
          >
            <Pencil className="w-3.5 h-3.5" />
            <span>Edit Profil</span>
          </button>
        </div>
      </section>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        {/* Card 1: Pengaturan Profil & Alamat */}
        <section className="rounded-3xl bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-sm font-bold">
              <UserIcon className="w-4 h-4 text-[#4c8c5c] dark:text-[#7ecb94]" />
              <h2>Pengaturan Profil &amp; Alamat</h2>
            </div>
            <button
              type="button"
              onClick={() => setEditProfileOpen(true)}
              className="text-xs font-bold text-[#3c7d4d] dark:text-[#7ecb94] hover:underline inline-flex items-center gap-1"
            >
              <Pencil className="w-3 h-3" />
              <span>Ubah</span>
            </button>
          </div>

          <div className="rounded-2xl bg-[#f4f9f4] dark:bg-[#0c1510] border border-[#dce6dc] dark:border-[#243329] divide-y divide-[#dce6dc]/70 dark:divide-[#243329] text-xs">
            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-[#5f7367] dark:text-[#93a89b]">
                {user.role === 'pengepul' ? 'Penanggung Jawab' : 'Nama Lengkap'}
              </span>
              <span className="font-bold text-right truncate">{user.nama}</span>
            </div>

            {user.role === 'pengepul' && (
              <div className="px-4 py-3 flex items-center justify-between gap-3">
                <span className="text-[#5f7367] dark:text-[#93a89b] inline-flex items-center gap-1.5">
                  <Building2 className="w-3.5 h-3.5" />
                  <span>Nama Usaha</span>
                </span>
                <span className="font-bold text-right truncate">
                  {user.usaha || '-'}
                </span>
              </div>
            )}

            <div className="px-4 py-3 flex items-center justify-between gap-3">
              <span className="text-[#5f7367] dark:text-[#93a89b] inline-flex items-center gap-1.5">
                <Phone className="w-3.5 h-3.5" />
                <span>No. HP / WhatsApp</span>
              </span>
              <span className="font-mono-num font-semibold text-right">
                {user.phone || 'Belum diisi'}
              </span>
            </div>

            <div className="px-4 py-3 space-y-1">
              <div className="flex items-start justify-between gap-3">
                <span className="text-[#5f7367] dark:text-[#93a89b] inline-flex items-center gap-1.5 shrink-0">
                  <MapPin className="w-3.5 h-3.5" />
                  <span>Alamat Utama</span>
                </span>
                <span className="font-semibold text-right">
                  {user.alamat || 'Tembalang, Semarang'}
                </span>
              </div>
              <p className="text-[11px] text-[#5f7367] dark:text-[#93a89b]">
                {user.role === 'pengumpul'
                  ? 'Alamat ini otomatis terisi saat Anda memilih penjemputan sampah.'
                  : 'Alamat ini tampil sebagai lokasi area usaha Anda di direktori pengepul.'}
              </p>
            </div>
          </div>
        </section>

        {/* Card 2: Rekening & E-Wallet Pencairan */}
        <section className="rounded-3xl bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] p-5 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3.5">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-sm font-bold">
                <CreditCard className="w-4 h-4 text-[#4c8c5c] dark:text-[#7ecb94]" />
                <h2>Rekening &amp; E-Wallet</h2>
              </div>
              <button
                type="button"
                onClick={() => setEditBankOpen(true)}
                className="text-xs font-bold text-[#3c7d4d] dark:text-[#7ecb94] hover:underline inline-flex items-center gap-1"
              >
                <Pencil className="w-3 h-3" />
                <span>Ganti</span>
              </button>
            </div>

            <div className="rounded-2xl bg-[#f4f9f4] dark:bg-[#0c1510] border border-[#dce6dc] dark:border-[#243329] p-4 space-y-2.5">
              <div className="flex items-center justify-between gap-2">
                <div>
                  <p className="text-[11px] text-[#5f7367] dark:text-[#93a89b]">
                    Tujuan Pencairan / Rekening Terdaftar
                  </p>
                  <p className="text-base font-extrabold mt-0.5 text-[#102916] dark:text-white">
                    {user.bank || 'Belum dipilih'}
                  </p>
                </div>
                <div className="flex items-center gap-1.5">
                  <button
                    type="button"
                    onClick={() => setShowFullRek((v) => !v)}
                    aria-label={
                      showFullRek
                        ? 'Sembunyikan nomor rekening'
                        : 'Tampilkan nomor rekening'
                    }
                    className="w-9 h-9 rounded-full bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] flex items-center justify-center text-[#4c8c5c] dark:text-[#7ecb94] hover:border-[#4c8c5c] transition-colors"
                  >
                    {showFullRek ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                  {user.rek && (
                    <button
                      type="button"
                      onClick={() => void handleCopyRek()}
                      aria-label="Salin nomor rekening"
                      className="w-9 h-9 rounded-full bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] flex items-center justify-center text-[#4c8c5c] dark:text-[#7ecb94] hover:border-[#4c8c5c] transition-colors"
                    >
                      {copiedRek ? (
                        <Check className="w-4 h-4" />
                      ) : (
                        <Copy className="w-4 h-4" />
                      )}
                    </button>
                  )}
                </div>
              </div>
              <p className="font-mono-num text-sm font-bold tracking-wider text-[#285e36] dark:text-[#8be69c]">
                {maskedRek}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={() => setEditBankOpen(true)}
            className="w-full min-h-[42px] rounded-full border border-[#4c8c5c]/40 bg-[#edf5ef] dark:bg-[#163322] hover:bg-[#dfeee3] dark:hover:bg-[#1c402b] text-[#285e36] dark:text-[#8be69c] text-xs font-bold transition-colors"
          >
            Ganti Bank / Nomor Rekening
          </button>
        </section>

        {/* Card 3: Tampilan & Aplikasi PWA */}
        <section className="rounded-3xl bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] p-5 space-y-3.5">
          <div className="flex items-center justify-between gap-2">
            <div className="flex items-center gap-2.5 text-sm font-bold">
              <Smartphone className="w-4 h-4 text-[#4c8c5c] dark:text-[#7ecb94]" />
              <h2>Tampilan &amp; Aplikasi (PWA)</h2>
            </div>
            {isInstalled && (
              <span className="inline-flex items-center gap-1 text-xs font-semibold text-[#3c7d4d] dark:text-[#7ecb94]">
                <CheckCircle2 className="w-3.5 h-3.5" />
                <span>Terpasang</span>
              </span>
            )}
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            className="w-full min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] hover:border-[#4c8c5c] px-4 py-2.5 flex items-center justify-between text-sm font-semibold transition-colors"
          >
            <span className="flex items-center gap-2.5">
              {theme === 'dark' ? (
                <Moon className="w-4 h-4 text-emerald-400" />
              ) : (
                <Sun className="w-4 h-4 text-amber-500" />
              )}
              <span>{theme === 'dark' ? 'Mode Gelap aktif' : 'Mode Terang aktif'}</span>
            </span>
            <span className="text-xs font-bold text-[#3c7d4d] dark:text-[#7ecb94]">
              Ubah
            </span>
          </button>

          <p className="text-xs text-[#5f7367] dark:text-[#93a89b] leading-relaxed">
            {isInstalled
              ? 'ECO-TING berjalan dalam mode aplikasi penuh (standalone) tanpa bilah browser dan siap digunakan offline.'
              : 'Pasang ECO-TING ke layar utama Android, iPhone, atau PC agar terbuka seperti aplikasi pada umumnya.'}
          </p>

          <div className="flex flex-wrap items-center gap-2.5">
            {!isInstalled && (
              <PWAInstallButton
                variant="secondary"
                showFallback
                onInstalledToast={onToast}
              />
            )}
            <button
              type="button"
              onClick={() => void handleShareAppLink()}
              className="inline-flex items-center justify-center gap-2 rounded-full border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] hover:border-[#4c8c5c] px-4 py-2.5 min-h-[44px] text-xs font-semibold transition-colors"
            >
              {copiedShare ? (
                <>
                  <Check className="w-4 h-4 text-[#4c8c5c]" />
                  <span>Link Disalin</span>
                </>
              ) : (
                <>
                  <Share2 className="w-4 h-4 text-[#4c8c5c]" />
                  <span>Bagikan Link ECO-TING</span>
                </>
              )}
            </button>
          </div>
        </section>

        {/* Card 4: Keamanan & Sesi */}
        <section className="rounded-3xl bg-white dark:bg-[#15211a] border border-[#dce6dc] dark:border-[#243329] p-5 space-y-3.5 flex flex-col justify-between">
          <div className="space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2.5 text-sm font-bold">
                <ShieldCheck className="w-4 h-4 text-[#4c8c5c] dark:text-[#7ecb94]" />
                <h2>Keamanan &amp; Sesi</h2>
              </div>
              <span className="text-[11px] font-bold text-[#3c7d4d] dark:text-[#7ecb94]">
                {isCloudMode ? 'Sinkron Cloud Aktif' : 'Mode Demo Lokal'}
              </span>
            </div>

            <div className="rounded-2xl bg-[#f4f9f4] dark:bg-[#0c1510] border border-[#dce6dc] dark:border-[#243329] px-4 py-3 text-xs space-y-1">
              <p className="text-[#5f7367] dark:text-[#93a89b]">Email Terdaftar</p>
              <p className="font-semibold truncate">{user.email || '-'}</p>
            </div>

            {canResetPassword && onSendPasswordReset && (
              <button
                type="button"
                disabled={sendingReset}
                onClick={() => void handlePasswordReset()}
                className="w-full min-h-[42px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] hover:border-[#4c8c5c] px-4 py-2 text-xs font-semibold flex items-center justify-center gap-2 transition-colors disabled:opacity-60"
              >
                <KeyRound className="w-3.5 h-3.5 text-[#4c8c5c]" />
                <span>
                  {sendingReset
                    ? 'Mengirim link...'
                    : 'Ubah Kata Sandi (Kirim Link ke Email)'}
                </span>
              </button>
            )}
          </div>

          <div className={`grid grid-cols-1 ${isCloudMode ? '' : 'sm:grid-cols-2'} gap-3 pt-1`}>
            {!isCloudMode && (
              <button
                type="button"
                onClick={() => setConfirmReset(true)}
                className="min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-[#f4f9f4] dark:bg-[#0c1510] hover:bg-[#e7efe9] dark:hover:bg-[#1a2920] px-4 py-2.5 text-sm font-semibold flex items-center justify-center gap-2 transition-colors"
              >
                <RotateCcw className="w-4 h-4" />
                <span>Reset data demo</span>
              </button>
            )}
            <button
              type="button"
              onClick={() => setConfirmLogout(true)}
              className="min-h-[44px] rounded-full bg-[#c95b53] hover:bg-[#b04840] text-white px-4 py-2.5 text-sm font-bold flex items-center justify-center gap-2 transition-colors"
            >
              <LogOut className="w-4 h-4" />
              <span>Keluar</span>
            </button>
          </div>
        </section>
      </div>

      <p className="text-center text-xs text-[#5f7367] dark:text-[#93a89b] pt-2">
        ECO-TING · Kelompok 7 Kelas D · Aplikasi Bank Sampah Digital
      </p>

      {/* Modal: Edit Profil & Alamat */}
      <DrawerModal
        open={editProfileOpen}
        onClose={() => setEditProfileOpen(false)}
        title="Pengaturan Profil & Alamat"
        subtitle="Perbarui nama akun, nomor WhatsApp, dan alamat utama Anda."
        maxWidthClass="md:max-w-md"
      >
        <form onSubmit={handleSaveProfile} className="space-y-3.5 text-sm">
          <div>
            <label
              htmlFor="edit-nama-input"
              className="block text-xs font-bold mb-1.5"
            >
              {user.role === 'pengepul'
                ? 'Nama Penanggung Jawab'
                : 'Nama Lengkap'}
            </label>
            <input
              id="edit-nama-input"
              type="text"
              required
              maxLength={80}
              value={namaInput}
              onChange={(e) => setNamaInput(e.target.value)}
              placeholder="Masukkan nama Anda"
              className="w-full min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
            />
          </div>

          {user.role === 'pengepul' && (
            <div>
              <label
                htmlFor="edit-usaha-input"
                className="block text-xs font-bold mb-1.5"
              >
                Nama Usaha / Bank Sampah
              </label>
              <input
                id="edit-usaha-input"
                type="text"
                required
                maxLength={80}
                value={usahaInput}
                onChange={(e) => setUsahaInput(e.target.value)}
                placeholder="Contoh: Bank Sampah Tembalang"
                className="w-full min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
              />
            </div>
          )}

          <div>
            <label
              htmlFor="edit-phone-input"
              className="block text-xs font-bold mb-1.5"
            >
              Nomor HP / WhatsApp (opsional)
            </label>
            <input
              id="edit-phone-input"
              type="tel"
              maxLength={24}
              value={phoneInput}
              onChange={(e) => setPhoneInput(e.target.value)}
              placeholder="Contoh: 081234567890"
              className="w-full min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] px-4 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
            />
          </div>

          <div>
            <label
              htmlFor="edit-alamat-input"
              className="block text-xs font-bold mb-1.5"
            >
              {user.role === 'pengepul'
                ? 'Alamat / Area Layanan'
                : 'Alamat Utama (Kos / Rumah)'}
            </label>
            <textarea
              id="edit-alamat-input"
              rows={2}
              maxLength={200}
              value={alamatInput}
              onChange={(e) => setAlamatInput(e.target.value)}
              placeholder="Contoh: Jl. Sirojudin No. 12, Tembalang"
              className="w-full rounded-2xl border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] px-4 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
            />
            <div className="flex flex-wrap gap-1.5 mt-2">
              {TEMBALANG_AREA_CHIPS.map((area) => (
                <button
                  key={area}
                  type="button"
                  onClick={() => setAlamatInput(area)}
                  className="rounded-full bg-[#edf5ef] dark:bg-[#1a2b1f] hover:bg-[#dcecdf] px-2.5 py-1 text-[11px] font-semibold text-[#285e36] dark:text-[#8be69c] transition-colors"
                >
                  {area}
                </button>
              ))}
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 pt-2">
            <button
              type="button"
              onClick={() => setEditProfileOpen(false)}
              className="min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] font-semibold text-sm hover:bg-[#f3f7f4] dark:hover:bg-[#1a2920] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-full bg-[#4c8c5c] hover:bg-[#3d764b] disabled:opacity-60 text-white font-bold text-sm transition-colors"
            >
              {saving ? 'Menyimpan...' : 'Simpan Profil'}
            </button>
          </div>
        </form>
      </DrawerModal>

      {/* Modal: Ganti Rekening & E-Wallet */}
      <DrawerModal
        open={editBankOpen}
        onClose={() => setEditBankOpen(false)}
        title="Ganti Rekening / E-Wallet"
        subtitle="Pilih bank atau dompet digital untuk pencairan saldo Eco-Pay."
        maxWidthClass="md:max-w-md"
      >
        <form onSubmit={handleSaveBank} className="space-y-4 text-sm">
          <div>
            <p className="text-xs font-bold mb-2">Pilih Bank atau E-Wallet</p>
            <div className="grid grid-cols-4 gap-2">
              {BANK_OPTIONS.map((option) => {
                const selected = bankInput === option;
                return (
                  <button
                    key={option}
                    type="button"
                    onClick={() => setBankInput(option)}
                    className={`min-h-[40px] rounded-xl border text-xs font-bold transition-colors ${
                      selected
                        ? 'border-[#4c8c5c] bg-[#4c8c5c] text-white'
                        : 'border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] hover:border-[#4c8c5c]'
                    }`}
                  >
                    {option}
                  </button>
                );
              })}
            </div>
          </div>

          <div>
            <div className="flex items-center justify-between mb-1.5">
              <label htmlFor="edit-rek-input" className="text-xs font-bold">
                Nomor Rekening / No. {bankInput}
              </label>
              <span className="text-[11px] font-mono-num text-[#5f7367] dark:text-[#93a89b]">
                {rekInput.replace(/\D/g, '').length}/16 digit
              </span>
            </div>
            <input
              id="edit-rek-input"
              type="text"
              inputMode="numeric"
              required
              maxLength={16}
              value={rekInput}
              onChange={(e) => setRekInput(e.target.value.replace(/\D/g, ''))}
              placeholder="8–16 digit angka"
              className="w-full min-h-[46px] rounded-full border border-[#dce6dc] dark:border-[#243329] bg-white dark:bg-[#0c1510] px-5 py-2 text-sm font-mono-num font-bold tracking-wider focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
            />
          </div>

          <div className="grid grid-cols-2 gap-3 pt-1">
            <button
              type="button"
              onClick={() => setEditBankOpen(false)}
              className="min-h-[44px] rounded-full border border-[#dce6dc] dark:border-[#243329] font-semibold text-sm hover:bg-[#f3f7f4] dark:hover:bg-[#1a2920] transition-colors"
            >
              Batal
            </button>
            <button
              type="submit"
              disabled={saving}
              className="min-h-[44px] rounded-full bg-[#4c8c5c] hover:bg-[#3d764b] disabled:opacity-60 text-white font-bold text-sm transition-colors"
            >
              {saving ? 'Menyimpan...' : 'Simpan Rekening'}
            </button>
          </div>
        </form>
      </DrawerModal>

      {/* Modal: Konfirmasi Reset Demo */}
      <DrawerModal
        open={confirmReset}
        onClose={() => setConfirmReset(false)}
        title="Reset semua data demo?"
        subtitle="Seluruh setoran, saldo, dan perubahan harga akan kembali ke data awal."
        maxWidthClass="md:max-w-md"
      >
        <div className="rounded-xl bg-amber-50 dark:bg-amber-950/40 border border-amber-200 dark:border-amber-800/60 p-3.5 flex items-start gap-3 text-xs text-amber-900 dark:text-amber-200">
          <AlertTriangle className="w-4 h-4 shrink-0 mt-0.5" />
          <span>
            Tindakan ini akan menghapus riwayat transaksi lokal di perangkat Anda dan mengeluarkan sesi saat ini.
          </span>
        </div>
        <div className="grid grid-cols-2 gap-3 mt-4">
          <button
            type="button"
            onClick={() => setConfirmReset(false)}
            className="min-h-[44px] rounded-full border border-[#e1e9e3] dark:border-[#243329] font-semibold text-sm hover:bg-[#f3f7f4] dark:hover:bg-[#1a2920] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmReset(false);
              onResetDemo();
            }}
            className="min-h-[44px] rounded-full bg-[#d6453d] hover:bg-[#b8352e] text-white font-bold text-sm transition-colors"
          >
            Ya, Reset Data
          </button>
        </div>
      </DrawerModal>

      {/* Modal: Konfirmasi Keluar */}
      <DrawerModal
        open={confirmLogout}
        onClose={() => setConfirmLogout(false)}
        title="Keluar dari ECO-TING?"
        subtitle="Anda dapat masuk kembali kapan saja menggunakan akun terdaftar."
        maxWidthClass="md:max-w-md"
      >
        <div className="grid grid-cols-2 gap-3 mt-2">
          <button
            type="button"
            onClick={() => setConfirmLogout(false)}
            className="min-h-[44px] rounded-full border border-[#e1e9e3] dark:border-[#243329] font-semibold text-sm hover:bg-[#f3f7f4] dark:hover:bg-[#1a2920] transition-colors"
          >
            Batal
          </button>
          <button
            type="button"
            onClick={() => {
              setConfirmLogout(false);
              onLogout();
            }}
            className="min-h-[44px] rounded-full bg-[#c95b53] hover:bg-[#b04840] text-white font-bold text-sm transition-colors"
          >
            Ya, Keluar
          </button>
        </div>
      </DrawerModal>
    </div>
  );
};
