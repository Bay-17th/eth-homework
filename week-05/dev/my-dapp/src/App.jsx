import { useState } from "react";
import { ConnectButton } from "@rainbow-me/rainbowkit";
import { useAccount, useSendTransaction, useWaitForTransactionReceipt } from "wagmi";
import { parseEther, isAddress } from "viem";
import "./App.css";

function SendEth() {
  const { isConnected } = useAccount();
  const [to, setTo] = useState("");
  const [amount, setAmount] = useState("");
  const [validationError, setValidationError] = useState("");

  const { sendTransaction, data: txHash, isPending, error: sendError, reset } = useSendTransaction();
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({ hash: txHash });

  function handleSend() {
    setValidationError("");

    if (!isAddress(to)) {
      setValidationError("유효하지 않은 주소입니다.");
      return;
    }
    if (!amount || Number(amount) <= 0) {
      setValidationError("금액을 입력하세요.");
      return;
    }

    sendTransaction({ to, value: parseEther(amount) });
  }

  function handleReset() {
    reset();
    setTo("");
    setAmount("");
    setValidationError("");
  }

  function txStatus() {
    if (isPending) return "서명 대기 중...";
    if (isConfirming) return "블록 확인 중...";
    if (isSuccess) return "전송 완료!";
    if (sendError) return `오류: ${sendError.shortMessage ?? sendError.message}`;
    return null;
  }

  if (!isConnected) return <p>지갑을 연결하세요.</p>;

  return (
    <div className="send-form">
      <h2>ETH 전송</h2>

      <label>받는 주소</label>
      <input
        type="text"
        placeholder="0x..."
        value={to}
        onChange={(e) => setTo(e.target.value)}
        disabled={isPending || isConfirming}
      />

      <label>금액 (ETH)</label>
      <input
        type="number"
        placeholder="0.001"
        min="0"
        step="any"
        value={amount}
        onChange={(e) => setAmount(e.target.value)}
        disabled={isPending || isConfirming}
      />

      {validationError && <p className="status error">{validationError}</p>}

      {isSuccess ? (
        <button onClick={handleReset}>다시 전송</button>
      ) : (
        <button onClick={handleSend} disabled={isPending || isConfirming}>
          전송
        </button>
      )}

      {txStatus() && (
        <p className={`status ${isSuccess ? "success" : sendError ? "error" : ""}`}>
          {txStatus()}
        </p>
      )}

      {txHash && (
        <p className="status">
          Tx:{" "}
          <a
            href={`https://sepolia.etherscan.io/tx/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            {txHash.slice(0, 10)}...
          </a>
        </p>
      )}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <h1>ETH Transfer dApp</h1>
      <ConnectButton />
      <SendEth />
    </main>
  );
}
