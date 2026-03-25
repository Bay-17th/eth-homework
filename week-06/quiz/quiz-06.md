# Week 6 Quiz: Beacon Chain/Finality + Final Project Integration

> **제출 방법:** 이 파일을 복사하여 답변을 작성한 후, PR로 제출하세요.
> **평가 기준:** 개념 이해도 중심 - 6주간 배운 내용을 **통합**하여 설명하세요.

---

## 문제 1: Beacon Chain 역할 (객관식)

Beacon Chain의 **주요 역할**은 무엇인가요?

**보기:**
A) 스마트 컨트랙트를 실행하고 상태를 관리한다
B) 검증자를 관리하고 합의를 조정하며 블록 최종성을 결정한다
C) 트랜잭션 수수료를 계산하고 분배한다
D) 사용자의 지갑을 생성하고 개인키를 관리한다

**답변:**
<!--
정답 알파벳과 Beacon Chain이 "합의 계층(Consensus Layer)"으로서 하는 역할을 설명하세요.
실행 계층(Execution Layer)과의 차이도 언급하면 더 좋습니다.
--> B, 검증자관리: 누가 32 ETH를 예치(Stake)하고 검증자가 되었는지 명부를 관리합니다.
합의 및 최종성: 블록체인 네트워크 전체가 합의하게 만든다.
보상과 페널티: 검증을 잘한 사람에게는 이자를 주고, 나쁜 짓을 한 검증자의 돈을 Slashing하는 역할

반면 실행 계층은 실제 트랜잭션을 처리하고, 상태관리 역할을 한다.
---

## 문제 2: Finality 개념 (객관식)

이더리움에서 **Finality(최종성)**가 달성되면 어떤 상태인가요?

**보기:**
A) 트랜잭션이 mempool에 들어간 상태
B) 블록이 체인에 추가되었지만 아직 재조직(reorg)될 수 있는 상태
C) 전체 검증자의 1/3 이상이 슬래싱되지 않는 한 절대 변경되지 않는 상태
D) 24시간이 지나서 트랜잭션이 만료된 상태

**답변:**
<!--
정답 알파벳과 왜 "1/3 이상 슬래싱"이 조건인지 설명하세요.
Finality가 왜 중요한지도 언급하세요.
--> c, 블록이 변경되려면 최소 1/3이상의 이중투표가 필요한데, 이는 슬래싱의 대상이다. 
최종성은 금융 시스템의 신뢰도와 처리 속도를 극적으로 끌어올리는 핵심 기반이기 때문이다. 

---

## 문제 3: 왜 Finality가 중요한가 (단답형)

거래소나 dApp 개발자에게 **Finality**가 왜 중요한가요?
다음 시나리오를 예로 들어 설명하세요:

> 사용자가 거래소에 100 ETH를 입금하고, 거래소가 확인 후 내부 잔액에 반영했습니다.
> 그런데 나중에 블록 재조직(reorg)이 발생하여 입금 트랜잭션이 사라졌습니다.

**답변:**
<!--
1) 위 시나리오에서 거래소에 어떤 문제가 발생하나요?

2) Finality가 있으면 이 문제가 어떻게 해결되나요?

3) 이더리움에서 Finality까지 얼마나 기다려야 하나요?
-->
1. 100ETH 손실. 사용자는 이중지불 가능
2. 거래의 '절대적 확정'을 보장받아 마음 편하게 서비스를 운영할 수 있다.
3. 보통 약 12.8분 ~ 15분 정도가 소요


---

## 문제 4: 포크 선택 규칙 (단답형)

이더리움은 **Casper FFG**와 **LMD-GHOST** 두 가지 메커니즘을 결합합니다.
각각의 역할은 무엇이며, **왜** 둘 다 필요한가요?

**답변:**
<!--
1) Casper FFG의 역할:

2) LMD-GHOST의 역할:

3) 왜 둘 다 필요한가 (한쪽만 있으면 어떤 문제?):
-->
1. 이더리움 네트워크에 최종성(Finality)을 부여. 일정 구간(Epoch, 약 6.4분)마다 체크포인트를 설정하고 검증자들의 2/3 이상이 동의하면 최종성을 부여한다.
2. 네트워크에 포크가 생겼을 때, 어느 쪽이 진짜 메인 체인인지 결정하는 포크 선택 규칙. 가장 최근에 가장 많은 검증자들이 투표해서 무거워진 쪽이 진짜 체인이라고 빠르게 판단해서 체인이 멈추지 않고 계속 자라나게 해준다.
3. 생존성(멈추지 않고 계속 굴러가는가?)'과 안전성(기록이 절대 조작되지 않는가?)을 동시에 잡기 위해서 둘다 사용한다.

