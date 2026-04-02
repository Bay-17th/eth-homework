# Week 6 퀴즈 답안

## 문제 1: Beacon Chain 역할 (객관식)

**답변: B**

Beacon Chain의 주요 역할은 **검증자 집합을 관리하고, 합의를 조정하며, 블록의 최종성(finality)을 결정하는 것**이다. Beacon Chain은 실행 계층처럼 EVM 스마트 컨트랙트를 직접 실행하는 계층이 아니라, 어떤 블록이 정당한 체인인지와 언제 되돌릴 수 없게 finality에 도달했는지를 결정하는 **합의 계층(Consensus Layer)** 의 중심 역할을 한다.

실행 계층(Execution Layer)은 트랜잭션을 실제로 실행하고 상태를 바꾸는 역할을 하고, Beacon Chain은 검증자와 attestation, checkpoint, finality를 통해 그 실행 결과가 어떤 순서로 canonical chain에 포함될지 결정한다.

---

## 문제 2: Finality 개념 (객관식)

**답변: C**

이더리움에서 Finality가 달성되면, 그 블록은 **전체 스테이킹된 ETH의 1/3 이상이 슬래싱되지 않는 한 사실상 되돌릴 수 없는 상태**가 된다. Ethereum docs 기준으로 finalized block을 뒤집으려면 매우 큰 경제적 비용이 필요하고, 이는 단순한 reorg와는 차원이 다른 보장이다.

1/3 이상 슬래싱이 언급되는 이유는, finalized chain을 뒤집는 대안 체인을 만들려면 검증자들의 모순된 투표가 필요하고 그 과정에서 대규모 슬래싱이 발생하기 때문이다. Finality는 거래소, 브리지, 대규모 dApp이 “이제 이 상태를 확정된 것으로 간주해도 된다”라고 판단하는 핵심 기준이다.

---

## 문제 3: 왜 Finality가 중요한가 (단답형)

**1) 위 시나리오에서 거래소에 어떤 문제가 발생하나요?**

거래소는 사용자의 100 ETH 입금을 이미 인정하고 내부 잔액을 올려줬는데, 나중에 reorg로 그 입금 트랜잭션이 사라지면 실제 온체인에서는 돈을 받은 적이 없는데도 내부 장부에는 사용자의 자산이 존재하게 된다. 즉, 거래소는 실질적으로 손실을 떠안거나 잘못된 잔액을 반영한 상태가 된다.

**2) Finality가 있으면 이 문제가 어떻게 해결되나요?**

거래소가 단순히 “몇 블록 포함”만 보는 것이 아니라 **finalized checkpoint 이후**를 기준으로 입금을 반영하면, 그 트랜잭션은 경제적으로 되돌리기 매우 어려운 상태가 된다. 그래서 나중에 입금이 사라지는 reorg 리스크를 크게 줄일 수 있다.

**3) 이더리움에서 Finality까지 얼마나 기다려야 하나요?**

Ethereum PoS에서 slot은 12초, epoch은 32 slot으로 약 6.4분이다. Finality는 checkpoint 간 2단계 업그레이드(정당화 → 최종화)가 필요하므로 보통 **약 2 epoch, 대략 12.8분 전후**를 기다리는 개념으로 설명할 수 있다.

---

## 문제 4: 포크 선택 규칙 (단답형)

**1) Casper FFG의 역할:**

Casper FFG는 checkpoint를 **justified / finalized** 상태로 업그레이드하는 finality 메커니즘이다. 즉, 어떤 블록이 단순히 체인에 포함된 수준을 넘어 “사실상 되돌릴 수 없는 상태”가 되게 만드는 역할을 담당한다.

**2) LMD-GHOST의 역할:**

LMD-GHOST는 여러 포크가 있을 때 **가장 많은 최신 attestation weight를 받은 체인 head**를 선택하는 fork choice 규칙이다. 즉, 지금 당장 어떤 체인이 canonical head인지 결정하는 실시간 선택 알고리즘이다.

**3) 왜 둘 다 필요한가 (한쪽만 있으면 어떤 문제?):**

Casper FFG만 있으면 head 선택이 둔하고, 네트워크 지연이나 일시적 포크 상황에서 “지금 어떤 체인을 따라야 하는지”를 빠르게 정하기 어렵다. 반대로 LMD-GHOST만 있으면 head는 고를 수 있지만, “언제 이 블록을 절대 되돌리지 않아도 되는가”라는 finality 보장이 약해진다. 그래서 Ethereum은 **실시간 head 선택은 LMD-GHOST, 되돌릴 수 없는 확정성은 Casper FFG**로 역할을 나눠 둘을 함께 쓴다.

---

## 문제 5: dApp 아키텍처 설계 (코드/아키텍처 문제)

