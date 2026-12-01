'use client';

import React, { useEffect, useState } from 'react';
import {
  ArrowRight,
  KeyRound,
  Lock,
  Mail,
  RefreshCw,
  UserCheck,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  DEFAULT_BOARD_TITLE,
  DEFAULT_OWNER_NICKNAME,
  DEFAULT_PARTNER_NICKNAME,
} from '@/lib/sharing';
import {
  checkRateLimit,
  recordRateLimitFailure,
  resetRateLimit,
  sanitizeText,
  validateEmail,
} from '@/lib/security';
import {
  PressedFlower,
  PuffyHeartSticker,
  PuffyWord,
  WashiTape,
} from '@/components/decor/ScrapbookDecor';

export interface SignupPayload {
  email: string;
  password: string;
  boardTitle: string;
  nickname: string;
}

interface AuthScreenProps {
  inviteCode?: string;
  invitePreview?: {
    boardTitle: string;
    inviterNickname: string;
    inviteeNickname: string;
    isOpenLink: boolean;
    inviteeEmailHint: string;
  } | null;
  onDismissInvite?: () => void;
  onLogin: (email: string, password: string, remember?: boolean) => Promise<void>;
  onSignupRequestOtp: (
    payload: SignupPayload
  ) => Promise<{ autoLoggedIn: boolean; demoCode?: string }>;
  onVerifyOtp: (
    email: string,
    otpCode: string,
    passwordFallback?: string
  ) => Promise<void>;
  onResendOtp: (email: string) => Promise<{ demoCode?: string }>;
  onRequestPasswordReset?: (email: string) => Promise<void>;
}

