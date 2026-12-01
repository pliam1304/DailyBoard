'use client';

import React, { useState } from 'react';
import {
  Check,
  Clock,
  Copy,
  FolderSync,
  Heart,
  Link2,
  LogIn,
  Mail,
  RefreshCw,
  Send,
  Share2,
  ShieldCheck,
  Trash2,
  UserMinus,
  UserPlus,
  Users,
  X,
} from 'lucide-react';
import {
  buildInviteUrl,
  DEFAULT_OWNER_NICKNAME,
  DEFAULT_PARTNER_NICKNAME,
  extractInviteCodeFromInput,
  getMemberByRole,
  HEART_BADGE_META,
  isOpenInviteEmail,
  isSharedDuo,
} from '@/lib/sharing';
import { sanitizeText, validateEmail } from '@/lib/security';
import type {
  BoardSharingState,
  HeartColor,
  MemberRole,
  SyncScopeMode,
} from '@/types/catyboard';

interface SharedBoardModalProps {
  isOpen: boolean;
  onClose: () => void;
  sharing: BoardSharingState;
  syncScope?: SyncScopeMode;
  sharedSince?: string;
  catName: string;
  partnerCatName: string;
  isCloudSignedIn: boolean;
  onlineCount: number;
  onInviteByEmail: (
    email: string,
    ownerNickname: string,
    partnerNickname: string,
    syncScope: SyncScopeMode
  ) => Promise<void>;
  onUpdateSyncScope?: (nextScope: SyncScopeMode) => void;
  onJoinByCode: (codeOrLink: string) => Promise<void>;
  onRevokeInvite?: () => Promise<void>;
  onRenameMember: (
    role: MemberRole,
    nickname: string,
    heartColor: HeartColor
  ) => void;
  onUpdateCatNames: (catName: string, partnerCatName: string) => void;
  onSwitchLocalRole: (role: MemberRole) => void;
  onRevertToSolo: () => Promise<void>;
}

const HEART_COLORS: HeartColor[] = ['sky', 'sage', 'blush', 'cream'];