---

## 문제 5: dApp 아키텍처 설계 (코드/아키텍처 문제)

당신은 "간단한 투표 dApp"을 만들려고 합니다.
다음 요구사항을 읽고 **컴포넌트 구조**와 **사용할 hook**들을 설계하세요.

**요구사항:**
- 사용자가 지갑을 연결할 수 있다
- 현재 투표 현황(찬성/반대 수)을 조회할 수 있다
- 사용자가 찬성 또는 반대 투표를 할 수 있다
- 투표 후 결과가 화면에 즉시 반영된다

**답변:**

```
1) 컴포넌트 구조 (어떤 컴포넌트가 필요한가):
`App` (최상위 페이지 컴포넌트)
  ├── `Header` (로고 및 지갑 연결 버튼 배치)
  ├── `VoteStatus` (현재 찬성/반대 득표수를 보여주는 컴포넌트)
  └── `VoteActions` (찬성/반대 투표를 실행하는 버튼 컴포넌트)

2) 각 컴포넌트에서 사용할 wagmi/RainbowKit hook:
   - 지갑 연결: `<ConnectButton />` (RainbowKit 제공 UI 컴포넌트) 및 `useAccount` (현재 연결 상태 확인용)
   - 투표 현황 조회: `useReadContract` (스마트 컨트랙트의 투표수 읽기)
   - 투표 실행: `useWriteContract` (스마트 컨트랙트에 투표 트랜잭션 전송)
   - 트랜잭션 확인: `useWaitForTransactionReceipt` (트랜잭션이 블록에 기록되는지 대기)


3) Provider 계층 구조:
<WagmiProvider config={config}>
  <QueryClientProvider client={queryClient}>
    <RainbowKitProvider>
      <App /> (우리가 만든 투표 서비스 화면)
    </RainbowKitProvider>
  </QueryClientProvider>
</WagmiProvider>
```

**왜 이렇게 설계했나요:**
<!--
각 hook의 선택 이유와 데이터 흐름을 설명하세요.
-->
1. VoteStatus와 VoteActions: 데이터를 읽어오는 곳(Read)과 데이터를 변경하는 곳(Write)을 분리하면 코드가 훨씬 깔끔해지고 유지보수가 쉽다.
2. useWaitForTransactionReceipt: "투표 후 결과가 화면에 즉시 반영된다"라는 요구사항을 충족하기 위한 핵심 훅. 이 훅이 트랜잭션 성공(isSuccess)을 감지하면, Wagmi와 연결된 React Query가 알아서 useReadContract의 데이터를 Refetch하여 화면의 투표수를 즉시 1 올려준다.


---

## 문제 6: 컨트랙트-프론트엔드 연동 (빈칸 채우기)

다음 코드의 빈칸을 채워서 투표 컨트랙트와 프론트엔드를 연동하세요:

**Solidity 컨트랙트:**
```solidity
contract Voting {
    uint256 public yesVotes;
    uint256 public noVotes;

    function voteYes() external {
        yesVotes += 1;
    }

    function voteNo() external {
        noVotes += 1;
    }
}
```

**React 컴포넌트:**
```typescript
import { useReadContract, useWriteContract, _________________ } from 'wagmi';

const votingABI = [
  { name: 'yesVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'noVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'voteYes', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'voteNo', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
] as const;

function VotingApp() {
  // 찬성 투표 수 조회
  const { data: yesCount, refetch: refetchYes } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: '_________________',
  });

  // 반대 투표 수 조회
  const { data: noCount, refetch: refetchNo } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: '_________________',
  });

  // 투표 실행
  const { writeContract, data: hash, isPending } = useWriteContract();

  // 트랜잭션 확인 대기
  const { isLoading: isConfirming, isSuccess } = _________________({
    hash,
  });

  // 트랜잭션 성공 시 데이터 새로고침
  // TODO: isSuccess가 true가 되면 refetch를 호출해야 함

  const handleVoteYes = () => {
    writeContract({
      address: '0x1234...5678',
      abi: votingABI,
      functionName: '_________________',
    });
  };

  return (
    <div>
      <h2>현재 투표 현황</h2>
      <p>찬성: {_________________}</p>
      <p>반대: {noCount?.toString()}</p>

      <button onClick={handleVoteYes} disabled={isPending || isConfirming}>
        {isPending ? '서명 중...' : isConfirming ? '확인 중...' : '찬성 투표'}
      </button>

      {isSuccess && <p>투표 완료!</p>}
    </div>
  );
}
```

