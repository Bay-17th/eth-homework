# Week 6 Quiz: Beacon Chain/Finality + Final Project Integration

> **제출 방법:** 이 파일을 복사하여 답변을 작성한 후, PR로 제출하세요.
> **평가 기준:** 개념 이해도 중심 - 6주간 배운 내용을 **통합**하여 설명하세요.

---

## 문제 1: Beacon Chain 역할 (객관식)

**답변:**
B) Beacon Chain은 이더리움의 **합의 계층(Consensus Layer)**으로, 검증자 등록/퇴장 관리, 블록 제안자 랜덤 선정, attestation 수집, 그리고 Casper FFG를 통한 블록 최종성(finality) 결정을 담당합니다. 스마트 컨트랙트 실행이나 상태 관리는 **실행 계층(Execution Layer)**의 역할입니다. 실행 계층은 EVM이 트랜잭션을 처리하고 상태 트리를 업데이트하며, 합의 계층은 "이 블록이 유효한가"를 검증자들의 투표로 확정합니다. 두 계층은 Engine API로 통신합니다.

---

## 문제 2: Finality 개념 (객관식)

**답변:**
C) Finality가 달성되면 해당 블록은 전체 검증자의 1/3 이상이 슬래싱되지 않는 한 절대 변경되지 않습니다. 이더리움 PoS에서 합의는 BFT(Byzantine Fault Tolerance) 기반으로, 전체 스테이킹의 2/3 이상이 특정 체크포인트에 동의하면 finalize됩니다. 이를 뒤집으려면 2/3 중 최소 1/3이 이전 attestation과 모순되는 투표를 해야 하므로, 해당 검증자들의 ETH가 슬래싱됩니다. 즉, finality를 뒤집는 비용이 전체 스테이킹의 1/3 이상(수십억 달러)이 되어 경제적으로 불가능합니다.

---

## 문제 3: 왜 Finality가 중요한가 (단답형)

**답변:**
1) 위 시나리오에서 거래소는 100 ETH를 내부 잔액에 반영했는데, 블록 재조직으로 입금 트랜잭션이 사라지면 거래소는 실제로 받지 않은 100 ETH를 사용자에게 크레딧한 셈이 됩니다. 사용자가 이 잔액으로 거래하거나 출금하면 거래소가 손실을 입습니다. 이것이 "이중 지불(double spend)" 공격의 핵심입니다.

2) Finality가 달성된 블록은 재조직이 불가능하므로, 거래소는 finality 이후에 입금을 확정하면 이 문제가 완전히 해결됩니다. "이 트랜잭션은 절대 사라지지 않는다"는 수학적 보장이 생깁니다.

3) 이더리움에서 finality까지 약 **2 Epoch = 12.8분**(1 Epoch = 32 Slots × 12초 = 6.4분)이 소요됩니다. 거래소들이 보통 "12~32 컨펌 대기"하는 이유가 이것입니다.

---

## 문제 4: 포크 선택 규칙 (단답형)

**답변:**
1) **Casper FFG**의 역할: 체크포인트(epoch 경계) 단위로 블록을 **finalize**합니다. 검증자 2/3 이상이 특정 체크포인트에 투표하면 해당 블록까지 영구 확정됩니다. "장기적 안전성(safety)"을 담당합니다.

2) **LMD-GHOST**의 역할: 아직 finalize되지 않은 블록들 사이에서 "지금 당장 어느 포크를 따를 것인가"를 결정합니다. 각 검증자의 최신 attestation을 기준으로 가장 많은 지지를 받는 포크를 선택합니다. "단기적 활성(liveness)"을 담당합니다.

3) Casper FFG만 있으면 finality 사이 구간(~12.8분)에 포크가 발생했을 때 어느 체인을 따를지 결정할 수 없어 네트워크가 멈춥니다. LMD-GHOST만 있으면 블록이 영구 확정되지 않아 아무리 오래된 블록도 재조직될 가능성이 남습니다. 둘을 결합해야 "빠른 포크 해결 + 영구 확정"이 모두 가능합니다.

---

## 문제 5: dApp 아키텍처 설계 (코드/아키텍처 문제)

**답변:**

