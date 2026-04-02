import type { Metadata } from "next";

import { RoomDashboard } from "@/components/room-dashboard";

export const metadata: Metadata = {
  title: "Fight Rooms",
  description: "Browse open fight rooms and join them with a connected wallet.",
};

export default function MatchesPage() {
  return <RoomDashboard />;
}
