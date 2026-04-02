import { useEffect } from "react";
import { useAccount, useConnect, useDisconnect, useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";
import { COUNTER_ADDRESS, COUNTER_ABI } from "./abi";
import "./App.css";

function ConnectButton() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();

  if (isConnected) {
    return (
      <div className="account">
        <span>{address.slice(0, 6)}...{address.slice(-4)}</span>
        <button onClick={() => disconnect()}>연결 해제</button>
      </div>
    );
  }

  return (
    <button onClick={() => connect({ connector: connectors[0] })}>
      MetaMask 연결
    </button>
  );
}

function Counter() {
  const { isConnected } = useAccount();

  // count 읽기 (3초마다 자동 갱신)
  const { data: count, isLoading: isReading, error: readError, refetch } = useReadContract({
    address: COUNTER_ADDRESS,
    abi: COUNTER_ABI,
    functionName: "count",
    query: { refetchInterval: 3000 },
  });

  // 트랜잭션 전송
  const { writeContract, data: txHash, isPending } = useWriteContract();

  // 트랜잭션 확인 대기
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash: txHash,
  });

  // 성공 시 count 재조회
  useEffect(() => {
    if (isSuccess) refetch();
  }, [isSuccess]);

  function send(functionName) {
    writeContract({
      address: COUNTER_ADDRESS,
      abi: COUNTER_ABI,
      functionName,
    });
  }

  // 트랜잭션 상태 메시지
  function txStatus() {
    if (isPending) return "서명 대기 중...";
    if (isConfirming) return "블록 확인 중...";
    if (isSuccess) return "트랜잭션 성공!";
    return null;
  }

  if (!isConnected) return <p>지갑을 연결하세요.</p>;

  return (
    <div className="counter">
      <div className="count-display">
        {isReading ? "로딩 중..." : readError ? "읽기 실패 (주소 확인)" : count?.toString() ?? "-"}
      </div>

      <div className="buttons">
        <button onClick={() => send("decrement")} disabled={isPending || isConfirming}>
          -
        </button>
        <button onClick={() => send("increment")} disabled={isPending || isConfirming}>
          +
        </button>
      </div>

      {txStatus() && <p className="status">{txStatus()}</p>}
    </div>
  );
}

export default function App() {
  return (
    <main>
      <h1>Counter dApp</h1>
      <ConnectButton />
      <Counter />
    </main>
  );
}
