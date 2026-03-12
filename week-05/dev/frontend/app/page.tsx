"use client";

import Image from "next/image";
import { Header } from "./components/Header";
import { BalanceCard } from "./components/BalanceCard";
import { SendEth } from "./components/SendEth";
import { Footer } from "./components/Footer";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col bg-zinc-50 font-sans dark:bg-zinc-950">
      <Header />
      <div className="flex justify-center">
        <Image src="/Pelican.png" alt="Pelican" width={300} height={300} />
      </div>
      <main className="mx-auto flex w-full max-w-2xl flex-1 flex-col gap-6 px-6 py-8">
        <BalanceCard />
        <SendEth />
      </main>
      <Footer />
    </div>
  );
}
