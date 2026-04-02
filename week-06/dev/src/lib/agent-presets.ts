export type AgentPreset = {
  id: string;
  name: string;
  model: string;
  style: string;
  strength: number;
  discipline: number;
};

export const agentPresets: AgentPreset[] = [
  {
    id: "needle",
    name: "Needle",
    model: "gpt-4o-mini",
    style: "빠른 패치와 작은 수정에 강함",
    strength: 84,
    discipline: 76,
  },
  {
    id: "forge",
    name: "Forge",
    model: "gpt-4o-mini",
    style: "깊은 추적과 긴 컨텍스트 해석에 강함",
    strength: 82,
    discipline: 82,
  },
  {
    id: "sentinel",
    name: "Sentinel",
    model: "gpt-4o-mini",
    style: "안정적인 수정과 리스크 관리에 강함",
    strength: 78,
    discipline: 88,
  },
];

export function getAgentPreset(agentId: string) {
  return agentPresets.find((agent) => agent.id === agentId) ?? null;
}
