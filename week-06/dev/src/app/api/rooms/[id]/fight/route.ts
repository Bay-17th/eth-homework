import { NextResponse } from "next/server";

import { startFight, submitFightConfiguration } from "@/lib/server/room-store";

type FightRouteProps = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: FightRouteProps) {
  const { id } = await params;
  const payload = await request.json();

  const room =
    payload?.action === "start"
      ? await startFight(id)
      : await submitFightConfiguration(
          id,
          payload?.fighterWallet,
          payload?.agentId,
          payload?.prompt,
        );

  return NextResponse.json(room);
}