export function SharedBoardModal({
  isOpen,
  onClose,
  sharing,
  syncScope: propSyncScope,
  sharedSince: propSharedSince,
  catName,
  partnerCatName,
  isCloudSignedIn,
  onlineCount,
  onInviteByEmail,
  onUpdateSyncScope,
  onJoinByCode,
  onRevokeInvite,
  onRenameMember,
  onUpdateCatNames,
  onSwitchLocalRole,
  onRevertToSolo,
}: SharedBoardModalProps) {
  const owner = getMemberByRole(sharing, 'owner');
  const partner = getMemberByRole(sharing, 'partner');
  const isDuo = isSharedDuo(sharing);
  const hasPendingInvite = Boolean(
    sharing.pendingInvite && sharing.pendingInvite.status === 'pending'
  );

  const effectiveScope: SyncScopeMode =
    propSyncScope || sharing.syncScope || 'all_history';
  const effectiveSharedSince = propSharedSince || sharing.sharedSince;

  const [inviteEmail, setInviteEmail] = useState(() =>
    isOpenInviteEmail(sharing.pendingInvite?.inviteeEmail)
      ? ''
      : sharing.pendingInvite?.inviteeEmail || ''
  );
  const [selectedScope, setSelectedScope] =
    useState<SyncScopeMode>(effectiveScope);
  const [ownerNick, setOwnerNick] = useState(
    owner?.nickname || DEFAULT_OWNER_NICKNAME
  );
  const [ownerColor, setOwnerColor] = useState<HeartColor>(
    owner?.heartColor || 'sky'
  );
  const [partnerNick, setPartnerNick] = useState(
    partner?.nickname ||
      sharing.pendingInvite?.inviteeNickname ||
      DEFAULT_PARTNER_NICKNAME
  );
  const [partnerColor, setPartnerColor] = useState<HeartColor>(
    partner?.heartColor || 'sage'
  );
  const [cat1, setCat1] = useState(catName);
  const [cat2, setCat2] = useState(partnerCatName);

  const [joinCodeInput, setJoinCodeInput] = useState('');
  const [busy, setBusy] = useState(false);
  const [joinBusy, setJoinBusy] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');
  const [joinErrorMsg, setJoinErrorMsg] = useState('');
  const [copiedLink, setCopiedLink] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);
  const [savedNotice, setSavedNotice] = useState(false);

  if (!isOpen) return null;

  const activeInvite = hasPendingInvite ? sharing.pendingInvite : null;
  const inviteIsOpenLink = isOpenInviteEmail(activeInvite?.inviteeEmail);

  const inviteUrl =
    activeInvite && typeof window !== 'undefined'
      ? buildInviteUrl(window.location.origin, activeInvite.inviteCode)
      : '';

  const mailtoHref =
    activeInvite && !inviteIsOpenLink
      ? `mailto:${encodeURIComponent(
          activeInvite.inviteeEmail
        )}?subject=${encodeURIComponent(
          `${ownerNick} mời bạn đồng hành bảng Nhật Kí`
        )}&body=${encodeURIComponent(
          `Chào ${partnerNick},\n\nMình vừa tạo link mời bạn cùng đồng sở hữu bảng kỷ niệm để lưu ảnh Polaroid, ghi chú, nhắc việc và nghe nhạc Lofi.\n\nMở link này rồi đăng nhập hoặc tạo tài khoản để vào bảng chung nhé:\n${inviteUrl}\n\nMã mời: ${activeInvite.inviteCode}`
        )}`
      : '';

  const handleInviteSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const trimmedEmail = inviteEmail.trim().toLowerCase();
    if (trimmedEmail && !validateEmail(trimmedEmail)) {
      setErrorMsg(
        'Địa chỉ email chưa đúng định dạng (hoặc để trống để tạo link mở).'
      );
      return;
    }
    setBusy(true);
    try {
      await onInviteByEmail(
        trimmedEmail,
        sanitizeText(ownerNick, 40) || DEFAULT_OWNER_NICKNAME,
        sanitizeText(partnerNick, 40) || DEFAULT_PARTNER_NICKNAME,
        selectedScope
      );
    } catch (err) {
      setErrorMsg(
        err instanceof Error ? err.message : 'Không thể tạo đường link mời.'
      );
    } finally {
      setBusy(false);
    }
  };

  const handleJoinSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setJoinErrorMsg('');
    const code = extractInviteCodeFromInput(joinCodeInput);
    if (!code || code.length < 4) {
      setJoinErrorMsg(
        'Hãy dán đường link mời hoặc nhập mã mời (ví dụ: DIARY-...).'
      );
      return;
    }
    setJoinBusy(true);
    try {
      await onJoinByCode(code);
      setJoinCodeInput('');
      onClose();
    } catch (err) {
      setJoinErrorMsg(
        err instanceof Error
          ? err.message
          : 'Không thể tham gia bảng chung. Hãy kiểm tra lại mã mời.'
      );
    } finally {
      setJoinBusy(false);
    }
  };

  const handleSaveNicknames = () => {
    onRenameMember('owner', sanitizeText(ownerNick, 40), ownerColor);
    if (isDuo) {
      onRenameMember('partner', sanitizeText(partnerNick, 40), partnerColor);
    }
    onUpdateCatNames(
      sanitizeText(cat1, 30) || 'Mochi',
      sanitizeText(cat2, 30) || 'Latte'
    );
    setSavedNotice(true);
    setTimeout(() => setSavedNotice(false), 1800);
  };

  const handleCopyLink = async () => {
    if (!inviteUrl) return;
    await navigator.clipboard.writeText(inviteUrl);
    setCopiedLink(true);
    setTimeout(() => setCopiedLink(false), 2000);
  };

  const handleCopyCode = async () => {
    if (!activeInvite?.inviteCode) return;
    await navigator.clipboard.writeText(activeInvite.inviteCode);
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleNativeShareLink = async () => {
    if (!inviteUrl) return;
    if (typeof navigator !== 'undefined' && navigator.share) {
      try {
        await navigator.share({
          title: `${ownerNick} mời bạn đồng hành bảng Nhật Kí`,
          text: `Bấm vào link để tham gia bảng kỷ niệm chung cùng ${ownerNick}:`,
          url: inviteUrl,
        });
        return;
      } catch {
        // User cancelled share sheet
      }
    }
    await handleCopyLink();
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center overflow-y-auto bg-black/60 p-3 backdrop-blur-xs sm:p-6"
      onClick={onClose}
    >
      <div
        className="my-auto w-full max-w-xl rounded-3xl border border-[#d5bc99] bg-[#f7efe0] p-5 text-[#382619] shadow-2xl"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Modal Header */}
        <div className="mb-4 flex items-center justify-between gap-2">
          <div className="flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#B86B4B]/15 text-[#B86B4B]">
              <Users className="h-5 w-5" strokeWidth={1.75} />
            </div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <h2 className="text-base font-bold">
                  {isDuo
                    ? `${owner?.nickname || 'Bạn 1'} & ${partner?.nickname || 'Bạn 2'}`
                    : 'Không gian đồng hành 2 người'}
                </h2>
                {isDuo && (
                  <span className="rounded-full bg-[#487A58]/15 px-2 py-0.5 text-[10px] font-semibold text-[#487A58]">
                    Đồng sở hữu • Ngang quyền
                  </span>
                )}
              </div>
              <p className="text-xs text-[#786E65]">
                {isDuo
                  ? 'Cả hai đều có toàn quyền viết, chỉnh sửa và tùy chọn phạm vi hiển thị'
                  : 'Mời người đồng hành bằng link/mã và chọn phạm vi chia sẻ dữ liệu'}
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onClose}
            className="rounded-full bg-[#F2ECE1] p-2 hover:bg-[#E8DFD0]"
          >
            <X className="h-4 w-4" strokeWidth={1.75} />
          </button>
        </div>

        <div className="max-h-[76vh] space-y-4 overflow-y-auto pr-1">
          {!isCloudSignedIn && (
            <div className="rounded-2xl border border-[#E6CBB0] bg-[#FAF2E6] p-3 text-xs text-[#6E492B]">
              Tài khoản đang chạy trên thiết bị cục bộ. Để gửi link mời đồng bộ
              thời gian thực sang máy người thứ 2, hãy đăng nhập tài khoản trực
              tuyến.
            </div>
          )}

          {/* ACTIVE SHARE LINK BOX */}
          {activeInvite && !isDuo && (
            <div className="space-y-2.5 rounded-2xl border border-[#BFD6EA] bg-[#F2F7FC] p-4 text-xs text-[#1E3F5E]">
              <div className="flex flex-wrap items-center justify-between gap-2">
                <span className="inline-flex items-center gap-1.5 font-bold">
                  <Link2 className="h-4 w-4 text-[#3A6B99]" />
                  {inviteIsOpenLink
                    ? 'Link mời đang mở (gửi cho người đồng hành)'
                    : `Link mời dành cho ${activeInvite.inviteeEmail}`}
                </span>
                <span className="rounded-full bg-white px-2.5 py-0.5 font-mono text-[11px] font-bold text-[#3A6B99]">
                  Mã: {activeInvite.inviteCode}
                </span>
              </div>

              <p className="text-[11px] leading-relaxed text-[#2F5375]">
                Chế độ đồng bộ đã chọn:{' '}
                <strong>
                  {effectiveScope === 'from_join_onward'
                    ? 'Chỉ đồng bộ từ thời điểm ghép bảng trở đi'
                    : 'Chia sẻ toàn bộ kỷ niệm từ trước'}
                </strong>
                . Gửi link dưới đây cho{' '}
                <strong>{activeInvite.inviteeNickname}</strong> để bắt đầu.
              </p>

              <div className="rounded-xl border border-[#CBE0F2] bg-white px-3 py-2 font-mono text-[11px] font-semibold break-all text-[#1E3F5E]">
                {inviteUrl || activeInvite.inviteCode}
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 pt-0.5">
                <div className="flex flex-wrap gap-1.5">
                  <button
                    type="button"
                    onClick={() => void handleCopyLink()}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B86B4B] px-3.5 py-1.5 font-semibold text-white shadow-2xs hover:bg-[#A35C3E]"
                  >
                    {copiedLink ? (
                      <>
                        <Check className="h-3.5 w-3.5" /> Đã chép link
                      </>
                    ) : (
                      <>
                        <Copy className="h-3.5 w-3.5" /> Sao chép link
                      </>
                    )}
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleNativeShareLink()}
                    className="inline-flex items-center gap-1 rounded-xl bg-[#487A58] px-3 py-1.5 font-semibold text-white shadow-2xs hover:bg-[#3B6649]"
                  >
                    <Share2 className="h-3.5 w-3.5" /> Chia sẻ
                  </button>

                  <button
                    type="button"
                    onClick={() => void handleCopyCode()}
                    className="inline-flex items-center gap-1 rounded-xl border border-[#C5DCF0] bg-white px-3 py-1.5 font-semibold text-[#1E3F5E] hover:bg-[#F5FAFF]"
                  >
                    {copiedCode ? 'Đã chép mã ✓' : 'Chép mã rời'}
                  </button>

                  {mailtoHref && (
                    <a
                      href={mailtoHref}
                      className="inline-flex items-center gap-1 rounded-xl border border-[#C5DCF0] bg-white px-3 py-1.5 font-semibold text-[#1E3F5E] hover:bg-[#F5FAFF]"
                    >
                      <Send className="h-3.5 w-3.5" /> Gửi mail
                    </a>
                  )}
                </div>

                {onRevokeInvite && (
                  <button
                    type="button"
                    onClick={() => void onRevokeInvite()}
                    className="inline-flex items-center gap-1 rounded-xl px-2.5 py-1.5 text-[11px] font-semibold text-[#B8524B] hover:bg-red-50"
                  >
                    <Trash2 className="h-3.5 w-3.5" /> Thu hồi
                  </button>
                )}
              </div>
            </div>
          )}

          {/* SOLO MODE: 1) Create Invite Link + Sync Scope Choice + 2) Join Existing Board */}
          {!isDuo && (
            <>
              <form
                onSubmit={handleInviteSubmit}
                className="space-y-3 rounded-2xl border border-[#dfc8a8] bg-[#fbf5e9] p-4"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-[#6E6053]">
                  {activeInvite
                    ? 'Cập nhật tùy chọn & tạo mã mới'
                    : 'Tạo lời mời đồng sở hữu bảng'}
                </div>

                <div className="grid grid-cols-1 gap-2.5 sm:grid-cols-2">
                  <label className="text-xs">
                    <span className="font-semibold">Tên gọi của bạn</span>
                    <input
                      type="text"
                      value={ownerNick}
                      onChange={(e) => setOwnerNick(e.target.value)}
                      placeholder="Bạn 1"
                      className="mt-1 w-full rounded-xl border border-[#d8c1a0] bg-[#fdf9f0] px-3 py-1.5 outline-none focus:border-[#B86B4B]"
                    />
                  </label>
                  <label className="text-xs">
                    <span className="font-semibold">Tên gọi người đồng hành</span>
                    <input
                      type="text"
                      value={partnerNick}
                      onChange={(e) => setPartnerNick(e.target.value)}
                      placeholder="Bạn 2"
                      className="mt-1 w-full rounded-xl border border-[#d8c1a0] bg-[#fdf9f0] px-3 py-1.5 outline-none focus:border-[#B86B4B]"
                    />
                  </label>
                </div>

                {/* Sync Scope Choice at Invite Time */}
                <div className="space-y-1.5 pt-0.5">
                  <span className="text-xs font-semibold">
                    Phạm vi chia sẻ dữ liệu khi ghép bảng
                  </span>
                  <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                    <button
                      type="button"
                      onClick={() => setSelectedScope('from_join_onward')}
                      className={`flex flex-col items-start rounded-xl border p-2.5 text-left text-xs transition ${
                        selectedScope === 'from_join_onward'
                          ? 'border-[#B86B4B] bg-[#FAF2EA] text-[#2C2520] ring-1 ring-[#B86B4B]/40'
                          : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#5E5349] hover:bg-[#F5EFE6]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <Clock className="h-3.5 w-3.5 text-[#B86B4B]" />
                        Từ lúc tham gia trở đi
                      </span>
                      <span className="mt-1 text-[11px] leading-snug opacity-80">
                        Chỉ đồng bộ các mục tạo từ thời điểm gửi lời mời; dữ
                        liệu cũ trước đó giữ riêng cho bạn.
                      </span>
                    </button>

                    <button
                      type="button"
                      onClick={() => setSelectedScope('all_history')}
                      className={`flex flex-col items-start rounded-xl border p-2.5 text-left text-xs transition ${
                        selectedScope === 'all_history'
                          ? 'border-[#487A58] bg-[#F2F8F4] text-[#2C2520] ring-1 ring-[#487A58]/40'
                          : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#5E5349] hover:bg-[#F5EFE6]'
                      }`}
                    >
                      <span className="inline-flex items-center gap-1.5 font-bold">
                        <FolderSync className="h-3.5 w-3.5 text-[#487A58]" />
                        Chia sẻ toàn bộ lịch sử
                      </span>
                      <span className="mt-1 text-[11px] leading-snug opacity-80">
                        Mở toàn bộ kỷ niệm trước đây trên bảng cho cả hai (ngoại
                        trừ các mục đánh dấu Riêng tư).
                      </span>
                    </button>
                  </div>
                </div>

                <label className="block text-xs">
                  <span className="font-semibold">
                    Email người nhận{' '}
                    <span className="font-normal opacity-70">
                      (tùy chọn — để trống nếu muốn gửi bằng link mở)
                    </span>
                  </span>
                  <div className="relative mt-1">
                    <Mail className="pointer-events-none absolute left-3 top-2.5 h-3.5 w-3.5 opacity-45" />
                    <input
                      type="email"
                      value={inviteEmail}
                      onChange={(e) => setInviteEmail(e.target.value)}
                      placeholder="Để trống để tạo link mở, hoặc nhập email cố định..."
                      className="w-full rounded-xl border border-[#d8c1a0] bg-[#fdf9f0] py-2 pl-9 pr-3 text-xs outline-none focus:border-[#B86B4B]"
                    />
                  </div>
                </label>

                {errorMsg && (
                  <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-xs font-semibold text-[#B8524B]">
                    {errorMsg}
                  </p>
                )}

                <div className="flex justify-end pt-0.5">
                  <button
                    type="submit"
                    disabled={busy}
                    className="inline-flex items-center gap-1.5 rounded-xl bg-[#B86B4B] px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#A35C3E] disabled:opacity-50"
                  >
                    {activeInvite ? (
                      <RefreshCw className="h-3.5 w-3.5" />
                    ) : (
                      <UserPlus className="h-3.5 w-3.5" />
                    )}
                    {busy
                      ? 'Đang tạo link...'
                      : activeInvite
                        ? 'Cập nhật & tạo link mới'
                        : 'Tạo link mời'}
                  </button>
                </div>
              </form>

              {/* Direct Join Box */}
              <form
                onSubmit={handleJoinSubmit}
                className="space-y-2.5 rounded-2xl border border-[#dfc8a8] bg-[#fbf5e9] p-4"
              >
                <div className="text-xs font-bold uppercase tracking-wide text-[#487A58]">
                  Nhập mã hoặc dán link tham gia
                </div>
                <div className="flex flex-col gap-2 sm:flex-row">
                  <input
                    type="text"
                    value={joinCodeInput}
                    onChange={(e) => {
                      setJoinCodeInput(e.target.value);
                      setJoinErrorMsg('');
                    }}
                    placeholder="Dán link mời hoặc nhập mã (vd: DIARY-AB12CD34)..."
                    className="flex-1 rounded-xl border border-[#d8c1a0] bg-[#fdf9f0] px-3 py-2 text-xs outline-none focus:border-[#487A58]"
                  />
                  <button
                    type="submit"
                    disabled={joinBusy}
                    className="inline-flex shrink-0 items-center justify-center gap-1.5 rounded-xl bg-[#487A58] px-4 py-2 text-xs font-semibold text-white shadow-2xs hover:bg-[#3B6649] disabled:opacity-50"
                  >
                    <LogIn className="h-3.5 w-3.5" />
                    {joinBusy ? 'Đang vào...' : 'Tham gia'}
                  </button>
                </div>
                {joinErrorMsg && (
                  <p className="rounded-xl bg-[#FDECEA] px-3 py-2 text-xs font-semibold text-[#B8524B]">
                    {joinErrorMsg}
                  </p>
                )}
              </form>
            </>
          )}

          {/* DUO MODE: Equal Co-Owners, Sync Scope Toggle, Nicknames & Leave */}
          {isDuo && (
            <>
              {isCloudSignedIn && (
                <div className="flex items-center justify-between rounded-2xl border border-[#CFE2D4] bg-[#F2F8F4] px-3.5 py-2.5 text-xs text-[#234A30]">
                  <span className="flex items-center gap-1.5 font-semibold">
                    <span className="h-2 w-2 rounded-full bg-[#487A58]" />
                    {onlineCount >= 2
                      ? 'Cả hai thành viên đang trực tuyến'
                      : 'Không gian đồng sở hữu đang đồng bộ tự động'}
                  </span>
                  <Heart className="h-4 w-4 text-[#C45B6D]" />
                </div>
              )}

              {/* Sync Scope & Per-Item Visibility Control for Co-Owners */}
              <div className="space-y-2.5 rounded-2xl border border-[#dfc8a8] bg-[#fbf5e9] p-4 text-xs">
                <div className="flex items-center justify-between">
                  <span className="inline-flex items-center gap-1.5 font-bold uppercase tracking-wide text-[#5C5045]">
                    <ShieldCheck className="h-3.5 w-3.5 text-[#487A58]" />
                    Phạm vi đồng bộ & Hiển thị
                  </span>
                  {effectiveSharedSince &&
                    effectiveScope === 'from_join_onward' && (
                      <span className="text-[10px] opacity-70">
                        Từ {effectiveSharedSince.slice(0, 10)}
                      </span>
                    )}
                </div>

                <div className="grid grid-cols-1 gap-2 sm:grid-cols-2">
                  <button
                    type="button"
                    onClick={() => onUpdateSyncScope?.('from_join_onward')}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      effectiveScope === 'from_join_onward'
                        ? 'border-[#B86B4B] bg-[#FAF2EA] font-semibold text-[#2C2520]'
                        : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#6E6359] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <Clock className="h-3.5 w-3.5 text-[#B86B4B]" />
                      Chỉ từ lúc ghép bảng
                    </div>
                    <p className="mt-0.5 text-[11px] font-normal opacity-80">
                      Ẩn dữ liệu tạo trước thời điểm kết nối đối với người tham
                      gia sau.
                    </p>
                  </button>

                  <button
                    type="button"
                    onClick={() => onUpdateSyncScope?.('all_history')}
                    className={`rounded-xl border p-2.5 text-left transition ${
                      effectiveScope === 'all_history'
                        ? 'border-[#487A58] bg-[#F2F8F4] font-semibold text-[#2C2520]'
                        : 'border-[#E6DDD0] bg-[#FCF9F4] text-[#6E6359] hover:bg-[#F5EFE6]'
                    }`}
                  >
                    <div className="flex items-center gap-1.5 font-bold">
                      <FolderSync className="h-3.5 w-3.5 text-[#487A58]" />
                      Chia sẻ toàn bộ lịch sử
                    </div>
                    <p className="mt-0.5 text-[11px] font-normal opacity-80">
                      Hiển thị mọi trang kỷ niệm chung từ đầu cho cả hai thành
                      viên.
                    </p>
                  </button>
                </div>

                <p className="text-[11px] text-[#786E65]">
                  Mẹo: Trên từng bức ảnh, lời nhắc, thu chi hoặc ghi âm, bạn
                  luôn có nút <strong>Chung / Chỉ mình tôi</strong> để giữ riêng
                  những mục cá nhân.
                </p>
              </div>

              <div className="space-y-3 rounded-2xl border border-[#dfc8a8] bg-[#fbf5e9] p-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-bold uppercase tracking-wide text-[#5C5045]">
                    Hai thành viên đồng hành & Mèo
                  </span>
                  {savedNotice && (
                    <span className="text-[11px] font-semibold text-[#487A58]">
                      Đã lưu ✓
                    </span>
                  )}
                </div>

                <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                  {/* Member 1 Card */}
                  <div className="space-y-2 rounded-2xl border border-[#EAE0D2] bg-[#FCF9F4] p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6359]">
                      <span>Thành viên 1 (Đồng sở hữu)</span>
                      <span>{HEART_BADGE_META[ownerColor].emoji}</span>
                    </div>
                    <input
                      type="text"
                      value={ownerNick}
                      onChange={(e) => setOwnerNick(e.target.value)}
                      placeholder="Bạn 1"
                      className="w-full rounded-xl border border-[#E2D7C7] bg-white px-2.5 py-1.5 text-xs font-semibold outline-none"
                    />
                    <input
                      type="text"
                      value={cat1}
                      onChange={(e) => setCat1(e.target.value)}
                      placeholder="Tên mèo 1 (vd: Mochi)"
                      className="w-full rounded-xl border border-[#dfc8a8] bg-[#fbf5e9] px-2.5 py-1 text-[11px] outline-none"
                    />
                    <div className="flex items-center gap-1.5 pt-1">
                      {HEART_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setOwnerColor(c)}
                          className={`rounded-full px-1.5 py-0.5 text-xs transition ${
                            ownerColor === c
                              ? 'scale-110 bg-white ring-2 ring-[#B86B4B]'
                              : 'opacity-55 hover:opacity-100'
                          }`}
                        >
                          {HEART_BADGE_META[c].emoji}
                        </button>
                      ))}
                    </div>
                    {owner?.email && (
                      <p className="truncate text-[10px] opacity-65">
                        {owner.email}
                      </p>
                    )}
                  </div>

                  {/* Member 2 Card */}
                  <div className="space-y-2 rounded-2xl border border-[#EAE0D2] bg-[#FCF9F4] p-3">
                    <div className="flex items-center justify-between text-[11px] font-semibold text-[#6E6359]">
                      <span>Thành viên 2 (Đồng sở hữu)</span>
                      <span>{HEART_BADGE_META[partnerColor].emoji}</span>
                    </div>
                    <input
                      type="text"
                      value={partnerNick}
                      onChange={(e) => setPartnerNick(e.target.value)}
                      placeholder="Bạn 2"
                      className="w-full rounded-xl border border-[#E2D7C7] bg-white px-2.5 py-1.5 text-xs font-semibold outline-none"
                    />
                    <input
                      type="text"
                      value={cat2}
                      onChange={(e) => setCat2(e.target.value)}
                      placeholder="Tên mèo 2 (vd: Latte)"
                      className="w-full rounded-xl border border-[#dfc8a8] bg-[#fbf5e9] px-2.5 py-1 text-[11px] outline-none"
                    />
                    <div className="flex items-center gap-1.5 pt-1">
                      {HEART_COLORS.map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setPartnerColor(c)}
                          className={`rounded-full px-1.5 py-0.5 text-xs transition ${
                            partnerColor === c
                              ? 'scale-110 bg-white ring-2 ring-[#B86B4B]'
                              : 'opacity-55 hover:opacity-100'
                          }`}
                        >
                          {HEART_BADGE_META[c].emoji}
                        </button>
                      ))}
                    </div>
                    {partner?.email && !isOpenInviteEmail(partner.email) && (
                      <p className="truncate text-[10px] opacity-65">
                        {partner.email}
                      </p>
                    )}
                  </div>
                </div>

                <div className="flex justify-end">
                  <button
                    type="button"
                    onClick={handleSaveNicknames}
                    className="rounded-xl bg-[#487A58] px-4 py-1.5 text-xs font-semibold text-white shadow-2xs hover:bg-[#3B6649]"
                  >
                    Lưu biệt danh & tên mèo
                  </button>
                </div>
              </div>

              {!isCloudSignedIn && (
                <div className="flex flex-wrap items-center justify-between gap-2 rounded-2xl border border-[#dfc8a8] bg-[#fbf5e9] p-3 text-xs">
                  <span className="font-semibold">
                    Chuyển góc nhìn thử trên máy:
                  </span>
                  <div className="flex gap-1.5">
                    <button
                      type="button"
                      onClick={() => onSwitchLocalRole('owner')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        sharing.activeRole === 'owner'
                          ? `${HEART_BADGE_META[ownerColor].pillClass} border`
                          : 'bg-black/5 opacity-70'
                      }`}
                    >
                      {HEART_BADGE_META[ownerColor].emoji} {ownerNick}
                    </button>
                    <button
                      type="button"
                      onClick={() => onSwitchLocalRole('partner')}
                      className={`rounded-full px-3 py-1 text-xs font-semibold ${
                        sharing.activeRole === 'partner'
                          ? `${HEART_BADGE_META[partnerColor].pillClass} border`
                          : 'bg-black/5 opacity-70'
                      }`}
                    >
                      {HEART_BADGE_META[partnerColor].emoji} {partnerNick}
                    </button>
                  </div>
                </div>
              )}

              {/* Leave / Revert to Solo */}
              <div className="flex items-center justify-between gap-2 rounded-2xl border border-[#EED3D0] bg-[#FDF4F3] p-3 text-xs text-[#8A3632]">
                <span>
                  Tách về không gian cá nhân 1 người (dữ liệu của bạn vẫn được
                  giữ an toàn)?
                </span>
                <button
                  type="button"
                  onClick={() => void onRevertToSolo()}
                  className="inline-flex shrink-0 items-center gap-1 rounded-xl bg-white px-3 py-1.5 font-semibold text-[#B8524B] shadow-2xs hover:bg-[#FCE8E6]"
                >
                  <UserMinus className="h-3.5 w-3.5" />
                  Tách bảng riêng
                </button>
              </div>
            </>
          )}
        </div>
      </div>
    </div>
  );
}
