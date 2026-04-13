// Factory 컨트랙트
export const FACTORY_ADDRESS = "0x63c5ED29c8BF61277542acB5f79672505382062d" as `0x${string}`;

export const FACTORY_ABI = [
  { type: "function", name: "createProject", inputs: [
    { name: "_goal", type: "uint256" },
    { name: "_deadline", type: "uint256" },
    { name: "_descriptions", type: "string[]" },
    { name: "_percentages", type: "uint256[]" },
  ], outputs: [{ name: "", type: "address" }], stateMutability: "nonpayable" },
  { type: "function", name: "getProjects", inputs: [], outputs: [{ name: "", type: "address[]" }], stateMutability: "view" },
  { type: "function", name: "getProjectCount", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "getCreatorProjects", inputs: [{ name: "_creator", type: "address" }], outputs: [{ name: "", type: "address[]" }], stateMutability: "view" },
  { type: "event", name: "ProjectCreated", inputs: [
    { name: "project", type: "address", indexed: true },
    { name: "creator", type: "address", indexed: true },
    { name: "goal", type: "uint256", indexed: false },
    { name: "deadline", type: "uint256", indexed: false },
  ], anonymous: false },
] as const;

// 개별 프로젝트 컨트랙트
export const MILESTONE_FUNDING_ABI = [
  { type: "function", name: "fund", inputs: [], outputs: [], stateMutability: "payable" },
  { type: "function", name: "submitMilestone", inputs: [], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "vote", inputs: [{ name: "approve", type: "bool" }], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "finalizeMilestone", inputs: [], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "claimRefund", inputs: [], outputs: [], stateMutability: "nonpayable" },
  { type: "function", name: "getProjectInfo", inputs: [], outputs: [
    { name: "_creator", type: "address" },
    { name: "_goal", type: "uint256" },
    { name: "_deadline", type: "uint256" },
    { name: "_totalFunded", type: "uint256" },
    { name: "_totalReleased", type: "uint256" },
    { name: "_state", type: "uint8" },
    { name: "_currentMilestone", type: "uint256" },
    { name: "_milestoneCount", type: "uint256" },
  ], stateMutability: "view" },
  { type: "function", name: "getMilestone", inputs: [{ name: "index", type: "uint256" }], outputs: [
    { name: "description", type: "string" },
    { name: "percentage", type: "uint256" },
    { name: "milestoneState", type: "uint8" },
    { name: "votingDeadline", type: "uint256" },
    { name: "approveVotes", type: "uint256" },
    { name: "rejectVotes", type: "uint256" },
  ], stateMutability: "view" },
  { type: "function", name: "getMilestoneCount", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "contributions", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "hasVoted", inputs: [{ name: "", type: "uint256" }, { name: "", type: "address" }], outputs: [{ name: "", type: "bool" }], stateMutability: "view" },
  { type: "function", name: "hasRefunded", inputs: [{ name: "", type: "address" }], outputs: [{ name: "", type: "bool" }], stateMutability: "view" },
  { type: "function", name: "creator", inputs: [], outputs: [{ name: "", type: "address" }], stateMutability: "view" },
  { type: "function", name: "state", inputs: [], outputs: [{ name: "", type: "uint8" }], stateMutability: "view" },
  { type: "function", name: "totalFunded", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "goal", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "deadline", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
  { type: "function", name: "VOTING_DURATION", inputs: [], outputs: [{ name: "", type: "uint256" }], stateMutability: "view" },
] as const;

export const PROJECT_STATE = ["Funding", "Active", "Completed", "Failed"] as const;
export const MILESTONE_STATE = ["Pending", "Voting", "Approved", "Rejected"] as const;

export const PROJECT_STATE_KO: Record<string, string> = {
  Funding: "모금 중",
  Active: "진행 중",
  Completed: "완료",
  Failed: "실패",
};

export const MILESTONE_STATE_KO: Record<string, string> = {
  Pending: "대기 중",
  Voting: "투표 진행 중",
  Approved: "승인됨",
  Rejected: "거부됨",
};
