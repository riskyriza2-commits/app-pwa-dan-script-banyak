import React, { useEffect, useState } from 'react';
import type { User as FirebaseUser } from 'firebase/auth';
import {
  ArrowLeft,
  Eye,
  EyeOff,
  LogOut,
  Mail,
  MailCheck,
  Phone,
  RefreshCw,
  User as UserIcon,
} from 'lucide-react';
import type { Role, User } from '../types/ecoting';
import { BANK_OPTIONS } from '../data/ecotingStore';
import { PWAInstallButton } from './PWAInstallButton';

interface AuthViewProps {
  users: User[];
  pendingFirebaseUser: FirebaseUser | null;
  needsEmailVerification?: boolean;
  authBusy?: boolean;
  phoneOtpSent?: boolean;
  phoneTarget?: string;
  onGoogleSignIn: () => Promise<void>;
  onFacebookSignIn: () => Promise<void>;
  onEmailSignIn: (email: string, password: string) => Promise<void>;
  onEmailSignUp: (email: string, password: string) => Promise<void>;
  onResetPassword: (email: string) => Promise<void>;
  onResendEmailVerification: () => Promise<void>;
  onCheckEmailVerification: () => Promise<void>;
  onSendPhoneOtp: (rawPhone: string, recaptchaContainerId: string) => Promise<void>;
  onVerifyPhoneOtp: (otpCode: string) => Promise<void>;
  onCancelPhoneOtp: () => void;
  onCancelGoogleOnboarding: () => Promise<void>;
  onCompleteGoogleRegistration: (profile: {
    role: Role;
    nama: string;
    alamat: string;
    email?: string;
    bank: string;
    rek: string;
    usaha?: string;
  }) => Promise<void>;
  onDemoLogin: (userId: string) => void;
  onToast: (msg: string) => void;
}

type AuthScreen = 'splash' | 'auth' | 'role' | 'signup';
type AuthTab = 'signin' | 'signup';
type SubMethod = 'providers' | 'phone' | 'email';

const RECAPTCHA_CONTAINER_ID = 'ecoting-phone-recaptcha';