```md
1) 컴포넌트 구조 (어떤 컴포넌트가 필요한가):

- Providers: WagmiProvider / QueryClientProvider / RainbowKitProvider를 감싸는 루트 provider
- Header: ConnectButton 등 지갑 연결 UI
- VotingPage: 전체 화면 컨테이너
- VoteStats: 찬성/반대 수 표시
- VoteActions: 찬성/반대 버튼
- VoteStatus: pending / confirming / success / error 상태 표시


2) 각 컴포넌트에서 사용할 wagmi/RainbowKit hook:
   - 지갑 연결: ConnectButton 또는 useConnect / useDisconnect / useAccount
   - 투표 현황 조회: useReadContract
   - 투표 실행: useWriteContract
   - 트랜잭션 확인: useWaitForTransactionReceipt


3) Provider 계층 구조:

WagmiProvider
  → QueryClientProvider
    → RainbowKitProvider
      → VotingPage
```

**왜 이렇게 설계했나요:**

지갑 연결, 체인 상태, contract read/write는 wagmi context가 있어야 하므로 가장 바깥에 `WagmiProvider`가 필요하다. wagmi의 비동기 읽기/쓰기 상태는 TanStack Query 위에서 움직이므로 `QueryClientProvider`가 그 안에 들어가야 하고, RainbowKit은 그 wagmi context를 이용해 지갑 UI를 제공하므로 가장 안쪽 provider로 두는 것이 자연스럽다.

UI는 읽기(`VoteStats`)와 쓰기(`VoteActions`)를 분리하면 상태 표시와 재사용성이 좋아지고, `VoteStatus`를 따로 두면 서명 중 / 확인 중 / 완료 메시지를 일관되게 보여줄 수 있다.

---

## 문제 6: 컨트랙트-프론트엔드 연동 (빈칸 채우기)

**답변:**

```typescript
import { useEffect } from "react";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";

const votingABI = [
  { name: "yesVotes", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "noVotes", type: "function", stateMutability: "view", inputs: [], outputs: [{ type: "uint256" }] },
  { name: "voteYes", type: "function", stateMutability: "nonpayable", inputs: [], outputs: [] },
  { name: "voteNo", type: "function", stateMutability: "nonpayable", inputs: [], outputs: [] },
] as const;

function VotingApp() {
  const { data: yesCount, refetch: refetchYes } = useReadContract({
    address: "0x1234...5678",
    abi: votingABI,
    functionName: "yesVotes",
  });

  const { data: noCount, refetch: refetchNo } = useReadContract({
    address: "0x1234...5678",
    abi: votingABI,
    functionName: "noVotes",
  });

  const { writeContract, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    void refetchYes();
    void refetchNo();
  }, [isSuccess, refetchNo, refetchYes]);

  const handleVoteYes = () => {
    writeContract({
      address: "0x1234...5678",
      abi: votingABI,
      functionName: "voteYes",
    });
  };

  return (
    <div>
      <h2>현재 투표 현황</h2>
      <p>찬성: {yesCount?.toString()}</p>
      <p>반대: {noCount?.toString()}</p>

      <button onClick={handleVoteYes} disabled={isPending || isConfirming}>
        {isPending ? "서명 중..." : isConfirming ? "확인 중..." : "찬성 투표"}
      </button>

      {isSuccess && <p>투표 완료!</p>}
    </div>
  );
}
```

**데이터 흐름을 설명하세요:**

사용자가 “찬성 투표” 버튼을 누르면 `useWriteContract`가 지갑 서명 요청을 보내고, 사용자가 승인하면 트랜잭션 해시가 나온다. 그 해시를 `useWaitForTransactionReceipt`가 추적해서 블록 포함 여부를 확인하고, 성공하면 `useEffect`에서 `refetchYes`, `refetchNo`를 호출해서 최신 온체인 값을 다시 읽어 화면을 갱신한다.

---

## 문제 7: 트랜잭션 흐름 디버깅 (취약점 찾기)

**1) 발견한 문제점:**

문제는 `useReadContract`가 한 번 읽은 값을 계속 들고 있고, 트랜잭션 성공 이후에도 그 값을 다시 읽어오지 않는다는 점이다. `isSuccess`가 true가 되었다고 해서 React가 자동으로 블록체인 상태를 다시 가져오는 것은 아니므로, `voteCount`는 이전 캐시 값을 그대로 보여줄 수 있다.

**2) 올바른 수정 방법:**

```typescript
import { useEffect } from "react";
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from "wagmi";

function FixedVoting() {
  const { data: voteCount, refetch } = useReadContract({
    address: "0x...",
    abi: votingABI,
    functionName: "yesVotes",
  });

  const { writeContract, data: hash } = useWriteContract();

  const { isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (!isSuccess) {
      return;
    }

    void refetch();
  }, [isSuccess, refetch]);

  const handleVote = () => {
    writeContract({
      address: "0x...",
      abi: votingABI,
      functionName: "voteYes",
    });
  };

  return (
    <div>
      <p>찬성: {voteCount?.toString()}</p>
      <button onClick={handleVote}>투표</button>
      {isSuccess && <p>투표 완료!</p>}
    </div>
  );
}
```

**3) refetch가 필요한 이유:**