```
1) 컴포넌트 구조:
   - App (Root Layout + Providers)
   - ConnectWallet (지갑 연결 버튼)
   - VoteStatus (찬성/반대 현황 표시)
   - VoteButton (찬성/반대 투표 실행)
   - TxStatus (트랜잭션 상태 표시)

2) 각 컴포넌트에서 사용할 hook:
   - 지갑 연결: ConnectButton (RainbowKit) + useAccount (wagmi)
   - 투표 현황 조회: useReadContract (functionName: 'yesVotes', 'noVotes')
   - 투표 실행: useWriteContract (functionName: 'voteYes' 또는 'voteNo')
   - 트랜잭션 확인: useWaitForTransactionReceipt (hash 추적)

3) Provider 계층 구조:
   WagmiProvider (config)
     → QueryClientProvider (queryClient)
       → RainbowKitProvider
         → App Components
```

**왜 이렇게 설계했나요:**
- `useReadContract`로 view 함수를 호출하면 가스 없이 현재 상태를 읽을 수 있습니다.
- `useWriteContract`로 상태 변경 트랜잭션을 보내고, 반환된 `hash`를 `useWaitForTransactionReceipt`에 전달하면 확인 상태를 추적합니다.
- 투표 성공 후 `refetch`를 호출해야 화면에 최신 데이터가 반영됩니다. 블록체인 데이터는 React 상태와 자동 동기화되지 않기 때문입니다.
- Provider 순서는 의존성 방향을 따릅니다: RainbowKit → wagmi → React Query 순으로 의존하므로, 가장 바깥에 WagmiProvider가 위치해야 합니다.

---

## 문제 6: 컨트랙트-프론트엔드 연동 (빈칸 채우기)

**답변:**
```typescript
import { useReadContract, useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

const votingABI = [
  { name: 'yesVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'noVotes', type: 'function', stateMutability: 'view', inputs: [], outputs: [{ type: 'uint256' }] },
  { name: 'voteYes', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
  { name: 'voteNo', type: 'function', stateMutability: 'nonpayable', inputs: [], outputs: [] },
] as const;

function VotingApp() {
  const { data: yesCount, refetch: refetchYes } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: 'yesVotes',
  });

  const { data: noCount, refetch: refetchNo } = useReadContract({
    address: '0x1234...5678',
    abi: votingABI,
    functionName: 'noVotes',
  });

  const { writeContract, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  if (isSuccess) {
    refetchYes();
    refetchNo();
  }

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

**데이터 흐름:**
1) 사용자가 "찬성 투표" 클릭 → `writeContract`가 MetaMask에 트랜잭션 서명 요청 → 사용자가 서명(isPending) → 트랜잭션이 네트워크에 제출 → 블록에 포함 대기(isConfirming) → 블록에 포함되어 실행 완료(isSuccess) → `refetch`로 최신 투표 수를 다시 읽어와 화면 업데이트

---

## 문제 7: 트랜잭션 흐름 디버깅 (취약점 찾기)

**1) 발견한 문제점:**
트랜잭션이 성공해도(`isSuccess = true`) `useReadContract`가 자동으로 데이터를 다시 가져오지 않습니다. 블록체인에서 투표 수는 업데이트되었지만, React 컴포넌트는 이전에 캐싱된 데이터를 그대로 표시합니다.

**2) 올바른 수정 방법:**
```typescript
import { useEffect } from 'react';

