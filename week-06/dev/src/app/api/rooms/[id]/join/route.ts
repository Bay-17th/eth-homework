import { NextResponse } from "next/server";

import { joinFightRoom } from "@/lib/server/room-store";

type JoinRoomRouteProps = {
  params: Promise<{ id: string }>;
};

export const dynamic = "force-dynamic";

export async function POST(request: Request, { params }: JoinRoomRouteProps) {
  const { id } = await params;
  const payload = await request.json();

  const room = await joinFightRoom(id, payload?.challengerWallet, payload?.joinTx);
  return NextResponse.json(room);
}