**답변:**
```typescript
// 완성된 코드를 여기에 작성하세요
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

const votingABI = [
  { name: 'yesVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'noVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'voteYes', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'voteNo', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
] as const;

function VotingApp() {
  // 찬성 투표 수 조회
  const { data: yesCount, refetch: refetchYes } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: 'yesVotes',
  });

  // 반대 투표 수 조회
  const { data: noCount, refetch: refetchNo } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: 'noVotes',
  });

  // 투표 실행
  const { writeContract, data: hash, isPending } = useWriteContract();

  // 트랜잭션 확인 대기
  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  // 트랜잭션 성공 시 데이터 새로고침
  // TODO: isSuccess가 true가 되면 refetch를 호출해야 함

  const handleVoteYes = () => {
    writeContract({
      address: '0x1234...5678',
      abi: votingABI,
      functionName: 'voteYes',
    });
  };

  return (
    <div>
      <h2>현재 투표 현황</h2>
      <p>찬성: {yesCount?.toString()}</p>
      <p>반대: {noCount?.toString()}</p>

      <button onClick={handleVoteYes} disabled={isPending || isConfirming}>
        {isPending ? '서명 중...' : isConfirming ? '확인 중...' : '찬성 투표'}
      </button>

      {isSuccess && <p>투표 완료!</p>}
    </div>
  );
}
```

**데이터 흐름을 설명하세요:**
<!--
1) 사용자가 "찬성 투표" 버튼 클릭 -> ... -> 화면 업데이트까지의 과정을 설명하세요.
-->
1. 사용자가 찬성 투표 버튼 클릭: handleVoteYes 함수가 실행->writeContract를 호출해 컨트랙트의 voteYes 함수 실행을 요청

2. 지갑 서명 대기 (isPending): Wagmi가 메타마스크 창을 띄움. 이때 사용자가 서명을 고민하는 동안 isPending이 true가 되어 버튼이 "서명 중..."으로 바뀐다.

3. 트랜잭션 전송 및 대기 (isConfirming): 사용자가 서명을 완료하면 트랜잭션 해시(hash)가 발급된다.. useWaitForTransactionReceipt가 이 해시를 추적하기 시작하며, 블록체인에 기록될 때까지 isConfirming이 true가 되어 버튼이 "확인 중..."으로 바뀐다.

3. 트랜잭션 성공 (isSuccess): 블록에 기록되면 isSuccess가 true로 바뀐다.

4. 데이터 새로고침 및 화면 업데이트: useEffect가 isSuccess가 true로 변한 것을 감지하고, refetchYes()를 호출. Wagmi가 블록체인에서 변경된 최신 투표수를 다시 읽어와 화면의 {yesCount?.toString()} 숫자를 즉시 업데이트한다.

---

## 문제 7: 트랜잭션 흐름 디버깅 (취약점 찾기)

다음 코드에서 **문제점**을 찾고 수정하세요. 사용자가 투표를 해도 화면이 업데이트되지 않습니다.

```typescript
// BAD CODE - 왜 화면이 업데이트되지 않나요?
function BrokenVoting() {
  const { data: voteCount } = useReadContract({
    address: '0x...',
    abi: votingABI,
    functionName: 'yesVotes',
  });

  const { writeContract, data: hash } = useWriteContract();

  const { isSuccess } = useWaitForTransactionReceipt({ hash });

  const handleVote = () => {
    writeContract({
      address: '0x...',
      abi: votingABI,
      functionName: 'voteYes',
    });
  };

  // isSuccess가 true가 되어도 voteCount가 업데이트되지 않음!

  return (
    <div>
      <p>찬성: {voteCount?.toString()}</p>
      <button onClick={handleVote}>투표</button>
      {isSuccess && <p>투표 완료!</p>}
    </div>
  );
}
```

**1) 발견한 문제점:**
<!--
왜 화면이 업데이트되지 않는지 설명하세요.
-->트랜잭션이 성공해서 isSuccess가 true로 바뀌어서 refetch하는 로직이 빠져있다.


