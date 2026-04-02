import "server-only";

import type { AgentPreset } from "@/lib/agent-presets";

const OPENAI_MODEL = process.env.OPENAI_MODEL ?? "gpt-4o-mini";
const OPENAI_API_KEY = process.env.OPENAI_API_KEY;

type OpenAIChatResponse = {
  choices?: Array<{
    message?: {
      content?: string | null;
    };
  }>;
};

type ParsedSolverResult = {
  finalAnswer: string;
  reasoning: string;
};

type SolverRunResult = ParsedSolverResult & {
  durationMs: number;
};

type RaceBattleResult = {
  creatorFinalAnswer: string;
  creatorReasoning: string;
  creatorDurationMs: number;
  challengerFinalAnswer: string;
  challengerReasoning: string;
  challengerDurationMs: number;
  winner: "creator" | "challenger" | "draw";
  summary: string;
  judgeModel: string;
};

function ensureOpenAIKey() {
  if (!OPENAI_API_KEY) {
    throw new Error("OPENAI_API_KEY is required for GPT battles.");
  }

  return OPENAI_API_KEY;
}

async function callOpenAIJson({
  systemPrompt,
  userPrompt,
}: {
  systemPrompt: string;
  userPrompt: string;
}) {
  const apiKey = ensureOpenAIKey();

  const response = await fetch("https://api.openai.com/v1/chat/completions", {
    method: "POST",
    headers: {
      "content-type": "application/json",
      authorization: `Bearer ${apiKey}`,
    },
    body: JSON.stringify({
      model: OPENAI_MODEL,
      response_format: { type: "json_object" },
      messages: [
        {
          role: "system",
          content: systemPrompt,
        },
        {
          role: "user",
          content: userPrompt,
        },
      ],
      temperature: 0.2,
      max_tokens: 700,
    }),
  });

  if (!response.ok) {
    if (response.status === 429) {
      throw new Error("OpenAI API quota is exhausted or rate-limited (429). Please use another OpenAI key or wait for quota reset.");
    }

    throw new Error(`OpenAI request failed with status ${response.status}.`);
  }

  const payload = (await response.json()) as OpenAIChatResponse;
  const text = payload.choices?.[0]?.message?.content?.trim() ?? "";

  if (!text) {
    throw new Error("OpenAI returned an empty response.");
  }

  return text;
}

function normalizeAnswer(value: string) {
  return value.toLowerCase().replace(/[\s,\.]/g, "");
}

async function runSolver({
  role,
  agent,
  strategyPrompt,
  challengeTitle,
  challengePrompt,
}: {
  role: "creator" | "challenger";
  agent: AgentPreset;
  strategyPrompt: string;
  challengeTitle: string;
  challengePrompt: string;
}) {
  const startedAt = Date.now();
  const responseText = await callOpenAIJson({
    systemPrompt:
      "You are competing in a strict reasoning race. Solve the exact problem, keep your reasoning concise, and return strict JSON only.",
    userPrompt: `Role: ${role}\nShared model: ${OPENAI_MODEL}\nAgent persona: ${agent.name}\nAgent style: ${agent.style}\nStrategy prompt: ${strategyPrompt}\n\nChallenge title: ${challengeTitle}\nChallenge: ${challengePrompt}\n\nReturn JSON exactly in this shape:\n{"finalAnswer":"exact final answer only","reasoning":"short Korean reasoning"}`,
  });
  const durationMs = Date.now() - startedAt;

  const parsed = JSON.parse(responseText) as ParsedSolverResult;

  if (!parsed.finalAnswer || !parsed.reasoning) {
    throw new Error("OpenAI solver returned invalid JSON.");
  }

  return {
    ...parsed,
    durationMs,
  } satisfies SolverRunResult;
}

function resolveWinner({
  expectedAnswer,
  creator,
  challenger,
}: {
  expectedAnswer: string;
  creator: SolverRunResult;
  challenger: SolverRunResult;
}) {
  const normalizedExpected = normalizeAnswer(expectedAnswer);
  const creatorCorrect = normalizeAnswer(creator.finalAnswer) === normalizedExpected;
  const challengerCorrect = normalizeAnswer(challenger.finalAnswer) === normalizedExpected;

  if (creatorCorrect && !challengerCorrect) {
    return {
      winner: "creator" as const,
      summary: `정답은 ${expectedAnswer}입니다. 방장이 정답을 맞췄고 참가자는 틀렸습니다.`,
    };
  }

  if (!creatorCorrect && challengerCorrect) {
    return {
      winner: "challenger" as const,
      summary: `정답은 ${expectedAnswer}입니다. 참가자가 정답을 맞췄고 방장은 틀렸습니다.`,
    };
  }

  if (creatorCorrect && challengerCorrect) {
    if (creator.durationMs === challenger.durationMs) {
      return {
        winner: "draw" as const,
        summary: `두 플레이어 모두 정답 ${expectedAnswer}를 맞췄고 응답 시간도 동일했습니다.`,
      };
    }

    const creatorWins = creator.durationMs < challenger.durationMs;
    return {
      winner: creatorWins ? ("creator" as const) : ("challenger" as const),
      summary: `두 플레이어 모두 정답 ${expectedAnswer}를 맞췄고, ${creatorWins ? "방장" : "참가자"}이 더 빠르게 답했습니다.`,
    };
  }

  return {
    winner: "draw" as const,
    summary: `두 플레이어 모두 정답 ${expectedAnswer}를 맞추지 못했습니다.`,
  };
}

export async function runFightWithGPT({
  creatorAgent,
  creatorPrompt,
  challengerAgent,
  challengerPrompt,
  challengeTitle,
  challengePrompt,
  expectedAnswer,
}: {
  creatorAgent: AgentPreset;
  creatorPrompt: string;
  challengerAgent: AgentPreset;
  challengerPrompt: string;
  challengeTitle: string;
  challengePrompt: string;
  expectedAnswer: string;
}) {
  const [creator, challenger] = await Promise.all([
    runSolver({
      role: "creator",
      agent: creatorAgent,
      strategyPrompt: creatorPrompt,
      challengeTitle,
      challengePrompt,
    }),
    runSolver({
      role: "challenger",
      agent: challengerAgent,
      strategyPrompt: challengerPrompt,
      challengeTitle,
      challengePrompt,
    }),
  ]);

  const resolution = resolveWinner({
    expectedAnswer,
    creator,
    challenger,
  });

  return {
    creatorFinalAnswer: creator.finalAnswer,
    creatorReasoning: creator.reasoning,
    creatorDurationMs: creator.durationMs,
    challengerFinalAnswer: challenger.finalAnswer,
    challengerReasoning: challenger.reasoning,
    challengerDurationMs: challenger.durationMs,
    winner: resolution.winner,
    summary: resolution.summary,
    judgeModel: OPENAI_MODEL,
  } satisfies RaceBattleResult;
}
