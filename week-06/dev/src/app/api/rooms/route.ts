import { NextResponse } from "next/server";

import { createFightRoom, listFightRooms } from "@/lib/server/room-store";

export const dynamic = "force-dynamic";

export async function GET() {
  const rooms = await listFightRooms();
  return NextResponse.json(rooms);
}

export async function POST(request: Request) {
  const payload = await request.json();

  const room = await createFightRoom({
    id: payload?.id,
    title: payload?.title,
    stakeEth: payload?.stakeEth,
    creatorWallet: payload?.creatorWallet,
    reservationTx: payload?.reservationTx,
  });

  return NextResponse.json(room, { status: 201 });
}