**2) 올바른 수정 방법:**
```typescript
// GOOD CODE - 수정된 버전을 작성하세요
function BrokenVoting() {
  const { data: voteCount, refetch } = useReadContract({
    address: '0x...',
    abi: votingABI,
    functionName: 'yesVotes',
  });

  const { writeContract, data: hash } = useWriteContract();

  const { isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess) {
      refetch(); // 트랜잭션 성공 시 최신 데이터를 다시 불러옴
    }
  }, [isSuccess, refetch]);

  const handleVote = () => {
    writeContract({
      address: '0x...',
      abi: votingABI,
      functionName: 'voteYes',
    });
  };

  // isSuccess가 true가 되어도 voteCount가 업데이트되지 않음!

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
<!--
블록체인 데이터와 React 상태의 관계를 설명하세요.
-->
Wagmi(및 React Query)는 네트워크 비용과 로딩 시간을 줄이기 위해 한 번 읽어온 데이터를 임시로 캐싱해 두고 재사용하기에 isSuccess가 True가 되었을 때 수동으로 refetch함수를 호출하여 react에 반영해야한다.

---

## 문제 8: Beacon Chain 구조 (다이어그램 해석)

다음 다이어그램은 이더리움의 두 계층 구조를 보여줍니다:

```mermaid
graph TB
    subgraph CL["합의 계층 (Consensus Layer)"]
        BC["Beacon Chain"]
        VAL["검증자들"]
        BC --> VAL
    end

    subgraph EL["실행 계층 (Execution Layer)"]
        TX["트랜잭션"]
        EVM["EVM"]
        STATE["상태 (State)"]
        TX --> EVM --> STATE
    end

    CL <-->|"Engine API"| EL
```

**질문:**

1) **합의 계층(CL)**과 **실행 계층(EL)**의 역할 차이는 무엇인가요?
EL : 지갑 잔고나 컨트랙트의 데이터(State)를 최신 상태로 업데이트하는 역할
CL : 실제 트랜잭션 내용은 보지 않고, 네트워크의 검증자들을 관리, 블록을 합의하고 영구적으로 확정짓는 역할

2) **Engine API**를 통해 두 계층이 주고받는 정보는 무엇인가요?
CL -> EL 요청: 블록 제안시에 대기 중인 트랜잭션들을 모아서 블록 내용물(Payload) 생성 요청 또는 새 블록 안의 트랜잭션들이 정상적으로 실행되는지 검사 요청
EL -> CL 응답: CL이 전송한 트랜잭션을 EVM으로 돌려보고 정상임을 확인. 실행 후 변경된 최종 상태(State) 값을 알려주고 검증 결과나 실행 페이로드를 전달

3) 사용자가 트랜잭션을 전송하면 CL과 EL에서 각각 어떤 일이 일어나나요?
[1단계: EL 접수] 사용자가 지갑에서 서명한 트랜잭션은 먼저 EL의 대기실(Mempool)에 도착해서 대기
[2단계: EL 실행] 블록을 만들 시간이 되면, CL이 EL에게 트랜잭션들 모아서 실행해 달라고 요청. EL은 트랜잭션을 EVM에서 실행하고 상태(State)를 변경한 뒤, 그 결과 묶음을 CL에게 넘겨준다.
[3단계: CL 합의] CL은 EL이 넘겨준 결과물을 '비콘 블록(Beacon Block)'으로 포장하여 전 세계 네트워크에 방송한다. 다른 CL 검증자들이 이를 받아서 (자신들의 EL을 통해 한 번 더 검증한 뒤) 찬성 투표를 하고, 최종적으로 블록체인에 영구 기록한다.

---

## 문제 9: Slot/Epoch 관계 (다이어그램 해석)

다음 다이어그램은 Slot과 Epoch의 관계를 보여줍니다:

```mermaid
gantt
    title Epoch 구조 (6.4분)
    dateFormat X
    axisFormat %s

    section Epoch N
    Slot 0     :a1, 0, 12
    Slot 1     :a2, 12, 24
    Slot 2     :a3, 24, 36
    ...        :a4, 36, 372
    Slot 31    :a5, 372, 384

    section Checkpoint
    Epoch N 끝 :milestone, 384, 0
