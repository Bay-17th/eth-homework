"use client";

import { useEffect, useState } from "react";

export default function Countdown({ deadline }: { deadline: bigint }) {
  const [timeLeft, setTimeLeft] = useState("");

  useEffect(() => {
    const update = () => {
      const now = Math.floor(Date.now() / 1000);
      const end = Number(deadline);
      const diff = end - now;

      if (diff <= 0) {
        setTimeLeft("마감됨");
        return;
      }

      const days = Math.floor(diff / 86400);
      const hours = Math.floor((diff % 86400) / 3600);
      const minutes = Math.floor((diff % 3600) / 60);
      const seconds = diff % 60;

      if (days > 0) {
        setTimeLeft(`${days}일 ${hours}시간 ${minutes}분`);
      } else if (hours > 0) {
        setTimeLeft(`${hours}시간 ${minutes}분 ${seconds}초`);
      } else {
        setTimeLeft(`${minutes}분 ${seconds}초`);
      }
    };

    update();
    const interval = setInterval(update, 1000);
    return () => clearInterval(interval);
  }, [deadline]);

  const isExpired = timeLeft === "마감됨";

  return (
    <span className={isExpired ? "text-red-400" : "text-white"}>
      {timeLeft}
    </span>
  );
}
