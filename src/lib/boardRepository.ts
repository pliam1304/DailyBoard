import type { User } from '@supabase/supabase-js';
import { enqueueOutboxOp, type OutboxOp } from '@/lib/outbox';
import {
  acceptCloudInvitation,
  applyRealtimeDelta,
  createCloudInvitation,
  ensureCloudBoard,
  fetchPendingInvitesForMe,
  flushOutboxToSupabase,
  getSupabaseClient,
  previewCloudInvitation,
  pullStoreFromSupabase,
  pushStoreToSupabase,
  removePartnerInCloud,
  revokeCloudInvitation,
  subscribeBoardRealtime,
  syncMemberNicknamesToSupabase,
  type FlushOutboxResult,
  type InvitationPreview,
  type OnlineMemberPresence,
  type RealtimeDeltaEvent,
} from '@/lib/supabaseSync';
import type {
  BoardInvitation,
  BoardMember,
  CatyStoreData,
  CloudConfig,
  MemberRole,
} from '@/types/catyboard';

export interface BackendCapabilities {
  drizzleEnabled: boolean;
  betterAuthEnabled: boolean;
}

/**
 * Clean Repository Layer decoupling UI components from direct database / Auth SDK details.
 * - Coordinates Local-First Outbox queueing, serialized Cloud flushing, and Realtime WebSocket subscriptions
 * - Probes `/api/auth/status` so the app transparently detects when Drizzle ORM & Better Auth are active on the server
 */
export class BoardRepository {
  private config: CloudConfig;

  constructor(config: CloudConfig) {
    this.config = config;
  }

  public getClient() {
    return getSupabaseClient(this.config);
  }

  public async probeServerCapabilities(): Promise<BackendCapabilities> {
    if (typeof window === 'undefined') {
      return { drizzleEnabled: false, betterAuthEnabled: false };
    }
    try {
      const res = await fetch('/api/auth/status', { method: 'GET' });
      if (!res.ok) return { drizzleEnabled: false, betterAuthEnabled: false };
      const json = (await res.json()) as Partial<BackendCapabilities>;
      return {
        drizzleEnabled: Boolean(json.drizzleEnabled),
        betterAuthEnabled: Boolean(json.betterAuthEnabled),
      };
    } catch {
      return { drizzleEnabled: false, betterAuthEnabled: false };
    }
  }

  public queueOperation(
    op: OutboxOp,
    userIdentifier?: string | null,
    boardId?: string
  ): OutboxOp[] {
    return enqueueOutboxOp(op, userIdentifier, boardId);
  }

  public async ensureBoard(store: CatyStoreData): Promise<string> {
    const client = this.getClient();
    if (!client) throw new Error('Chưa kết nối máy chủ đồng bộ.');
    return ensureCloudBoard(client, store);
  }

  public async flushQueue(
    user: User,
    boardId: string,
    activeRole: MemberRole,
    liveStore?: CatyStoreData | null
  ): Promise<FlushOutboxResult> {
    const client = this.getClient();
    if (!client) {
      return {
        synced: 0,
        remaining: 0,
        syncedPhotoIds: [],
        syncedPhotoPaths: {},
      };
    }
    return flushOutboxToSupabase(client, user, boardId, activeRole, liveStore);
  }

  public async pullBoard(
    user: User,
    boardId: string,
    fallbackStore: CatyStoreData
  ): Promise<CatyStoreData> {
    const client = this.getClient();
    if (!client) return fallbackStore;
    return pullStoreFromSupabase(client, user, boardId, fallbackStore);
  }

  public async pushFullBoard(
    user: User,
    boardId: string,
    store: CatyStoreData
  ): Promise<void> {
    const client = this.getClient();
    if (!client) return;
    await pushStoreToSupabase(client, user, boardId, store);
  }

  public async syncMemberNicknames(
    boardId: string,
    members: BoardMember[]
  ): Promise<void> {
    const client = this.getClient();
    if (!client) return;
    await syncMemberNicknamesToSupabase(client, boardId, members);
  }

  public async listMyPendingInvites(): Promise<BoardInvitation[]> {
    const client = this.getClient();
    if (!client) return [];
    return fetchPendingInvitesForMe(client);
  }

  public async previewInvitation(
    rawInviteCode: string
  ): Promise<InvitationPreview | null> {
    const client = this.getClient();
    if (!client) return null;
    return previewCloudInvitation(client, rawInviteCode);
  }

  public async createInvitation(
    user: User,
    boardId: string,
    inviteeEmail: string,
    inviterNickname: string,
    inviteeNickname: string
  ): Promise<BoardInvitation> {
    const client = this.getClient();
    if (!client) throw new Error('Cần kết nối trực tuyến để tạo link mời.');
    return createCloudInvitation(
      client,
      user,
      boardId,
      inviteeEmail,
      inviterNickname,
      inviteeNickname
    );
  }

  public async revokeInvitation(boardId: string): Promise<void> {
    const client = this.getClient();
    if (!client) return;
    await revokeCloudInvitation(client, boardId);
  }

  public async acceptInvitation(
    rawInviteCode: string,
    preferredNickname?: string
  ): Promise<string> {
    const client = this.getClient();
    if (!client) throw new Error('Cần đăng nhập trực tuyến để tham gia bảng chung.');
    return acceptCloudInvitation(client, rawInviteCode, preferredNickname);
  }

  public async leaveOrDisconnectPartner(boardId: string): Promise<void> {
    const client = this.getClient();
    if (!client) return;
    await removePartnerInCloud(client, boardId);
  }

  public subscribeRealtime(
    boardId: string,
    me: OnlineMemberPresence,
    handlers: {
      onDataChanged: (delta?: RealtimeDeltaEvent) => void;
      onPresenceChange: (online: OnlineMemberPresence[]) => void;
      onHeartPing: (fromNickname: string) => void;
      onDeskTreat?: (treat: {
        fromNickname: string;
        emoji: string;
        label: string;
      }) => void;
    }
  ) {
    const client = this.getClient();
    if (!client) return null;
    return subscribeBoardRealtime(client, boardId, me, handlers);
  }

  public applyDelta(
    current: CatyStoreData,
    delta: RealtimeDeltaEvent,
    userIdentifier?: string | null
  ) {
    return applyRealtimeDelta(current, delta, userIdentifier);
  }
}