```

**질문:**

1) 1 Slot은 몇 초이고, 1 Epoch은 몇 개의 Slot으로 구성되나요?
12초, 32개

2) **Checkpoint**는 언제 발생하며 어떤 역할을 하나요?
매 epoch의 첫번째 블록이 생성될때마다 발생한다.
casper ffg의 투표 하는 기준점이 된다.
3) **Finality**가 달성되려면 몇 Epoch이 필요하고, 시간으로는 약 몇 분인가요?
2 epoch, 12.8분
첫 번째 에폭이 끝나서 검증자 2/3의 동의를 받으면 일단 '정당화(Justified)'라는 중간 승인 상태가 됨. 그 위에 한 에폭이 더 무사히 쌓여서 다음 투표까지 통과해야, 비로소 이전 에폭이 절대 뒤집히지 않는 '최종 확정(Finalized)' 상태가 됨.

---

## 문제 10: dApp 전체 아키텍처 (다이어그램 해석)

다음 다이어그램은 dApp의 전체 아키텍처를 보여줍니다:

```mermaid
graph LR
    subgraph Frontend["프론트엔드"]
        UI["React UI"]
        WAGMI["wagmi hooks"]
        RK["RainbowKit"]
    end

    subgraph Provider["Provider/RPC"]
        RPC["Alchemy/Infura RPC"]
    end

    subgraph Network["이더리움 네트워크"]
        NODE["Full Node"]
        BC2["Beacon Chain"]
        CONTRACT["스마트 컨트랙트"]
    end

    UI --> WAGMI
    WAGMI --> RPC
    RPC --> NODE
    NODE --> CONTRACT
    NODE <--> BC2

    RK --> WAGMI
```

**질문:**

1) 사용자가 **"투표하기" 버튼**을 클릭하면, UI에서 스마트 컨트랙트까지 데이터가 어떤 경로로 전달되나요?
UI (React) -> WAGMI (hooks) -> RPC (Alchemy/Infura) -> NODE (이더리움 풀 노드) -> CONTRACT (스마트 컨트랙트)

2) **RPC Provider**(Alchemy/Infura)의 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?
일반 웹 브라우저(프론트엔드)와 이더리움 블록체인 네트워크를 연결해 주는 통역사이자 게이트웨이다. 브라우저의 요청을 블록체인이 알아듣는 언어(JSON-RPC)로 번역해서 전달한다.
이게 없다면 개발자나 유저가 직접 수백 GB~수 TB에 달하는 이더리움 전체 데이터를 컴퓨터에 다운로드하고 24시간 내내 개인 풀 노드를 돌려야만 dApp에 접속할 수 있게 된다.

3) 6주간 배운 내용을 종합하여, 트랜잭션이 전송 -> 실행 -> 블록 포함 -> Finality까지 거치는 전체 흐름을 설명하세요.

① 전송 : 유저가 UI에서 투표를 하고 지갑(RainbowKit/MetaMask)으로 서명한다. 이 데이터는 RPC를 거쳐 이더리움 네트워크 노드들의 Mempool에 뿌려진다.

② 실행 : 블록을 만들 차례가 된 노드의 실행 계층(EL)이 mempool에서 투표 트랜잭션을 꺼내옴. 그리고 EVM을 돌려 실제로 투표수를 +1 하는 상태(State) 변경 작업을 처리한다.

③ 블록 포함 (Block Inclusion): 매 12초(1 Slot)마다 LMD-GHOST 알고리즘에 따라 검증자가 투표 결과가 반영된 새로운 블록을 제안하고 체인에 이어 붙인다.

④ 최종성 달성 (Finality): 블록이 포함된 후 약 12.8분(2 Epoch)이 지나면, 합의 계층(CL)의 Casper FFG 알고리즘이 작동. 전체 검증자의 2/3 이상이 해당 구간(Checkpoint)에 찬성 투표를 던지면, 투표 결과는 네트워크 상에서 절대 뒤집을 수 없는 최종 확정(Finalized) 상태가 됨.

---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 6주간 배운 내용을 **연결**지어 설명했는가?

---

## 6주 과정 축하합니다!

이 퀴즈를 완료하면 6주 이더리움 온보딩 이론 과정이 마무리됩니다.

**배운 것들:**
- Week 1: State, Account, EOA vs CA
- Week 2: Transaction, Signature, Security (Private Key)
- Week 3: EVM, Gas, Security (Reentrancy, CEI)
- Week 4: Block, Network, MPT, Security (Eclipse, 51%)
- Week 5: PoS, Validator, Consensus, RainbowKit
- Week 6: Beacon Chain, Finality, Full-stack Integration

**다음 단계:** 나만의 dApp 프로젝트를 시작하세요!
