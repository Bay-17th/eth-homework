"use client";

import type { ComponentProps } from "react";
import { useMemo, useState } from "react";

import { agentPresets } from "@/lib/agent-presets";
import type { FightRoom } from "@/lib/room-types";

import { useRoomStore } from "@/components/room-store-provider";
import { useRoomContractActions } from "@/hooks/use-room-contract-actions";
import { useRoomContractStats } from "@/hooks/use-room-contract-stats";
import { useWalletSession } from "@/hooks/use-wallet-session";

function shortAddress(address: string | null | undefined) {
  if (!address) {
    return "미정";
  }

  return `${address.slice(0, 6)}...${address.slice(-4)}`;
}

function createRoomId() {
  const stamp = Date.now().toString(36).slice(-6);
  const salt = Math.random().toString(36).slice(2, 6);

  return `room-${stamp}${salt}`;
}

function resolvePlayerRole(room: FightRoom, walletAddress: string | undefined) {
  if (!walletAddress) {
    return null;
  }

  const normalizedAddress = walletAddress.toLowerCase();

  if (room.creatorWallet.toLowerCase() === normalizedAddress) {
    return "creator" as const;
  }

  if (room.challengerWallet?.toLowerCase() === normalizedAddress) {
    return "challenger" as const;
  }

  return null;
}