export function AuthScreen({
  inviteCode,
  invitePreview,
  onDismissInvite,
  onLogin,
  onSignupRequestOtp,
  onVerifyOtp,
  onResendOtp,
  onRequestPasswordReset,
}: AuthScreenProps) {
  const [mode, setMode] = useState<
    'login' | 'signup' | 'verify_otp' | 'forgot_password'
  >('login');
  const [email, setEmail] = useState(invitePreview?.inviteeEmailHint || '');
  const [password, setPassword] = useState('');
  const [rememberMe, setRememberMe] = useState(true);
  const [boardTitle, setBoardTitle] = useState(DEFAULT_BOARD_TITLE);
  const [nickname, setNickname] = useState(
    inviteCode
      ? invitePreview?.inviteeNickname || DEFAULT_PARTNER_NICKNAME
      : DEFAULT_OWNER_NICKNAME
  );

  useEffect(() => {
    if (invitePreview?.inviteeNickname) {
      setNickname(invitePreview.inviteeNickname);
    } else if (inviteCode) {
      setNickname((prev) =>
        prev === DEFAULT_OWNER_NICKNAME ? DEFAULT_PARTNER_NICKNAME : prev
      );
    }
    if (invitePreview?.inviteeEmailHint) {
      setEmail((prev) => prev || invitePreview.inviteeEmailHint);
    }
  }, [inviteCode, invitePreview]);
  const [otpCode, setOtpCode] = useState('');
  const [demoOtpHint, setDemoOtpHint] = useState<string | null>(null);
  const [busy, setBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [infoMsg, setInfoMsg] = useState('');

  const handleLoginSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const rate = checkRateLimit('user_auth');
    if (!rate.allowed) {
      setErrorMsg(`Thử lại sau ${rate.retryAfterSec}s.`);
      return;
    }

    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmail(cleanEmail)) {
      setErrorMsg('Email chưa đúng định dạng.');
      return;
    }
    if (!password) {
      setErrorMsg('Vui lòng nhập mật khẩu.');
      return;
    }

    setBusy(true);
    try {
      await onLogin(cleanEmail, password, rememberMe);
      resetRateLimit('user_auth');
    } catch (err) {
      const lim = recordRateLimitFailure('user_auth');
      const msg = err instanceof Error ? err.message : 'Đăng nhập không thành công.';
      setErrorMsg(
        lim.locked ? `${msg} (Thử lại sau ${lim.retryAfterSec}s)` : msg
      );
    } finally {
      setBusy(false);
    }
  };

  const handleSignupSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');

    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmail(cleanEmail)) {
      setErrorMsg('Email chưa đúng định dạng.');
      return;
    }
    if (password.length < 8) {
      setErrorMsg('Mật khẩu cần ít nhất 8 ký tự.');
      return;
    }

    setBusy(true);
    try {
      const res = await onSignupRequestOtp({
        email: cleanEmail,
        password,
        boardTitle: sanitizeText(boardTitle, 40) || DEFAULT_BOARD_TITLE,
        nickname: sanitizeText(nickname, 30) || DEFAULT_OWNER_NICKNAME,
      });
      if (!res.autoLoggedIn) {
        setDemoOtpHint(res.demoCode ?? null);
        setMode('verify_otp');
        setInfoMsg(`Đã gửi mã xác nhận tới ${cleanEmail}.`);
      }
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể tạo tài khoản.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleVerifySubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const cleanCode = otpCode.trim();
    if (cleanCode.length < 4) {
      setErrorMsg('Vui lòng nhập mã xác nhận trong email.');
      return;
    }

    setBusy(true);
    try {
      await onVerifyOtp(email.trim().toLowerCase(), cleanCode, password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Mã xác nhận chưa đúng hoặc đã hết hạn.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleLinkConfirmedClick = async () => {
    setErrorMsg('');
    setBusy(true);
    try {
      await onVerifyOtp(email.trim().toLowerCase(), '__LINK_CONFIRMED__', password);
    } catch (err) {
      setErrorMsg(
        err instanceof Error
          ? err.message
          : 'Chưa xác nhận được. Hãy kiểm tra hộp thư (cả mục Spam) nhé!'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleResend = async () => {
    setErrorMsg('');
    setInfoMsg('');
    setBusy(true);
    try {
      const res = await onResendOtp(email.trim().toLowerCase());
      if (res.demoCode) setDemoOtpHint(res.demoCode);
      setInfoMsg('Đã gửi lại mã xác nhận.');
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể gửi lại mã lúc này.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleForgotSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    setInfoMsg('');
    const cleanEmail = email.trim().toLowerCase();
    if (!validateEmail(cleanEmail)) {
      setErrorMsg('Email chưa đúng định dạng.');
      return;
    }
    if (!onRequestPasswordReset) {
      setErrorMsg('Tính năng đặt lại mật khẩu hiện chưa khả dụng.');
      return;
    }
    setBusy(true);
    try {
      await onRequestPasswordReset(cleanEmail);
      setInfoMsg(
        `Đã gửi link đặt lại mật khẩu tới ${cleanEmail} (kiểm tra thêm mục Spam nếu chưa thấy).`
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể gửi yêu cầu đặt lại mật khẩu.'
      );
    } finally {
      setBusy(false);
    }
  };

  return (
    <div className="flex min-h-screen items-center justify-center bg-[#efe4d2] p-4 text-[#382619]">
      <div className="stationery-card relative w-full max-w-md rounded-3xl border border-[#d5bc99] bg-[#fbf5e9] p-6 shadow-xl">
        <WashiTape
          style="mint-gingham"
          className="-top-3 absolute left-1/2 -translate-x-1/2"
        />
        <PuffyHeartSticker color="sky" size={20} className="absolute right-5 top-4" />
        <PressedFlower className="absolute bottom-3 right-4 opacity-75" />

        {/* Header */}
        <div className="mb-5 flex flex-col items-center text-center">
          <PuffyWord
            text={(
              invitePreview?.boardTitle ||
              boardTitle ||
              DEFAULT_BOARD_TITLE
            )
              .toUpperCase()
              .slice(0, 10)}
            size="md"
          />
          <p className="mt-2 text-xs text-[#6b5340]">
            Không gian nhật ký, Polaroid & Lofi mỗi ngày
          </p>
          {inviteCode && (
            <div className="mt-3 w-full rounded-2xl border border-[#BFD6EA] bg-[#F2F7FC] p-3 text-left text-xs text-[#1E3F5E]">
              <div className="flex items-start justify-between gap-2">
                <div className="flex items-center gap-1.5 font-bold">
                  <Users className="h-4 w-4 shrink-0 text-[#3A6B99]" />
                  <span>
                    {invitePreview
                      ? `${invitePreview.inviterNickname} mời bạn đồng sở hữu bảng "${invitePreview.boardTitle}"`
                      : `Lời mời tham gia không gian chung (${inviteCode})`}
                  </span>
                </div>
                {onDismissInvite && (
                  <button
                    type="button"
                    onClick={onDismissInvite}
                    title="Bỏ qua lời mời này"
                    className="rounded-full p-0.5 opacity-60 hover:opacity-100"
                  >
                    <X className="h-3.5 w-3.5" />
                  </button>
                )}
              </div>
              <p className="mt-1 text-[11px] leading-relaxed text-[#2F5375]">
                {invitePreview?.inviteeEmailHint
                  ? `Đăng nhập hoặc tạo tài khoản bằng email ${invitePreview.inviteeEmailHint} để vào thẳng bảng chung.`
                  : 'Đăng nhập hoặc tạo tài khoản mới bên dưới để vào thẳng không gian chung của 2 người.'}
              </p>
            </div>
          )}
        </div>

        {/* Auth Card */}
        <div className="rounded-2xl border border-[#dfc8a8] bg-[#f4ead8] p-5">
          {mode !== 'verify_otp' && mode !== 'forgot_password' && (
            <div className="mb-4 grid grid-cols-2 gap-1.5 rounded-xl bg-[#e8dac2] p-1">
              <button
                type="button"
                onClick={() => {
                  setMode('login');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'login'
                    ? 'bg-[#B86B4B] text-white shadow-2xs'
                    : 'text-[#5b432f] hover:bg-[#fbf5e9]/70'
                }`}
              >
                Đăng nhập
              </button>
              <button
                type="button"
                onClick={() => {
                  setMode('signup');
                  setErrorMsg('');
                  setInfoMsg('');
                }}
                className={`rounded-lg py-2 text-xs font-semibold transition ${
                  mode === 'signup'
                    ? 'bg-[#487A58] text-white shadow-2xs'
                    : 'text-[#5b432f] hover:bg-[#fbf5e9]/70'
                }`}
              >
                Tạo tài khoản
              </button>
            </div>
          )}

          {mode === 'login' && (
            <form onSubmit={handleLoginSubmit} className="space-y-3">
              <label className="block text-xs">
                <span className="font-bold">Email</span>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </label>

              <label className="block text-xs">
                <span className="font-bold">Mật khẩu</span>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="••••••••"
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </label>

              <div className="flex items-center justify-between gap-2 text-xs">
                <label className="flex cursor-pointer items-center gap-2 font-semibold text-[#5b432f]">
                  <input
                    type="checkbox"
                    checked={rememberMe}
                    onChange={(e) => setRememberMe(e.target.checked)}
                    className="h-3.5 w-3.5 rounded accent-[#3a75a8]"
                  />
                  <span>Ghi nhớ đăng nhập</span>
                </label>

                {onRequestPasswordReset && (
                  <button
                    type="button"
                    onClick={() => {
                      setMode('forgot_password');
                      setErrorMsg('');
                      setInfoMsg('');
                    }}
                    className="font-bold text-[#3a75a8] hover:underline"
                  >
                    Quên mật khẩu?
                  </button>
                )}
              </div>

              {errorMsg && (
                <p className="rounded-xl bg-[#fde8ea] px-3 py-2 text-xs font-bold text-[#a6343e]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#3a75a8] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#2f6390] disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" />
                {busy
                  ? 'Đang đăng nhập...'
                  : inviteCode
                    ? 'Đăng nhập & Vào bảng chung'
                    : 'Đăng nhập'}
              </button>
            </form>
          )}

          {mode === 'signup' && (
            <form onSubmit={handleSignupSubmit} className="space-y-3">
              <label className="block text-xs">
                <span className="font-bold">Email</span>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </label>

              <label className="block text-xs">
                <span className="font-bold">Mật khẩu</span>
                <div className="relative mt-1">
                  <Lock className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Ít nhất 8 ký tự"
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </label>

              {inviteCode ? (
                <label className="block text-xs">
                  <span className="font-bold">Tên gọi của bạn trên bảng chung</span>
                  <input
                    type="text"
                    value={nickname}
                    onChange={(e) => setNickname(e.target.value)}
                    placeholder="Her"
                    className="mt-1 w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] px-3 py-2 text-xs font-bold outline-none"
                  />
                </label>
              ) : (
                <div className="grid grid-cols-2 gap-2">
                  <label className="block text-xs">
                    <span className="font-bold">Tên bảng</span>
                    <input
                      type="text"
                      value={boardTitle}
                      onChange={(e) => setBoardTitle(e.target.value)}
                      placeholder="Name"
                      className="mt-1 w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] px-3 py-2 text-xs font-bold outline-none"
                    />
                  </label>
                  <label className="block text-xs">
                    <span className="font-bold">Tên gọi</span>
                    <input
                      type="text"
                      value={nickname}
                      onChange={(e) => setNickname(e.target.value)}
                      placeholder="Him / Her"
                      className="mt-1 w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] px-3 py-2 text-xs font-bold outline-none"
                    />
                  </label>
                </div>
              )}

              <label className="flex cursor-pointer items-center gap-2 text-xs font-semibold text-[#5b432f]">
                <input
                  type="checkbox"
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                  className="h-3.5 w-3.5 rounded accent-[#3d7c57]"
                />
                <span>Ghi nhớ đăng nhập</span>
              </label>

              {errorMsg && (
                <p className="rounded-xl bg-[#fde8ea] px-3 py-2 text-xs font-bold text-[#a6343e]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#3d7c57] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#316647] disabled:opacity-60"
              >
                <UserPlus className="h-4 w-4" />
                {busy
                  ? 'Đang tạo...'
                  : inviteCode
                    ? 'Tạo tài khoản & Vào bảng chung'
                    : 'Tạo tài khoản'}
              </button>
            </form>
          )}

          {mode === 'verify_otp' && (
            <form onSubmit={handleVerifySubmit} className="space-y-3">
              <div className="rounded-2xl bg-[#eef6fc] p-3 text-xs text-[#1e4b70]">
                <div className="font-extrabold">Xác nhận email</div>
                <p className="mt-1 text-[11px] leading-relaxed">
                  {infoMsg ||
                    `Mã xác nhận đã được gửi tới ${email} (kiểm tra thêm mục Spam nếu chưa thấy).`}
                </p>
                {demoOtpHint && (
                  <div className="mt-2 rounded-xl bg-white px-2.5 py-1.5 font-mono text-xs font-extrabold text-[#3d7c57]">
                    Mã xác nhận: {demoOtpHint}
                  </div>
                )}
              </div>

              <label className="block text-xs">
                <span className="font-bold">Mã xác nhận</span>
                <div className="relative mt-1">
                  <KeyRound className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="text"
                    inputMode="numeric"
                    autoFocus
                    value={otpCode}
                    onChange={(e) => setOtpCode(e.target.value)}
                    placeholder="Nhập mã 6 số..."
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 font-mono text-sm font-extrabold tracking-widest outline-none"
                  />
                </div>
              </label>

              {errorMsg && (
                <p className="rounded-xl bg-[#fde8ea] px-3 py-2 text-xs font-bold text-[#a6343e]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#3d7c57] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#316647] disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
                {busy ? 'Đang xác nhận...' : 'Xác nhận'}
              </button>

              <button
                type="button"
                disabled={busy}
                onClick={() => void handleLinkConfirmedClick()}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl border-2 border-[#3a75a8] bg-[#eef6fc] py-2 text-xs font-extrabold text-[#1e4b70] transition hover:bg-[#dfeffb] disabled:opacity-60"
              >
                <UserCheck className="h-4 w-4" />
                Đã bấm link xác nhận trong mail → Vào ngay
              </button>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-1 text-[11px]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => void handleResend()}
                  className="inline-flex items-center gap-1 font-bold text-[#3a75a8] hover:underline"
                >
                  <RefreshCw className="h-3 w-3" /> Gửi lại mã
                </button>

                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                  }}
                  className="font-bold text-[#6b5340] hover:underline"
                >
                  Quay lại đăng nhập
                </button>
              </div>
            </form>
          )}

          {mode === 'forgot_password' && (
            <form onSubmit={handleForgotSubmit} className="space-y-3">
              <div className="text-xs font-extrabold text-[#382619]">
                Đặt lại mật khẩu
              </div>

              <label className="block text-xs">
                <span className="font-bold">Email đã đăng ký</span>
                <div className="relative mt-1">
                  <Mail className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 opacity-50" />
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    placeholder="you@gmail.com"
                    className="w-full rounded-xl border border-[#d5bc99] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none"
                  />
                </div>
              </label>

              {infoMsg && (
                <p className="rounded-xl bg-[#eef7f0] px-3 py-2 text-xs font-bold text-[#214f2d]">
                  {infoMsg}
                </p>
              )}

              {errorMsg && (
                <p className="rounded-xl bg-[#fde8ea] px-3 py-2 text-xs font-bold text-[#a6343e]">
                  {errorMsg}
                </p>
              )}

              <button
                type="submit"
                disabled={busy}
                className="flex w-full items-center justify-center gap-1.5 rounded-2xl bg-[#3a75a8] py-2.5 text-xs font-extrabold text-white shadow-sm transition hover:bg-[#2f6390] disabled:opacity-60"
              >
                <ArrowRight className="h-4 w-4" />
                {busy ? 'Đang gửi...' : 'Gửi link đặt lại mật khẩu'}
              </button>

              <div className="pt-1 text-center text-[11px]">
                <button
                  type="button"
                  disabled={busy}
                  onClick={() => {
                    setMode('login');
                    setErrorMsg('');
                    setInfoMsg('');
                  }}
                  className="font-bold text-[#6b5340] hover:underline"
                >
                  Quay lại đăng nhập
                </button>
              </div>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