function FixedVoting() {
  const { data: voteCount, refetch } = useReadContract({
    address: '0x...',
    abi: votingABI,
    functionName: 'yesVotes',
  });

  const { writeContract, data: hash } = useWriteContract();
  const { isSuccess } = useWaitForTransactionReceipt({ hash });

  useEffect(() => {
    if (isSuccess) {
      refetch();
    }
  }, [isSuccess, refetch]);

  const handleVote = () => {
    writeContract({
      address: '0x...',
      abi: votingABI,
      functionName: 'voteYes',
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
블록체인 데이터는 서버의 실시간 데이터와 다릅니다. `useReadContract`는 한 번 호출하면 결과를 React Query 캐시에 저장하고, 일정 시간 동안 재요청하지 않습니다. 트랜잭션으로 온체인 상태가 바뀌어도 프론트엔드는 캐시된 데이터를 보여주므로, 명시적으로 `refetch()`를 호출하여 최신 상태를 가져와야 합니다.

---

## 문제 8: Beacon Chain 구조 (다이어그램 해석)

1) **합의 계층(CL)**은 검증자 관리, 블록 제안자 선정, attestation 수집, finality 결정 등 "누가 블록을 만들고, 어떤 체인이 정규 체인인가"를 결정합니다. **실행 계층(EL)**은 트랜잭션을 EVM에서 실행하고, 상태(계정 잔액, 컨트랙트 스토리지 등)를 업데이트합니다. CL은 "합의", EL은 "실행"을 각각 전담합니다.

2) Engine API를 통해: CL → EL로 "이 트랜잭션 목록으로 블록을 실행하라"는 요청을 보내고, EL → CL로 실행 결과(상태 루트, 영수증 루트 등)를 반환합니다. 또한 CL이 새 블록을 제안할 때 EL에게 실행 페이로드(execution payload)를 요청합니다.

3) 사용자가 트랜잭션을 전송하면: EL의 mempool에 트랜잭션이 들어갑니다. CL이 선정한 블록 제안자가 EL에게 실행 페이로드를 요청하면, EL이 mempool에서 트랜잭션을 선택하여 EVM으로 실행하고 결과를 CL에 반환합니다. CL은 이 페이로드를 포함한 블록을 네트워크에 제안하고, 검증자들이 attestation을 통해 블록을 확인합니다.

---

## 문제 9: Slot/Epoch 관계 (다이어그램 해석)

1) 1 Slot = **12초**, 1 Epoch = **32 Slots** = 384초 = **6.4분**입니다. 매 슬롯마다 1명의 검증자가 블록을 제안하고, 위원회(committee)가 attestation합니다.

2) **Checkpoint**는 각 Epoch의 첫 번째 Slot(Slot 0) 블록에서 발생합니다. Checkpoint는 Casper FFG의 투표 대상이 되는 지점으로, 검증자들은 "이전 checkpoint에서 현재 checkpoint까지의 체인이 유효하다"고 투표합니다. 충분한 투표(2/3 이상)가 모이면 해당 checkpoint가 justified → finalized 상태로 전환됩니다.

3) Finality가 달성되려면 **2 Epoch**이 필요하고, 시간으로는 약 **12.8분**입니다. 첫 번째 Epoch에서 checkpoint가 justified되고, 다음 Epoch에서 그 justified checkpoint가 finalized됩니다.

---

## 문제 10: dApp 전체 아키텍처 (다이어그램 해석)

1) 사용자가 "투표하기" 버튼 클릭 → React UI가 `useWriteContract`를 통해 wagmi에 트랜잭션 요청 → wagmi가 MetaMask(RainbowKit 커넥터)에 서명 요청 → 사용자가 서명 → wagmi가 RPC Provider(Alchemy/Infura)에 서명된 트랜잭션 전송 → RPC가 Full Node에 전파 → Full Node가 EVM에서 스마트 컨트랙트 함수 실행 → 상태 변경.

2) RPC Provider는 사용자와 이더리움 노드 사이의 **통신 중개자**입니다. 사용자가 직접 Full Node를 운영하지 않아도 블록체인과 상호작용할 수 있게 해줍니다. 없다면 사용자가 직접 Full Node를 설치하고 동기화해야 하는데(수백 GB 다운로드, 수 일 소요), 일반 사용자에게는 불가능합니다.

3) **전체 흐름:** 사용자가 트랜잭션에 서명하면 RPC를 통해 네트워크에 전파됩니다(전송). 블록 제안자가 이 트랜잭션을 mempool에서 선택하여 블록에 포함시키고, EVM이 실행합니다(실행). 다른 검증자들이 해당 블록에 attestation을 보내면 블록이 체인에 추가됩니다(블록 포함). 이후 2 Epoch(약 12.8분)이 지나 검증자 2/3 이상이 해당 checkpoint에 투표하면 블록이 finalized되어, 전체 스테이킹의 1/3 이상이 슬래싱되지 않는 한 절대 변경되지 않는 영구 상태가 됩니다(Finality).

---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 6주간 배운 내용을 **연결**지어 설명했는가?