export function RoomDashboard() {
  const wallet = useWalletSession();
  const contract = useRoomContractActions();
  const stats = useRoomContractStats();
  const {
    createRoomRecord,
    hydrated,
    joinRoomRecord,
    rooms,
    startFightRecord,
    submitFightSetupRecord,
  } = useRoomStore();

  const [title, setTitle] = useState("");
  const [stakeEth, setStakeEth] = useState("0.01");
  const [formError, setFormError] = useState<string | null>(null);
  const [fightPendingRoomId, setFightPendingRoomId] = useState<string | null>(null);
  const [setupForms, setSetupForms] = useState<Record<string, { agentId: string; prompt: string }>>({});

  const openRooms = useMemo(() => rooms.filter((room) => room.status === "Open"), [rooms]);

  function getSetupForm(roomId: string) {
    return (
      setupForms[roomId] ?? {
        agentId: agentPresets[0]?.id ?? "needle",
        prompt: "",
      }
    );
  }

  function updateSetupForm(roomId: string, nextValue: Partial<{ agentId: string; prompt: string }>) {
    setSetupForms((currentState) => ({
      ...currentState,
      [roomId]: {
        ...getSetupForm(roomId),
        ...nextValue,
      },
    }));
  }

  const handleCreateRoom: NonNullable<ComponentProps<"form">["onSubmit"]> = async (event) => {
    event.preventDefault();
    setFormError(null);

    if (!wallet.isConnected || !wallet.address) {
      setFormError("먼저 지갑을 연결하세요.");
      return;
    }

    if (wallet.isWrongChain) {
      setFormError("Sepolia 네트워크로 전환하세요.");
      return;
    }

    if (!title.trim()) {
      setFormError("방 제목을 입력하세요.");
      return;
    }

    const roomId = createRoomId();

    try {
      const txHash = await contract.createRoomOnchain(roomId, stakeEth);
      await createRoomRecord({
        id: roomId,
        title: title.trim(),
        stakeEth,
        creatorWallet: wallet.address,
        reservationTx: txHash,
      });

      setTitle("");
      setStakeEth("0.01");
    } catch (error) {
      if (error instanceof Error && error.message.includes("does not match the target chain")) {
        setFormError("현재 지갑이 Sepolia가 아닙니다. 상단 버튼에서 Sepolia로 먼저 전환하세요.");
        return;
      }

      setFormError(error instanceof Error ? error.message : "방 생성에 실패했습니다.");
    }
  };

  async function handleJoinRoom(roomId: string, roomStakeEth: string) {
    setFormError(null);

    if (!wallet.isConnected || !wallet.address) {
      setFormError("먼저 지갑을 연결하세요.");
      return;
    }

    if (wallet.isWrongChain) {
      setFormError("Sepolia 네트워크로 전환하세요.");
      return;
    }

    try {
      const txHash = await contract.joinRoomOnchain(roomId, roomStakeEth);
      await joinRoomRecord(roomId, wallet.address, txHash);
    } catch (error) {
      if (error instanceof Error && error.message.includes("does not match the target chain")) {
        setFormError("현재 지갑이 Sepolia가 아닙니다. 상단 버튼에서 Sepolia로 먼저 전환하세요.");
        return;
      }

      setFormError(error instanceof Error ? error.message : "방 참가에 실패했습니다.");
    }
  }

  async function handleSubmitFightSetup(roomId: string) {
    setFormError(null);

    if (!wallet.address) {
      setFormError("먼저 지갑을 연결하세요.");
      return;
    }

    const setupForm = getSetupForm(roomId);

    if (!setupForm.prompt.trim()) {
      setFormError("프롬프트를 입력하세요.");
      return;
    }

    setFightPendingRoomId(roomId);

    try {
      await submitFightSetupRecord(roomId, wallet.address, setupForm.agentId, setupForm.prompt.trim());
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "에이전트 설정 전송에 실패했습니다.");
    } finally {
      setFightPendingRoomId(null);
    }
  }

  async function handleStartFight(roomId: string) {
    setFormError(null);
    setFightPendingRoomId(roomId);

    try {
      await startFightRecord(roomId);
    } catch (error) {
      setFormError(error instanceof Error ? error.message : "대결 시작에 실패했습니다.");
    } finally {
      setFightPendingRoomId(null);
    }
  }

  return (
    <main className="pb-20 pt-8 md:pb-28 md:pt-12">
      <section className="app-shell panel panel-strong p-8 md:p-10">
        <p className="eyebrow">Simple PvP Flow</p>
        <h1 className="mt-4 text-4xl font-semibold tracking-[-0.06em] md:text-6xl">
          지갑 연결하고 방 만들고, 서로 에이전트와 프롬프트를 고른 뒤 대결 시작
        </h1>
        <p className="mt-5 max-w-3xl text-base leading-8 text-[var(--muted)] md:text-lg">
          방이 매칭되면 각 플레이어가 자기 에이전트를 선택하고 프롬프트를 작성합니다. 양쪽 설정이 다 끝나면 대결 시작 버튼으로 승부를 실행할 수 있습니다.
        </p>

        <div className="mt-8 grid gap-4 md:grid-cols-4">
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--paper)] p-5">
            <p className="table-head">연결 상태</p>
            <p className="mt-2 text-2xl font-semibold">{wallet.isConnected ? "Connected" : "Disconnected"}</p>
          </div>
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--paper)] p-5">
            <p className="table-head">온체인 전체 방</p>
            <p className="mt-2 text-2xl font-semibold">{stats.totalRooms}</p>
          </div>
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--paper)] p-5">
            <p className="table-head">현재 오픈 방</p>
            <p className="mt-2 text-2xl font-semibold">{stats.openRoomsCount}</p>
          </div>
          <div className="rounded-[24px] border border-[var(--border)] bg-[var(--paper)] p-5">
            <p className="table-head">매칭 완료 방</p>
            <p className="mt-2 text-2xl font-semibold">{stats.totalJoinedRooms}</p>
          </div>
        </div>
      </section>

      <section className="app-shell mt-8 grid gap-6 xl:grid-cols-[0.9fr_1.1fr]">
        <section className="panel p-7 md:p-8">
          <p className="eyebrow">Create room</p>
          <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em]">싸우기 방 생성</h2>
          <p className="mt-4 text-sm leading-7 text-[var(--muted)]">
            방을 만들면 예약금이 컨트랙트에 잠기고, 시스템이 AI에게 어려운 공통 문제를 배정합니다. 두 플레이어는 같은 GPT 모델로 같은 문제를 풀고, 정답 여부와 응답 시간으로 승부를 가립니다.
          </p>

          <form className="mt-6 grid gap-4" onSubmit={handleCreateRoom}>
            <label className="field-shell">
              <span className="field-label">방 제목</span>
              <input className="field-input" value={title} onChange={(event) => setTitle(event.target.value)} placeholder="예: Python 버그 수정 1v1" />
            </label>

            <label className="field-shell">
              <span className="field-label">예약금 (ETH)</span>
              <input className="field-input" type="number" min="0.001" step="0.001" value={stakeEth} onChange={(event) => setStakeEth(event.target.value)} />
            </label>

            <div className="rounded-[22px] border border-[var(--border)] bg-[var(--paper)] p-4 text-sm leading-7 text-[var(--muted)]">
              <p>체인: {wallet.chainName}</p>
              <p>내 주소: {wallet.isConnected ? wallet.addressLabel : "지갑 미연결"}</p>
              <p>내 잔액: {wallet.balanceLabel ? `${wallet.balanceLabel} ${wallet.nativeSymbol}` : "--"}</p>
            </div>

            <button className="button-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={!wallet.isConnected || wallet.isWrongChain || contract.pendingAction !== null} type="submit">
              {contract.pendingAction === "create" ? "예약금 거는 중..." : "방 만들고 예약 걸기"}
            </button>
          </form>

          {wallet.errorText ? <p className="mt-4 text-sm leading-7 text-[var(--danger)]">{wallet.errorText}</p> : null}
          {contract.errorText ? <p className="mt-4 text-sm leading-7 text-[var(--danger)]">{contract.errorText}</p> : null}
          {formError ? <p className="mt-4 text-sm leading-7 text-[var(--danger)]">{formError}</p> : null}
        </section>

        <section className="panel p-7 md:p-8">
          <div className="flex items-center justify-between gap-4">
            <div>
              <p className="eyebrow">Fight rooms</p>
              <h2 className="mt-3 text-3xl font-semibold tracking-[-0.05em]">방 목록</h2>
            </div>
            <span className="pill">{openRooms.length} open / {rooms.length} total</span>
          </div>

          <div className="mt-6 grid gap-4">
            {!hydrated ? (
              <div className="rounded-[24px] border border-dashed border-[var(--border)] bg-[var(--paper)] p-5 text-sm text-[var(--muted)]">방 목록을 불러오는 중입니다...</div>
            ) : rooms.length === 0 ? (
              <div className="rounded-[24px] border border-dashed border-[var(--border)] bg-[var(--paper)] p-5 text-sm text-[var(--muted)]">아직 생성된 방이 없습니다. 첫 방을 만들어보세요.</div>
            ) : (
              rooms.map((room) => {
                const canJoin = room.status === "Open" && wallet.isConnected && !wallet.isWrongChain && wallet.address?.toLowerCase() !== room.creatorWallet.toLowerCase();
                const playerRole = resolvePlayerRole(room, wallet.address);
                const setupForm = getSetupForm(room.id);
                const creatorAgent = agentPresets.find((agent) => agent.id === room.creatorAgentId) ?? null;
                const challengerAgent = agentPresets.find((agent) => agent.id === room.challengerAgentId) ?? null;
                const challengerLabel = shortAddress(room.challengerWallet);
                const myAgentId = playerRole === "creator" ? room.creatorAgentId : playerRole === "challenger" ? room.challengerAgentId : null;
                const myPrompt = playerRole === "creator" ? room.creatorPrompt : playerRole === "challenger" ? room.challengerPrompt : null;
                const bothConfigured = Boolean(room.creatorAgentId && room.creatorPrompt && room.challengerAgentId && room.challengerPrompt);
                const winnerLabel =
                  typeof room.winnerWallet !== "string"
                    ? room.fightSummary?.startsWith("무승부")
                      ? "무승부"
                      : null
                    : room.winnerWallet.toLowerCase() === room.creatorWallet.toLowerCase()
                      ? `방장 승리 · ${shortAddress(room.creatorWallet)}`
                      : `참가자 승리 · ${challengerLabel}`;

                return (
                  <article key={room.id} className="rounded-[24px] border border-[var(--border)] bg-[var(--paper)] p-5">
                    <div className="flex flex-col gap-4 md:flex-row md:items-start md:justify-between">
                      <div>
                        <p className="eyebrow">{room.id}</p>
                        <h3 className="mt-2 text-2xl font-semibold tracking-[-0.05em]">{room.title}</h3>
                        <p className="mt-3 text-sm leading-7 text-[var(--muted)]">
                          {room.status === "Open"
                            ? "예약이 걸린 방입니다. 다른 사용자가 참가하면 바로 대결 준비 단계로 넘어갑니다."
                            : "참가자가 들어와서 매칭 완료된 방입니다. 이제 각자 에이전트와 프롬프트를 고를 수 있습니다."}
                        </p>
                      </div>
                      <span className={`rounded-full px-3 py-1 font-mono text-xs uppercase tracking-[0.16em] ${room.status === "Open" ? "bg-[rgba(196,109,43,0.14)] text-[var(--signal)]" : "bg-[rgba(27,122,69,0.12)] text-[var(--success)]"}`}>
                        {room.status === "Open" ? "Reserved" : "Fight Ready"}
                      </span>
                    </div>

                    <div className="mt-5 grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
                      <div>
                        <p className="table-head">예약금</p>
                        <p className="mt-2 font-semibold">{room.stakeEth} ETH</p>
                      </div>
                      <div>
                        <p className="table-head">방장</p>
                        <p className="mt-2 font-semibold">{shortAddress(room.creatorWallet)}</p>
                      </div>
                      <div>
                        <p className="table-head">참가자</p>
                        <p className="mt-2 font-semibold">{challengerLabel}</p>
                      </div>
                      <div>
                        <p className="table-head">체인</p>
                        <p className="mt-2 font-semibold">{room.chain}</p>
                      </div>
                      <div className="sm:col-span-2 xl:col-span-4">
                        <p className="table-head">온체인 기록</p>
                        <p className="mt-2 break-all text-sm text-[var(--muted)]">Reserve: {room.reservationTx} {room.joinTx ? `/ Join: ${room.joinTx}` : ""}</p>
                      </div>
                    </div>

                    <div className="mt-5 flex flex-wrap gap-3">
                      {room.status === "Open" ? (
                        <button className="button-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={!canJoin || contract.pendingAction !== null} onClick={() => void handleJoinRoom(room.id, room.stakeEth)} type="button">
                          {contract.pendingAction === "join"
                            ? "참가 중..."
                            : canJoin
                              ? "이 방에 참가하기"
                              : wallet.address?.toLowerCase() === room.creatorWallet.toLowerCase()
                                ? "내가 만든 방"
                                : "지갑 연결 후 참가"}
                        </button>
                      ) : (
                        <div className="w-full rounded-[24px] border border-[var(--border)] bg-[rgba(255,255,255,0.58)] p-4">
                          <div className="flex flex-wrap items-center justify-between gap-3">
                            <div>
                              <p className="table-head">Battle setup</p>
                              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">
                                {playerRole
                                  ? myAgentId && myPrompt
                                    ? bothConfigured
                                      ? room.fightStartedAt
                                        ? "대결이 시작됐고 결과가 계산되었습니다."
                                        : "양쪽 설정이 끝났습니다. 대결 시작 버튼을 눌러 승부를 실행하세요."
                                      : "내 설정을 제출했습니다. 상대방이 에이전트와 프롬프트를 고르는 중입니다."
                                    : "내 에이전트와 프롬프트를 먼저 제출하세요."
                                  : "현재 연결된 지갑은 이 방의 참가자가 아닙니다. 설정과 결과만 볼 수 있습니다."}
                              </p>
                            </div>
                            <span className="button-secondary">두 유저 입장 완료 - 대결 준비</span>
                          </div>

                          <div className="mt-4 rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                            <p className="table-head">공통 문제</p>
                            <p className="mt-2 text-lg font-semibold">{room.challengeTitle}</p>
                            <p className="mt-3 text-sm leading-7 text-[var(--muted)]">{room.challengePrompt}</p>
                          </div>

                          <div className="mt-4 grid gap-4 md:grid-cols-2">
                            <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                              <p className="table-head">방장 설정</p>
                              <p className="mt-2 font-semibold">{creatorAgent?.name ?? "미설정"}</p>
                              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{room.creatorPrompt ?? "아직 프롬프트를 입력하지 않았습니다."}</p>
                            </div>
                            <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                              <p className="table-head">참가자 설정</p>
                              <p className="mt-2 font-semibold">{challengerAgent?.name ?? "미설정"}</p>
                              <p className="mt-2 text-sm leading-7 text-[var(--muted)]">{room.challengerPrompt ?? "아직 프롬프트를 입력하지 않았습니다."}</p>
                            </div>
                          </div>

                          {playerRole && !myAgentId ? (
                            <div className="mt-4 grid gap-4 rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                              <label className="field-shell">
                                <span className="field-label">내 에이전트</span>
                                <select className="field-input" onChange={(event) => updateSetupForm(room.id, { agentId: event.target.value })} value={setupForm.agentId}>
                                  {agentPresets.map((agent) => (
                                    <option key={agent.id} value={agent.id}>
                                      {agent.name} / {agent.model}
                                    </option>
                                  ))}
                                </select>
                              </label>

                              <label className="field-shell">
                                <span className="field-label">내 프롬프트</span>
                                <textarea className="field-input min-h-[132px] resize-y" onChange={(event) => updateSetupForm(room.id, { prompt: event.target.value })} placeholder="같은 문제를 더 빠르고 정확하게 풀기 위한 전략 프롬프트를 입력하세요." value={setupForm.prompt} />
                              </label>

                              <button className="button-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={fightPendingRoomId === room.id} onClick={() => void handleSubmitFightSetup(room.id)} type="button">
                                {fightPendingRoomId === room.id ? "설정 제출 중..." : "에이전트/프롬프트 제출"}
                              </button>
                            </div>
                          ) : null}

                          {bothConfigured && !room.fightStartedAt ? (
                            <div className="mt-4 flex flex-wrap gap-3">
                              <button className="button-primary disabled:cursor-not-allowed disabled:opacity-60" disabled={fightPendingRoomId === room.id} onClick={() => void handleStartFight(room.id)} type="button">
                                {fightPendingRoomId === room.id ? "대결 시작 중..." : "대결 시작"}
                              </button>
                            </div>
                          ) : null}

                          {room.fightSummary ? (
                            <div className="mt-4 grid gap-4">
                              <p className="rounded-[18px] bg-[var(--accent-soft)] px-4 py-3 text-sm leading-7 text-[var(--foreground)]">
                                {winnerLabel ? `${winnerLabel} · ` : ""}
                                {room.fightSummary}
                                {room.judgeModel ? ` (judge: ${room.judgeModel})` : ""}
                              </p>

                              <div className="grid gap-4 md:grid-cols-3">
                                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                                  <p className="table-head">정답</p>
                                  <p className="mt-2 font-semibold">{room.revealedAnswer ?? "대결 후 공개"}</p>
                                </div>
                                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                                  <p className="table-head">방장 시간</p>
                                  <p className="mt-2 font-semibold">{room.creatorDurationMs ? `${room.creatorDurationMs} ms` : "--"}</p>
                                </div>
                                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                                  <p className="table-head">참가자 시간</p>
                                  <p className="mt-2 font-semibold">{room.challengerDurationMs ? `${room.challengerDurationMs} ms` : "--"}</p>
                                </div>
                              </div>

                              <div className="grid gap-4 md:grid-cols-2">
                                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                                  <p className="table-head">방장 최종 답</p>
                                  <p className="mt-2 font-semibold">{room.creatorFinalAnswer ?? "대결 시작 후 생성됩니다."}</p>
                                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{room.creatorBattleOutput ?? "풀이 설명은 대결 시작 후 생성됩니다."}</p>
                                </div>
                                <div className="rounded-[20px] border border-[var(--border)] bg-[var(--paper)] p-4">
                                  <p className="table-head">참가자 최종 답</p>
                                  <p className="mt-2 font-semibold">{room.challengerFinalAnswer ?? "대결 시작 후 생성됩니다."}</p>
                                  <p className="mt-4 text-sm leading-7 text-[var(--muted)]">{room.challengerBattleOutput ?? "풀이 설명은 대결 시작 후 생성됩니다."}</p>
                                </div>
                              </div>
                            </div>
                          ) : null}
                        </div>
                      )}
                    </div>
                  </article>
                );
              })
            )}
          </div>
        </section>
      </section>
    </main>
  );
}