export const AuthView: React.FC<AuthViewProps> = ({
  users,
  pendingFirebaseUser,
  needsEmailVerification = false,
  authBusy = false,
  phoneOtpSent = false,
  phoneTarget = '',
  onGoogleSignIn,
  onFacebookSignIn,
  onEmailSignIn,
  onEmailSignUp,
  onResetPassword,
  onResendEmailVerification,
  onCheckEmailVerification,
  onSendPhoneOtp,
  onVerifyPhoneOtp,
  onCancelPhoneOtp,
  onCancelGoogleOnboarding,
  onCompleteGoogleRegistration,
  onDemoLogin,
  onToast,
}) => {
  const [screen, setScreen] = useState<AuthScreen>('splash');
  const [authTab, setAuthTab] = useState<AuthTab>('signin');
  const [subMethod, setSubMethod] = useState<SubMethod>('providers');
  const [rolePreselected, setRolePreselected] = useState(false);

  // Phone OTP inputs
  const [phoneInput, setPhoneInput] = useState('');
  const [otpInput, setOtpInput] = useState('');

  // Email / Password inputs
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authConfirmPassword, setAuthConfirmPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);

  // Onboarding profile inputs
  const [role, setRole] = useState<Role>('pengumpul');
  const [nama, setNama] = useState('');
  const [emailInput, setEmailInput] = useState('');
  const [alamat, setAlamat] = useState('');
  const [usaha, setUsaha] = useState('');
  const [bank, setBank] = useState<string>(BANK_OPTIONS[0]);
  const [rek, setRek] = useState('');
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    if (pendingFirebaseUser) {
      setNama((prev) => prev || pendingFirebaseUser.displayName || '');
      setEmailInput((prev) => pendingFirebaseUser.email || prev);
      if (!needsEmailVerification) {
        setScreen((prev) => {
          if (prev === 'splash' || prev === 'auth') {
            return rolePreselected ? 'signup' : 'role';
          }
          return prev;
        });
      }
    } else if (screen === 'role' || screen === 'signup') {
      setScreen('auth');
    }
  }, [pendingFirebaseUser, needsEmailVerification, rolePreselected, screen]);

  const openAuthTab = (targetTab: AuthTab) => {
    setAuthTab(targetTab);
    setSubMethod('providers');
    setOtpInput('');
    onCancelPhoneOtp();
    if (targetTab === 'signup') {
      setRolePreselected(true);
    } else {
      setRolePreselected(false);
    }
    setScreen('auth');
  };

  const handleDemoLogin = (targetRole: Role) => {
    const demoEmail =
      targetRole === 'pengumpul' ? 'mahasiswa@demo.id' : 'pengepul@demo.id';
    const found = users.find(
      (u) => u.email === demoEmail && u.role === targetRole,
    );
    if (found) {
      onDemoLogin(found.id);
    }
  };

  const handleSendOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    await onSendPhoneOtp(phoneInput, RECAPTCHA_CONTAINER_ID);
  };

  const handleVerifyOtpSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    await onVerifyPhoneOtp(otpInput);
  };

  const handleEmailSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (authBusy) return;
    if (authTab === 'signin') {
      await onEmailSignIn(authEmail, authPassword);
    } else {
      if (authPassword !== authConfirmPassword) {
        onToast('Konfirmasi kata sandi tidak cocok');
        return;
      }
      await onEmailSignUp(authEmail, authPassword);
    }
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!pendingFirebaseUser || submitting) return;

    const cleanName = nama.trim().slice(0, 80);
    const cleanEmail = (pendingFirebaseUser.email || emailInput)
      .trim()
      .slice(0, 120);
    const cleanAlamat = (alamat.trim() || 'Tembalang, Semarang').slice(0, 200);
    const cleanUsaha = usaha.trim().slice(0, 80);
    const cleanRek = rek.replace(/[\s-]/g, '');

    if (!cleanName) {
      onToast('Isi nama lengkap Anda');
      return;
    }
    if (role === 'pengepul' && !cleanUsaha) {
      onToast('Isi nama usaha / bank sampah');
      return;
    }
    if (!cleanEmail || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(cleanEmail)) {
      onToast('Isi alamat email aktif yang valid');
      return;
    }
    if (!/^[0-9]{8,16}$/.test(cleanRek)) {
      onToast('Nomor rekening harus 8–16 angka');
      return;
    }

    setSubmitting(true);
    try {
      await onCompleteGoogleRegistration({
        role,
        nama: cleanName,
        alamat: cleanAlamat,
        email: cleanEmail,
        bank: bank.slice(0, 40),
        rek: cleanRek,
        usaha: role === 'pengepul' ? cleanUsaha : undefined,
      });
    } finally {
      setSubmitting(false);
    }
  };

  const providerLabel =
    pendingFirebaseUser?.email ||
    pendingFirebaseUser?.phoneNumber ||
    'Akun terhubung';

  return (
    <div className="min-h-screen relative overflow-hidden bg-white dark:bg-[#0c1510] text-[#102b18] dark:text-[#e8f3ec] flex flex-col">
      {/* Top soft green strip + misty sage aura */}
      <div className="h-3 bg-[#4c8c5c] dark:bg-[#235c33] w-full shrink-0" />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute top-3 inset-x-0 h-44 bg-gradient-to-b from-[#a8d5b0]/45 via-[#d6ebd9]/20 to-transparent dark:from-[#1b6b2d]/40 dark:via-[#12451e]/15"
      />
      <div
        aria-hidden="true"
        className="pointer-events-none absolute bottom-0 inset-x-0 h-48 bg-gradient-to-t from-[#a8d5b0]/55 via-[#d6ebd9]/20 to-transparent dark:from-[#1b6b2d]/40 dark:via-[#12451e]/15"
      />

      {/* Top Bar */}
      <header className="relative z-10 w-full max-w-md md:max-w-lg mx-auto px-5 pt-4 flex items-center justify-between gap-3">
        {pendingFirebaseUser ? (
          <button
            type="button"
            onClick={() => {
              if (!needsEmailVerification && screen === 'signup') {
                setScreen('role');
              } else {
                void onCancelGoogleOnboarding();
              }
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#0f5023] dark:text-[#8be69c] hover:opacity-80"
          >
            {!needsEmailVerification && screen === 'signup' ? (
              <>
                <ArrowLeft className="w-4 h-4" />
                <span>Ubah Peran</span>
              </>
            ) : (
              <>
                <LogOut className="w-4 h-4" />
                <span>Ganti Akun</span>
              </>
            )}
          </button>
        ) : screen !== 'splash' ? (
          <button
            type="button"
            onClick={() => {
              if (subMethod !== 'providers') {
                setSubMethod('providers');
                setOtpInput('');
                onCancelPhoneOtp();
              } else {
                setScreen('splash');
              }
            }}
            className="min-h-[40px] inline-flex items-center gap-1.5 text-xs font-bold text-[#0f5023] dark:text-[#8be69c] hover:opacity-80"
          >
            <ArrowLeft className="w-4 h-4" />
            <span>{subMethod !== 'providers' ? 'Pilih Metode Lain' : 'Kembali'}</span>
          </button>
        ) : (
          <span className="text-xs font-bold text-[#144522] dark:text-[#8be69c]">
            Tembalang · Bank Sampah Digital
          </span>
        )}
        <PWAInstallButton variant="compact" onInstalledToast={onToast} />
      </header>

      {/* Main Centered Mobile/Tablet Frame */}
      <main className="relative z-10 flex-1 w-full max-w-md mx-auto px-6 py-6 flex flex-col justify-center">
        {/* SCREEN 1: SPLASH WITH CLEAR SIGN IN & SIGN UP CHOICES */}
        {screen === 'splash' && !pendingFirebaseUser && (
          <div className="relative flex flex-col items-center text-center space-y-6 py-6">
            <svg
              aria-hidden="true"
              viewBox="0 0 60 60"
              className="pointer-events-none absolute -top-2 left-6 w-12 h-12 text-[#6ea66b] opacity-80 -rotate-12"
              fill="currentColor"
            >
              <path d="M10 48C14 22 32 10 52 8c-2 20-16 38-42 40Z" />
            </svg>
            <svg
              aria-hidden="true"
              viewBox="0 0 60 60"
              className="pointer-events-none absolute top-4 right-2 w-14 h-14 text-[#5a9458] opacity-85 rotate-12"
              fill="currentColor"
            >
              <path d="M10 48C14 22 32 10 52 8c-2 20-16 38-42 40Z" />
            </svg>

            <div className="w-44 h-44 rounded-3xl bg-white/95 p-3 shadow-sm border border-[#d6ecd8] flex items-center justify-center">
              <img
                src="/ecoting-logo.png"
                alt="Logo ECO-TING"
                className="w-full h-full object-contain"
              />
            </div>

            <div className="space-y-1.5">
              <h1 className="text-3xl font-extrabold tracking-tight text-[#1e4b0c] dark:text-white">
                ECO-TING
              </h1>
              <p className="text-xs text-[#3b5d44] dark:text-[#9fc2a7] max-w-xs mx-auto">
                Setor sampah terpilah, transaksi real-time pengumpul &amp; pengepul, serta buku besar digital otomatis.
              </p>
            </div>

            <div className="w-full max-w-[260px] space-y-3 pt-1">
              <button
                type="button"
                onClick={() => openAuthTab('signin')}
                className="w-full min-h-[48px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] text-white font-serif-ui font-medium text-base tracking-wide shadow-md transition-all active:scale-[0.98]"
              >
                Sign In (Masuk)
              </button>
              <button
                type="button"
                onClick={() => openAuthTab('signup')}
                className="w-full min-h-[48px] rounded-full border-2 border-[#4c8c5c] bg-white/95 dark:bg-[#15211a] hover:bg-[#edf5ef] dark:hover:bg-[#1c3824] text-[#285e36] dark:text-[#8be69c] font-serif-ui font-medium text-base tracking-wide transition-all active:scale-[0.98]"
              >
                Sign Up (Daftar Baru)
              </button>
              <p className="text-[11px] text-[#4c6b53] dark:text-[#93a89b]">
                Pilih <strong>Sign In</strong> jika sudah punya akun, atau <strong>Sign Up</strong> untuk pengguna baru.
              </p>
            </div>
          </div>
        )}

        {/* SCREEN 2: AUTH SCREEN WITH SIGN IN / SIGN UP TABS */}
        {screen === 'auth' && !pendingFirebaseUser && (
          <div className="flex flex-col items-center space-y-4 py-2">
            {/* Dual-leaf illustration */}
            <svg
              viewBox="0 0 120 110"
              className="w-24 h-20"
              aria-hidden="true"
            >
              <path
                d="M52 88 C28 74 18 46 28 18 C48 32 58 58 52 88 Z"
                fill="#76b82a"
              />
              <path
                d="M50 84 C38 62 34 42 32 24"
                stroke="#ffffff"
                strokeWidth="2.5"
                strokeLinecap="round"
                fill="none"
              />
              <path
                d="M56 96 C54 62 72 30 98 10 C110 42 96 76 56 96 Z"
                fill="#4a7d31"
              />
              <path
                d="M59 90 C70 66 82 46 94 22"
                stroke="#ffffff"
                strokeWidth="2.8"
                strokeLinecap="round"
                fill="none"
              />
            </svg>

            {/* Sign In / Sign Up Segmented Menu */}
            <div
              role="tablist"
              aria-label="Pilih masuk atau daftar"
              className="w-full rounded-full border-2 border-[#4c8c5c] bg-[#edf5ef] dark:bg-[#142318] p-1 grid grid-cols-2 gap-1"
            >
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signin'}
                onClick={() => openAuthTab('signin')}
                className={`min-h-[40px] rounded-full font-serif-ui text-sm font-medium transition-all ${
                  authTab === 'signin'
                    ? 'bg-[#4c8c5c] text-white shadow-xs'
                    : 'text-[#1e4b29] dark:text-[#9fc2a7] hover:bg-white/60 dark:hover:bg-[#1c3222]'
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                role="tab"
                aria-selected={authTab === 'signup'}
                onClick={() => openAuthTab('signup')}
                className={`min-h-[40px] rounded-full font-serif-ui text-sm font-medium transition-all ${
                  authTab === 'signup'
                    ? 'bg-[#4c8c5c] text-white shadow-xs'
                    : 'text-[#1e4b29] dark:text-[#9fc2a7] hover:bg-white/60 dark:hover:bg-[#1c3222]'
                }`}
              >
                Sign Up
              </button>
            </div>

            <div className="text-center space-y-1">
              <h2 className="font-serif-ui text-xl font-semibold text-[#0f5023] dark:text-white">
                {authTab === 'signin' ? 'Masuk ke Akun Anda' : 'Daftar Akun Baru'}
              </h2>
              <p className="text-xs text-[#3b5d44] dark:text-[#9fc2a7] max-w-xs">
                {authTab === 'signin'
                  ? 'Sudah memiliki akun ECO-TING? Pilih metode masuk Anda di bawah ini.'
                  : 'Belum punya akun? Pilih peran Anda terlebih dahulu lalu lanjutkan pendaftaran.'}
              </p>
            </div>

            {/* Role pre-selection shown prominently on Sign Up tab */}
            {authTab === 'signup' && (
              <div className="w-full space-y-1.5">
                <p className="text-[11px] font-bold text-[#285e36] dark:text-[#8be69c] px-1">
                  Saya ingin mendaftar sebagai:
                </p>
                <div className="grid grid-cols-2 gap-2">
                  <button
                    type="button"
                    onClick={() => {
                      setRole('pengumpul');
                      setRolePreselected(true);
                    }}
                    className={`min-h-[42px] rounded-full border-2 font-serif-ui text-xs font-medium transition-colors ${
                      role === 'pengumpul'
                        ? 'border-[#4c8c5c] bg-[#4c8c5c] text-white'
                        : 'border-[#4c8c5c]/50 bg-white dark:bg-[#15211a] text-[#102b18] dark:text-white'
                    }`}
                  >
                    Pengumpul (Mahasiswa)
                  </button>
                  <button
                    type="button"
                    onClick={() => {
                      setRole('pengepul');
                      setRolePreselected(true);
                    }}
                    className={`min-h-[42px] rounded-full border-2 font-serif-ui text-xs font-medium transition-colors ${
                      role === 'pengepul'
                        ? 'border-[#4c8c5c] bg-[#4c8c5c] text-white'
                        : 'border-[#4c8c5c]/50 bg-white dark:bg-[#15211a] text-[#102b18] dark:text-white'
                    }`}
                  >
                    Pengepul (Mitra)
                  </button>
                </div>
              </div>
            )}

            {/* Auth Methods */}
            {subMethod === 'providers' && (
              <div className="w-full space-y-2.5">
                {/* Email & Password */}
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => setSubMethod('email')}
                  className="w-full min-h-[46px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] px-5 py-2.5 flex items-center justify-center gap-3 font-serif-ui text-sm font-medium text-white shadow-sm transition-colors disabled:opacity-60"
                >
                  <Mail className="w-4 h-4 shrink-0" />
                  <span>
                    {authTab === 'signin'
                      ? 'Sign In dengan Email'
                      : 'Sign Up dengan Email'}
                  </span>
                </button>

                {/* Google */}
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onGoogleSignIn()}
                  className="w-full min-h-[46px] rounded-full border-2 border-[#0f5023] dark:border-[#4b9955] bg-white dark:bg-[#15211a] hover:bg-[#e9f7eb] dark:hover:bg-[#1c3824] px-5 py-2.5 flex items-center justify-center gap-3 font-serif-ui text-sm font-medium text-[#102b18] dark:text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <path
                      fill="#4285F4"
                      d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 24c3.3 0 6.08-1.09 8.1-2.96l-3.88-3.05c-1.09.73-2.48 1.16-4.22 1.16-3.24 0-5.99-2.19-6.97-5.13H1.04v3.14C3.05 21.15 7.21 24 12 24Z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.03 14.02A7.19 7.19 0 0 1 4.65 12c0-.7.13-1.38.38-2.02V6.84H1.04A11.98 11.98 0 0 0 0 12c0 1.94.46 3.77 1.04 5.16l3.99-3.14Z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 4.75c1.8 0 3.41.62 4.68 1.84l3.51-3.51C18.07 1.19 15.3 0 12 0 7.21 0 3.05 2.85 1.04 6.84l3.99 3.14c.98-2.94 3.73-5.23 6.97-5.23Z"
                    />
                  </svg>
                  <span>
                    {authBusy
                      ? 'Menghubungkan...'
                      : authTab === 'signin'
                        ? 'Sign In dengan Google'
                        : 'Sign Up dengan Google'}
                  </span>
                </button>

                {/* Facebook */}
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => void onFacebookSignIn()}
                  className="w-full min-h-[46px] rounded-full border-2 border-[#0f5023] dark:border-[#4b9955] bg-white dark:bg-[#15211a] hover:bg-[#eef5ff] dark:hover:bg-[#16273d] px-5 py-2.5 flex items-center justify-center gap-3 font-serif-ui text-sm font-medium text-[#102b18] dark:text-white shadow-xs transition-colors disabled:opacity-60"
                >
                  <svg viewBox="0 0 24 24" className="w-5 h-5 shrink-0" aria-hidden="true">
                    <path
                      fill="#1877F2"
                      d="M24 12.073C24 5.405 18.627 0 12 0S0 5.405 0 12.073C0 18.1 4.388 23.094 10.125 24v-8.437H7.078v-3.49h3.047V9.41c0-3.025 1.792-4.697 4.533-4.697 1.312 0 2.686.236 2.686.236v2.97h-1.513c-1.491 0-1.956.93-1.956 1.886v2.268h3.328l-.532 3.49h-2.796V24C19.612 23.094 24 18.1 24 12.073Z"
                    />
                  </svg>
                  <span>
                    {authTab === 'signin'
                      ? 'Sign In dengan Facebook'
                      : 'Sign Up dengan Facebook'}
                  </span>
                </button>

                {/* Phone OTP */}
                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => setSubMethod('phone')}
                  className="w-full min-h-[46px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] px-5 py-2.5 flex items-center justify-center gap-3 font-serif-ui text-sm font-medium text-white shadow-sm transition-colors disabled:opacity-60"
                >
                  <Phone className="w-4 h-4 shrink-0" />
                  <span>
                    {authTab === 'signin'
                      ? 'Sign In dengan Nomor HP (OTP)'
                      : 'Sign Up dengan Nomor HP (OTP)'}
                  </span>
                </button>
              </div>
            )}

            {/* Email & Password Form */}
            {subMethod === 'email' && (
              <form onSubmit={handleEmailSubmit} className="w-full space-y-3">
                <div>
                  <label
                    htmlFor="auth-email-input"
                    className="block text-xs font-bold mb-1 px-1"
                  >
                    Alamat Email
                  </label>
                  <input
                    id="auth-email-input"
                    type="email"
                    required
                    autoComplete="email"
                    value={authEmail}
                    onChange={(e) => setAuthEmail(e.target.value)}
                    placeholder="nama@email.com"
                    className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white dark:bg-[#15211a] px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                  />
                </div>

                <div>
                  <label
                    htmlFor="auth-password-input"
                    className="block text-xs font-bold mb-1 px-1"
                  >
                    Kata Sandi
                  </label>
                  <div className="relative">
                    <input
                      id="auth-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete={
                        authTab === 'signin' ? 'current-password' : 'new-password'
                      }
                      value={authPassword}
                      onChange={(e) => setAuthPassword(e.target.value)}
                      placeholder="Minimal 6 karakter"
                      className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white dark:bg-[#15211a] pl-5 pr-11 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((v) => !v)}
                      aria-label={
                        showPassword ? 'Sembunyikan sandi' : 'Lihat sandi'
                      }
                      className="absolute right-3 top-1/2 -translate-y-1/2 p-1.5 text-[#3b5d44] dark:text-[#9fc2a7]"
                    >
                      {showPassword ? (
                        <EyeOff className="w-4 h-4" />
                      ) : (
                        <Eye className="w-4 h-4" />
                      )}
                    </button>
                  </div>
                </div>

                {authTab === 'signup' && (
                  <div>
                    <label
                      htmlFor="auth-confirm-password-input"
                      className="block text-xs font-bold mb-1 px-1"
                    >
                      Konfirmasi Kata Sandi
                    </label>
                    <input
                      id="auth-confirm-password-input"
                      type={showPassword ? 'text' : 'password'}
                      required
                      minLength={6}
                      autoComplete="new-password"
                      value={authConfirmPassword}
                      onChange={(e) => setAuthConfirmPassword(e.target.value)}
                      placeholder="Ulangi kata sandi"
                      className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white dark:bg-[#15211a] px-5 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                    />
                  </div>
                )}

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] disabled:opacity-60 text-white font-serif-ui font-medium text-sm shadow-sm transition-colors"
                >
                  {authBusy
                    ? 'Memproses...'
                    : authTab === 'signin'
                      ? 'Masuk (Sign In)'
                      : 'Daftar Sekarang (Sign Up)'}
                </button>

                {authTab === 'signin' && (
                  <button
                    type="button"
                    disabled={authBusy}
                    onClick={() => void onResetPassword(authEmail)}
                    className="w-full text-center text-xs font-semibold text-[#285e36] dark:text-[#8be69c] hover:underline py-1"
                  >
                    Lupa kata sandi? Kirim link reset ke email
                  </button>
                )}
              </form>
            )}

            {/* Phone OTP Form */}
            {subMethod === 'phone' && !phoneOtpSent && (
              <form onSubmit={handleSendOtpSubmit} className="w-full space-y-3">
                <div>
                  <label
                    htmlFor="phone-signin-input"
                    className="block text-xs font-bold mb-1.5 px-1"
                  >
                    Nomor HP aktif (WhatsApp / SMS)
                  </label>
                  <input
                    id="phone-signin-input"
                    type="tel"
                    inputMode="tel"
                    required
                    value={phoneInput}
                    onChange={(e) => setPhoneInput(e.target.value)}
                    placeholder="Contoh: 081234567890"
                    className="w-full min-h-[46px] rounded-full border-2 border-[#0f5023] bg-white dark:bg-[#15211a] px-5 py-2 text-sm font-mono-num focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                  />
                  <p className="text-[11px] text-[#4c6b53] dark:text-[#93a89b] mt-1.5 px-1">
                    Format Indonesia otomatis diubah ke +62. Kode OTP dikirim via SMS.
                  </p>
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] disabled:opacity-60 text-white font-serif-ui font-medium text-sm shadow-sm transition-colors"
                >
                  {authBusy ? 'Mengirim OTP...' : 'Kirim Kode OTP'}
                </button>
              </form>
            )}

            {subMethod === 'phone' && phoneOtpSent && (
              <form onSubmit={handleVerifyOtpSubmit} className="w-full space-y-3">
                <div className="rounded-2xl bg-[#e9f7eb] dark:bg-[#163322] border border-[#0f5023]/40 px-4 py-2.5 text-xs text-center">
                  Kode OTP 6 digit telah dikirim ke{' '}
                  <span className="font-mono-num font-extrabold">{phoneTarget}</span>
                </div>

                <div>
                  <label
                    htmlFor="otp-code-input"
                    className="block text-xs font-bold mb-1.5 px-1"
                  >
                    Masukkan Kode OTP
                  </label>
                  <input
                    id="otp-code-input"
                    type="text"
                    inputMode="numeric"
                    maxLength={6}
                    required
                    value={otpInput}
                    onChange={(e) => setOtpInput(e.target.value.replace(/\D/g, ''))}
                    placeholder="6 digit angka"
                    className="w-full min-h-[46px] rounded-full border-2 border-[#0f5023] bg-white dark:bg-[#15211a] px-4 py-2 text-center text-base tracking-[0.35em] font-mono-num font-extrabold focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                  />
                </div>

                <button
                  type="submit"
                  disabled={authBusy}
                  className="w-full min-h-[46px] rounded-full bg-[#0f5023] hover:bg-[#0b3d1a] disabled:opacity-60 text-white font-serif-ui font-medium text-sm shadow-sm transition-colors"
                >
                  {authBusy
                    ? 'Memverifikasi...'
                    : authTab === 'signin'
                      ? 'Verifikasi & Masuk'
                      : 'Verifikasi & Lanjut Daftar'}
                </button>

                <button
                  type="button"
                  disabled={authBusy}
                  onClick={() => {
                    setOtpInput('');
                    onCancelPhoneOtp();
                  }}
                  className="w-full min-h-[38px] text-xs font-bold text-[#0f5023] dark:text-[#8be69c] hover:underline"
                >
                  Ganti nomor HP
                </button>
              </form>
            )}

            <div id={RECAPTCHA_CONTAINER_ID} />

            {/* Helper prompt to switch between Sign In and Sign Up */}
            <p className="text-xs text-center text-[#3b5d44] dark:text-[#9fc2a7]">
              {authTab === 'signin' ? (
                <>
                  Belum punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => openAuthTab('signup')}
                    className="font-bold text-[#0f5023] dark:text-[#8be69c] underline"
                  >
                    Daftar di sini (Sign Up)
                  </button>
                </>
              ) : (
                <>
                  Sudah punya akun?{' '}
                  <button
                    type="button"
                    onClick={() => openAuthTab('signin')}
                    className="font-bold text-[#0f5023] dark:text-[#8be69c] underline"
                  >
                    Masuk di sini (Sign In)
                  </button>
                </>
              )}
            </p>

            {/* Offline Local Demo Fallback */}
            <div className="w-full pt-3 border-t border-[#d6ecd8] dark:border-[#243329] text-center space-y-2">
              <p className="text-[11px] text-[#4c6b53] dark:text-[#93a89b]">
                Preview cepat lokal (tanpa sinkronisasi antar perangkat)
              </p>
              <div className="grid grid-cols-2 gap-2.5">
                <button
                  type="button"
                  onClick={() => handleDemoLogin('pengumpul')}
                  className="min-h-[38px] rounded-full border border-[#0f5023]/60 bg-white/90 dark:bg-[#15211a] hover:border-[#4c8c5c] px-3 font-serif-ui text-xs font-medium transition-colors"
                >
                  Demo Pengumpul
                </button>
                <button
                  type="button"
                  onClick={() => handleDemoLogin('pengepul')}
                  className="min-h-[38px] rounded-full border border-[#0f5023]/60 bg-white/90 dark:bg-[#15211a] hover:border-[#4c8c5c] px-3 font-serif-ui text-xs font-medium transition-colors"
                >
                  Demo Pengepul
                </button>
              </div>
            </div>
          </div>
        )}

        {/* EMAIL VERIFICATION SCREEN (Required before Firestore registration) */}
        {pendingFirebaseUser && needsEmailVerification && (
          <div className="flex flex-col items-center text-center space-y-4 py-6">
            <div className="w-16 h-16 rounded-full bg-[#4c8c5c] text-white flex items-center justify-center shadow-sm">
              <MailCheck className="w-8 h-8" />
            </div>
            <div className="space-y-1.5">
              <h2 className="font-serif-ui text-xl font-semibold text-[#0f5023] dark:text-white">
                Verifikasi Email Anda
              </h2>
              <p className="text-xs text-[#3b5d44] dark:text-[#9fc2a7] max-w-xs leading-relaxed">
                Kami telah mengirim link verifikasi ke{' '}
                <strong className="font-mono-num">{pendingFirebaseUser.email}</strong>.
                Buka kotak masuk atau folder spam, klik link verifikasi, lalu tekan tombol di bawah ini.
              </p>
            </div>
            <div className="w-full space-y-2.5 pt-2">
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onCheckEmailVerification()}
                className="w-full min-h-[46px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] disabled:opacity-60 text-white font-serif-ui font-medium text-sm flex items-center justify-center gap-2 shadow-sm transition-colors"
              >
                <RefreshCw className="w-4 h-4" />
                <span>{authBusy ? 'Memeriksa...' : 'Saya Sudah Verifikasi'}</span>
              </button>
              <button
                type="button"
                disabled={authBusy}
                onClick={() => void onResendEmailVerification()}
                className="w-full min-h-[44px] rounded-full border-2 border-[#4c8c5c] bg-white dark:bg-[#15211a] hover:bg-[#edf5ef] text-[#285e36] dark:text-[#8be69c] font-serif-ui font-medium text-xs transition-colors"
              >
                Kirim Ulang Link Verifikasi
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 3: SAYA ADALAH (Role choice for first-time account onboarding) */}
        {screen === 'role' && pendingFirebaseUser && !needsEmailVerification && (
          <div className="flex flex-col items-center space-y-5 py-6">
            <div className="flex flex-col items-center space-y-2 text-center">
              <div className="w-16 h-16 rounded-full bg-[#4c8c5c] text-white flex items-center justify-center shadow-sm">
                <UserIcon className="w-9 h-9" />
              </div>
              <p className="text-xs text-[#3b5d44] dark:text-[#9fc2a7] font-mono-num">
                {providerLabel}
              </p>
              <p className="text-xs text-[#285e36] dark:text-[#8be69c] bg-[#edf5ef] dark:bg-[#163322] rounded-2xl px-4 py-2 max-w-xs">
                Akun ini belum terdaftar di ECO-TING. Pilih peran Anda untuk melengkapi pendaftaran.
              </p>
              <p className="text-sm font-bold text-[#102b18] dark:text-[#e8f3ec] pt-1">
                Saya adalah:
              </p>
            </div>

            <div className="w-full space-y-4">
              <button
                type="button"
                onClick={() => {
                  setRole('pengumpul');
                  setScreen('signup');
                }}
                className="w-full min-h-[54px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] hover:bg-[#e9f7eb] dark:hover:bg-[#1c3824] font-serif-ui font-medium text-base tracking-wide text-[#0f5023] dark:text-white transition-colors"
              >
                PENGUMPUL
              </button>
              <button
                type="button"
                onClick={() => {
                  setRole('pengepul');
                  setScreen('signup');
                }}
                className="w-full min-h-[54px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] hover:bg-[#e9f7eb] dark:hover:bg-[#1c3824] font-serif-ui font-medium text-base tracking-wide text-[#0f5023] dark:text-white transition-colors"
              >
                PENGEPUL
              </button>
            </div>
          </div>
        )}

        {/* SCREEN 4: COMPLETE SIGN-UP PROFILE */}
        {screen === 'signup' && pendingFirebaseUser && !needsEmailVerification && (
          <div className="flex flex-col items-center space-y-4 py-2">
            <div className="text-center space-y-2">
              <h2 className="text-2xl font-extrabold tracking-wide text-[#1e4b0c] dark:text-white uppercase">
                {role === 'pengumpul' ? 'PENGUMPUL' : 'PENGEPUL'}
              </h2>
              {role === 'pengumpul' ? (
                <svg
                  viewBox="0 0 80 80"
                  className="w-20 h-20 mx-auto text-[#09280e] dark:text-[#8be69c]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="44" cy="14" r="7" />
                  <path d="M22 30c-6 3-10 11-8 19 2 6 8 9 13 6 4-3 5-10 3-16l-8-9Z" />
                  <path d="M35 25c4-3 10-2 13 3l5 12 7 3-2 5-9-3-3-7-3 16 9 18-6 2-8-14-7 14-6-2 7-17-1-14-5 7-4-3 6-14c1-2 3-3 5-3Z" />
                </svg>
              ) : (
                <svg
                  viewBox="0 0 96 80"
                  className="w-24 h-20 mx-auto text-[#09280e] dark:text-[#8be69c]"
                  fill="currentColor"
                  aria-hidden="true"
                >
                  <circle cx="44" cy="16" r="6.5" />
                  <path d="M30 27c4-4 11-4 15 1l7 11 6 3-2 4-8-3-4-6-4 9 8 7-2 15h-7l1-11-9-6-6 12-7-2 7-15c1-4 2-7 3-10l-4 7-4-3 6-14Z" />
                  <path
                    d="M52 56c0-5 5-9 10-9s10 4 10 9l2 10H50l2-10Z"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="2.5"
                  />
                  <ellipse cx="73" cy="40" rx="11" ry="4.5" fill="none" stroke="currentColor" strokeWidth="2.3" />
                  <ellipse cx="75" cy="49" rx="12" ry="4.5" fill="none" stroke="currentColor" strokeWidth="2.3" />
                  <ellipse cx="74" cy="58" rx="12" ry="4.5" fill="none" stroke="currentColor" strokeWidth="2.3" />
                </svg>
              )}
              <p className="text-[11px] text-[#3b5d44] dark:text-[#9fc2a7]">
                Lengkapi data akun baru ({providerLabel})
              </p>
            </div>

            <form onSubmit={handleRegister} className="w-full space-y-2.5">
              <input
                type="text"
                maxLength={80}
                value={nama}
                onChange={(e) => setNama(e.target.value)}
                autoComplete="name"
                placeholder={
                  role === 'pengepul' ? 'Nama Penanggung Jawab' : 'Nama Lengkap'
                }
                className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-5 py-2 text-sm placeholder:text-[#55705c] focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
              />

              {role === 'pengepul' && (
                <input
                  type="text"
                  maxLength={80}
                  value={usaha}
                  onChange={(e) => setUsaha(e.target.value)}
                  placeholder="Nama Usaha / Bank Sampah"
                  className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-5 py-2 text-sm placeholder:text-[#55705c] focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                />
              )}

              <input
                type="text"
                maxLength={200}
                value={alamat}
                onChange={(e) => setAlamat(e.target.value)}
                placeholder="Alamat (contoh: Tembalang, Semarang)"
                className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-5 py-2 text-sm placeholder:text-[#55705c] focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
              />

              {pendingFirebaseUser.phoneNumber && (
                <input
                  type="tel"
                  readOnly
                  value={pendingFirebaseUser.phoneNumber}
                  aria-label="Nomor HP terverifikasi"
                  className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023]/60 bg-[#e9f7eb]/70 dark:bg-[#111d15] px-5 py-2 text-sm font-mono-num opacity-85 cursor-not-allowed"
                />
              )}

              {pendingFirebaseUser.email ? (
                <input
                  type="email"
                  readOnly
                  value={pendingFirebaseUser.email}
                  aria-label="Email akun terdaftar"
                  className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023]/60 bg-[#e9f7eb]/70 dark:bg-[#111d15] px-5 py-2 text-sm opacity-85 cursor-not-allowed"
                />
              ) : (
                <input
                  type="email"
                  required
                  maxLength={120}
                  value={emailInput}
                  onChange={(e) => setEmailInput(e.target.value)}
                  placeholder="Email"
                  className="w-full min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-5 py-2 text-sm placeholder:text-[#55705c] focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                />
              )}

              <div className="grid grid-cols-5 gap-2">
                <select
                  aria-label="Bank atau e-wallet"
                  value={bank}
                  onChange={(e) => setBank(e.target.value)}
                  className="col-span-2 min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-3 py-2 text-xs font-semibold focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                >
                  {BANK_OPTIONS.map((b) => (
                    <option key={b} value={b}>
                      {b}
                    </option>
                  ))}
                </select>
                <input
                  type="text"
                  inputMode="numeric"
                  maxLength={16}
                  value={rek}
                  onChange={(e) => setRek(e.target.value)}
                  placeholder="No Rekening"
                  className="col-span-3 min-h-[44px] rounded-full border-2 border-[#0f5023] bg-white/95 dark:bg-[#15211a] px-5 py-2 text-sm font-mono-num placeholder:text-[#55705c] focus:outline-none focus:ring-2 focus:ring-[#4c8c5c]"
                />
              </div>

              <div className="pt-2 flex justify-center">
                <button
                  type="submit"
                  disabled={submitting}
                  className="w-48 min-h-[44px] rounded-full bg-[#4c8c5c] hover:bg-[#3e764c] text-white font-serif-ui font-medium text-sm shadow-sm transition-colors disabled:opacity-60"
                >
                  {submitting ? 'Menyimpan...' : 'Selesaikan Sign Up'}
                </button>
              </div>
            </form>
          </div>
        )}
      </main>
    </div>
  );
};
