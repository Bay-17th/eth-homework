export type FightRoomStatus = "Open" | "Matched";

export type FightRoom = {
  id: string;
  title: string;
  chain: "Sepolia";
  stakeEth: string;
  status: FightRoomStatus;
  creatorWallet: string;
  challengerWallet: string | null;
  createdAt: string;
  reservationTx: string;
  joinTx: string | null;
  challengeId: string;
  challengeTitle: string;
  challengePrompt: string;
  creatorAgentId: string | null;
  creatorPrompt: string | null;
  challengerAgentId: string | null;
  challengerPrompt: string | null;
  fightStartedAt: string | null;
  creatorFinalAnswer: string | null;
  challengerFinalAnswer: string | null;
  creatorDurationMs: number | null;
  challengerDurationMs: number | null;
  revealedAnswer: string | null;
  creatorBattleOutput: string | null;
  challengerBattleOutput: string | null;
  judgeModel: string | null;
  winnerWallet: string | null;
  fightSummary: string | null;
};

export type CreateFightRoomInput = {
  id: string;
  title: string;
  stakeEth: string;
  creatorWallet: string;
  reservationTx: string;
};
