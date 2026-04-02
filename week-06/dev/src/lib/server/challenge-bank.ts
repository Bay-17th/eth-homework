import "server-only";

export type RaceChallenge = {
  id: string;
  title: string;
  prompt: string;
  expectedAnswer: string;
};

const raceChallenges: RaceChallenge[] = [
  {
    id: "digit-1-9999",
    title: "Digit counting trap",
    prompt:
      "Count how many times the digit 1 appears in all integers from 1 to 9999 inclusive. Return only the final numeric answer.",
    expectedAnswer: "4000",
  },
  {
    id: "mississippi-permutations",
    title: "Repeated-letter permutation count",
    prompt:
      "How many distinct permutations can be formed from the word MISSISSIPPI? Return only the final numeric answer.",
    expectedAnswer: "34650",
  },
  {
    id: "factorial-zeros-125",
    title: "Factorial zero count",
    prompt:
      "How many trailing zeros does 125! have? Return only the final numeric answer.",
    expectedAnswer: "31",
  },
  {
    id: "polygon-diagonals-47",
    title: "Polygon diagonal count",
    prompt:
      "How many diagonals does a 47-gon have? Return only the final numeric answer.",
    expectedAnswer: "1034",
  },
  {
    id: "divisible-or-not-both",
    title: "Inclusion-exclusion trap",
    prompt:
      "How many integers from 1 to 1000 inclusive are divisible by 3 or 5 but not both? Return only the final numeric answer.",
    expectedAnswer: "401",
  },
  {
    id: "triangular-threshold-7",
    title: "Triangular number threshold",
    prompt:
      "Find the smallest positive integer n such that 1+2+...+n is greater than 10000 and n is divisible by 7. Return only the final numeric answer.",
    expectedAnswer: "147",
  },
];

export function pickRaceChallenge(roomId: string) {
  const score = Array.from(roomId).reduce((sum, char) => sum + char.charCodeAt(0), 0);
  return raceChallenges[score % raceChallenges.length];
}

export function getRaceChallengeById(challengeId: string) {
  return raceChallenges.find((challenge) => challenge.id === challengeId) ?? null;
}
