import { useAccount, useReadContract, useWriteContract } from "wagmi";
import { counterABI, COUNTER_ADDRESS } from "../abi/counter";

export function Counter() {
  const { address, isConnected } = useAccount();
  
  const { data: count, isLoading: isReading, refetch } = useReadContract({
    abi: counterABI,
    address: COUNTER_ADDRESS,
    functionName: "count",
  });

  const { writeContract: increment, isPending: isIncrementing, isSuccess: incrementSuccess } = useWriteContract();
  const { writeContract: decrement, isPending: isDecrementing, isSuccess: decrementSuccess } = useWriteContract();
  const { writeContract: reset, isPending: isResetting, isSuccess: resetSuccess } = useWriteContract();

  const handleIncrement = () => {
    increment({
      abi: counterABI,
      address: COUNTER_ADDRESS,
      functionName: "increment",
    });
  };

  const handleDecrement = () => {
    decrement({
      abi: counterABI,
      address: COUNTER_ADDRESS,
      functionName: "decrement",
    });
  };

  const handleReset = () => {
    reset({
      abi: counterABI,
      address: COUNTER_ADDRESS,
      functionName: "reset",
    });
  };

  const getTransactionStatus = () => {
    if (isIncrementing || isDecrementing || isResetting) return "pending";
    if (incrementSuccess || decrementSuccess || resetSuccess) return "success";
    return "idle";
  };

  const status = getTransactionStatus();

  return (
    <div style={{ padding: "20px", maxWidth: "500px", margin: "0 auto" }}>
      <h1>Counter dApp</h1>
      
      {!isConnected ? (
        <p>MetaMask를 연결해주세요</p>
      ) : (
        <>
          <div style={{ marginBottom: "20px" }}>
            <p>연결된 주소: {address}</p>
          </div>

          <div style={{ marginBottom: "20px", padding: "20px", border: "1px solid #ccc", borderRadius: "8px" }}>
            <h2>현재 카운트</h2>
            {isReading ? (
              <p>로딩 중...</p>
            ) : (
              <p style={{ fontSize: "48px", fontWeight: "bold" }}>{count?.toString() || "0"}</p>
            )}
            <button type="button" onClick={() => refetch()} style={{ marginTop: "10px" }}>
              새로고침
            </button>
          </div>

          <div style={{ display: "flex", gap: "10px", marginBottom: "20px" }}>
            <button type="button"
              onClick={handleIncrement} 
              disabled={isIncrementing}
              style={{ padding: "10px 20px", fontSize: "16px" }}
            >
              {isIncrementing ? "처리 중..." : "+1 증가"}
            </button>
            <button type="button"
              onClick={handleDecrement} 
              disabled={isDecrementing}
              style={{ padding: "10px 20px", fontSize: "16px" }}
            >
              {isDecrementing ? "처리 중..." : "-1 감소"}
            </button>
            <button type="button"
              onClick={handleReset} 
              disabled={isResetting}
              style={{ padding: "10px 20px", fontSize: "16px" }}
            >
              {isResetting ? "처리 중..." : "0으로 초기화"}
            </button>
          </div>

          <div style={{ padding: "10px", border: "1px solid #ccc", borderRadius: "8px", backgroundColor: "#f5f5f5" }}>
            <h3>트랜잭션 상태</h3>
            <p>
              상태: {" "}
              <span style={{ fontWeight: "bold", color: status === "success" ? "green" : status === "pending" ? "orange" : "gray" }}>
                {status === "idle" && "대기 중"}
                {status === "pending" && "처리 중 (confirming)"}
                {status === "success" && "완료 (success)"}
              </span>
            </p>
          </div>
        </>
      )}
    </div>
  );
}
