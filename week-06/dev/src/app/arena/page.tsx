import type { Metadata } from "next";

import { RoomDashboard } from "@/components/room-dashboard";

export const metadata: Metadata = {
  title: "Create Fight Room",
  description: "Create a reserved fight room on Sepolia and wait for another player to join.",
};

export default function ArenaPage() {
  return <RoomDashboard />;
}