블록체인 데이터는 React state와 달리 컴포넌트 내부 메모리에서 자동으로 변하지 않는다. `useReadContract`는 특정 시점의 온체인 값을 읽어온 것이므로, 트랜잭션이 성공한 뒤에는 **새 블록 상태를 기준으로 다시 읽기(refetch)** 해야 최신 값을 화면에 반영할 수 있다.

---

## 문제 8: Beacon Chain 구조 (다이어그램 해석)

**1) 합의 계층(CL)과 실행 계층(EL)의 역할 차이는 무엇인가요?**

합의 계층(CL)은 Beacon Chain과 검증자, attestation, finality를 관리하면서 “어떤 블록이 canonical chain인가”를 정하는 역할을 한다. 실행 계층(EL)은 실제 트랜잭션을 EVM에서 실행하고 상태(state)를 바꾸는 역할을 한다.

즉 CL은 “합의와 finality”, EL은 “실행과 상태 전이”를 담당한다.

**2) Engine API를 통해 두 계층이 주고받는 정보는 무엇인가요?**

Engine API를 통해 합의 계층은 실행 계층에 execution payload 검증이나 새 블록 실행 요청을 전달하고, 실행 계층은 그 payload가 유효한지와 실행 결과가 어떤지 응답한다. 쉽게 말하면, CL이 “이 블록을 쓰고 싶은데 유효하냐?”를 묻고, EL이 “이 트랜잭션 묶음을 실행한 결과 문제없다/문제있다”를 알려주는 통신 계층이다.

**3) 사용자가 트랜잭션을 전송하면 CL과 EL에서 각각 어떤 일이 일어나나요?**

사용자가 지갑으로 서명한 트랜잭션은 먼저 execution client로 가서 유효성 검사와 mempool 등록이 이루어지고, proposer가 이를 execution payload에 담아 블록 후보를 만든다. 그 다음 consensus layer에서 검증자들이 attestation을 보내고, fork choice와 Casper FFG를 통해 그 블록이 head로 채택되고 나중에는 finalized 상태에 도달한다.

---

## 문제 9: Slot/Epoch 관계 (다이어그램 해석)

**1) 1 Slot은 몇 초이고, 1 Epoch은 몇 개의 Slot으로 구성되나요?**

Ethereum PoS에서 1 slot은 **12초**이고, 1 epoch은 **32 slot**으로 구성된다. 따라서 1 epoch은 약 **6.4분**이다.

**2) Checkpoint는 언제 발생하며 어떤 역할을 하나요?**

Checkpoint는 각 epoch의 경계에서 사용되는 블록으로, docs 기준으로는 epoch의 첫 블록을 checkpoint로 본다. 이 checkpoint들은 Casper FFG가 justified/finalized 상태를 계산하는 기준점이 되며, finality를 판단하는 핵심 단위다.

**3) Finality가 달성되려면 몇 Epoch이 필요하고, 시간으로는 약 몇 분인가요?**

보통 한 checkpoint가 justified되고 다음 checkpoint가 그 위에 justified될 때 이전 checkpoint가 finalized되므로, 개념적으로 **약 2 epoch**을 거친다. 시간으로는 대략 **12.8분 전후**로 설명할 수 있다.

---

## 문제 10: dApp 전체 아키텍처 (다이어그램 해석)

**1) 사용자가 "투표하기" 버튼을 클릭하면, UI에서 스마트 컨트랙트까지 데이터가 어떤 경로로 전달되나요?**

React UI에서 버튼 클릭 이벤트가 발생하면 wagmi hook(`useWriteContract`)이 지갑에 서명 요청을 보내고, 사용자가 승인하면 RPC provider를 통해 Ethereum node로 트랜잭션이 전달된다. 그 노드는 실행 계층에서 컨트랙트 호출을 실행하고, 이후 합의 계층을 통해 블록에 포함되고 최종적으로 finality에 도달한다.

**2) RPC Provider(Alchemy/Infura)의 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?**

RPC provider는 프론트엔드가 직접 풀노드를 돌리지 않아도 JSON-RPC 요청을 보내 체인 상태를 읽고 트랜잭션을 전송할 수 있게 해주는 중간 계층이다. 이 provider가 없으면 프론트엔드가 블록체인에 읽기/쓰기 요청을 보낼 대상이 없어서 balance 조회, contract read, transaction submit이 모두 막힌다.

**3) 6주간 배운 내용을 종합하여, 트랜잭션이 전송 -> 실행 -> 블록 포함 -> Finality까지 거치는 전체 흐름을 설명하세요.**

사용자는 EOA 지갑으로 트랜잭션을 서명하고, 그 트랜잭션은 execution client의 mempool로 들어간다. proposer는 그 트랜잭션을 execution payload에 포함한 블록을 만들고, 다른 검증자들은 attestation을 보내 그 블록과 체인 head를 지지한다. 실행 계층에서는 EVM이 상태를 바꾸고, 합의 계층에서는 LMD-GHOST로 head를 고르고 Casper FFG로 checkpoint를 justified/finalized 하여, 결국 그 트랜잭션은 되돌리기 매우 어려운 finality 상태에 도달한다.
