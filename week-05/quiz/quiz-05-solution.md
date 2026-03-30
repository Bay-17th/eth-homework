# Week 5 퀴즈 답안

## 문제 1: PoS 개념 (객관식)

**답변: B**

이더리움이 PoW에서 PoS로 전환한 가장 큰 이유는 에너지 소비를 크게 줄이면서도 네트워크 보안을 유지하거나 더 강화할 수 있기 때문이다. PoW는 채굴 경쟁을 위해 막대한 전력과 특수 하드웨어가 필요하지만, PoS는 ETH를 스테이킹한 검증자가 블록을 제안하고 증명하므로 이런 낭비를 줄일 수 있다.

즉, PoS의 핵심은 단순히 속도를 10배 높이거나 블록 크기를 키우는 것이 아니라, 전력 집약적인 채굴을 없애고 더 효율적인 방식으로 합의를 이루는 데 있다. 실제로 Ethereum은 PoS 전환으로 에너지 사용량을 약 99.95% 줄인 것으로 설명한다.

---

## 문제 2: 검증자 역할 (객관식)

**답변: B**

이더리움 PoS에서 검증자의 두 가지 핵심 역할은 **블록 제안(Proposing)** 과 **블록 증명(Attesting)** 이다. 블록 제안은 특정 슬롯에서 선택된 검증자가 새 블록을 만들어 네트워크에 전파하는 역할이다.

블록 증명은 다른 검증자들이 그 블록이 유효하고 현재 가장 적절한 체인 위에 있다고 판단하면 투표(Attestation)를 보내는 것이다. 이 투표들이 모여 어떤 체인이 정규 체인인지 결정되고, 체크포인트 finality에도 사용된다.

---

## 문제 3: 왜 PoW에서 PoS로? (단답형)

**자격 증명 방식:**
- **PoW:** 누가 블록을 만들 자격이 있는지는 계산 능력(해시파워)으로 결정된다. 더 많은 전기와 더 좋은 장비를 투입할수록 블록을 만들 확률이 높아진다.
- **PoS:** 누가 블록을 만들고 증명할 자격이 있는지는 스테이킹한 ETH와 검증자 참여 상태로 결정된다. 즉, 계산 경쟁 대신 경제적 담보를 예치한 사람이 합의에 참여한다.

**보안 보장 방식:**
- **PoW:** 공격하려면 막대한 해시파워와 전기를 지속적으로 투입해야 하므로 공격 비용이 물리적으로 매우 크다.
- **PoS:** 공격하려면 많은 ETH를 확보해 스테이킹해야 하고, 부정행위를 하면 슬래싱으로 자기 자산을 잃는다. 그래서 보안이 전기 낭비가 아니라 경제적 패널티와 담보 손실 위험으로 유지된다.

---

## 문제 4: 슬래싱의 목적 (단답형)

**1) 슬래싱 조건 (2가지):**
- 같은 슬롯에서 서로 다른 두 블록을 제안하는 경우(이중 제안, proposer equivocation)
- 서로 모순되는 attestation을 제출하는 경우(상충되는 투표, 예: double vote / surround vote)

**2) 슬래싱이 필요한 이유:**

PoS에서는 채굴 장비나 전기처럼 물리적 비용을 쓰지 않기 때문에, 처벌이 없으면 검증자가 여러 포크에 동시에 서명해도 잃는 것이 거의 없는 "nothing at stake" 문제가 생긴다. 그러면 검증자들이 여러 체인을 동시에 밀어주는 행동을 할 수 있고, 포크가 길게 유지되거나 합의 안정성이 크게 흔들릴 수 있다.

슬래싱은 이런 행동에 직접적인 금전 손실을 부과해서, 검증자가 정직한 체인 하나에만 참여하도록 강제한다. 즉, PoS에서 보안을 유지하는 핵심 장치가 슬래싱이다.

---

## 문제 5: 체인 선택 규칙 (단답형)

**1) LMD-GHOST 원리:**

LMD-GHOST는 모든 검증자의 **가장 최근 attestation** 만 보고, 어느 포크가 더 많은 지지(weight)를 받았는지 비교해 정규 체인을 고른다. 직관적으로는 루트나 정당화된 체크포인트에서 시작해서, 매 단계마다 가장 많은 최신 투표가 실린 자식 블록 쪽으로 내려가며 head를 결정하는 방식이다.

즉, 단순히 "가장 긴 체인"을 고르는 것이 아니라, **가장 많은 최신 검증자 지분이 지지하는 포크** 를 고르는 규칙이다.

**2) 최근 메시지 사용 이유:**

검증자의 오래된 메시지까지 계속 반영하면, 한 검증자의 예전 투표가 현재 선택에 중복 영향을 주거나 이미 바뀐 관점을 계속 끌고 오게 된다. 그러면 현재 네트워크 상태를 제대로 반영하지 못하고, 포크 선택이 느려지거나 공격자가 오래된 메시지를 이용해 혼란을 만들 수 있다.

그래서 LMD-GHOST는 각 검증자의 **가장 최신 메시지 하나만** 사용해서, 현재 시점의 체인 선호를 가장 정확하게 반영한다.

---

## 문제 6: RainbowKit Provider 계층 (빈칸 채우기)

**답변:**

```typescript
'use client';

import '@rainbow-me/rainbowkit/styles.css';

import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { config } from '@/config/wagmi';

const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        <WagmiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider>
              {children}
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagmiProvider>
      </body>
    </html>
  );
}
```

**왜 이 순서인가요:**

`WagmiProvider`가 가장 바깥에서 wagmi config와 지갑 관련 context를 제공해야 한다. 그 위에서 `QueryClientProvider`가 wagmi hook들이 사용할 캐시와 비동기 상태 관리 기반을 제공하고, 마지막으로 `RainbowKitProvider`가 그 wagmi context를 소비하면서 지갑 UI를 구성한다.

순서가 잘못되면 `RainbowKitProvider` 또는 하위 컴포넌트가 wagmi context를 찾지 못해 `Cannot find WagmiContext` 같은 오류가 나거나, QueryClient가 없어서 쿼리 훅이 정상적으로 동작하지 않을 수 있다.

---

## 문제 7: Provider 순서 버그 (취약점 찾기)

**1) 발견한 문제점:**

- `RainbowKitProvider`가 `WagmiProvider` 바깥에 있어서 provider 순서가 잘못되었다.
- `QueryClientProvider`도 보통 `WagmiProvider` 안쪽에 두고 wagmi 관련 훅이 같은 트리 안에서 동작하도록 구성하는 것이 맞다.

**2) 왜 이것이 문제인가:**

RainbowKit은 내부적으로 wagmi context를 사용해 지갑 연결 상태와 체인 정보를 읽는다. 그런데 `RainbowKitProvider`가 `WagmiProvider`보다 바깥에 있으면 필요한 wagmi context가 아직 제공되지 않은 상태가 되어, 지갑 관련 UI 또는 하위 hook이 제대로 동작하지 않는다.

그 결과 `Cannot find WagmiContext` 같은 오류가 발생하거나, 지갑 연결/체인 전환/계정 표시 기능이 깨질 수 있다.

**3) 올바른 수정 방법:**

```typescript
'use client';

import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { config } from '@/config/wagmi';

const queryClient = new QueryClient();

export default function Providers({ children }) {
  return (
    <WagmiProvider config={config}>
      <QueryClientProvider client={queryClient}>
        <RainbowKitProvider>
          {children}
        </RainbowKitProvider>
      </QueryClientProvider>
    </WagmiProvider>
  );
}
```

---

## 문제 8: 트랜잭션 상태 처리 (빈칸 채우기)

**답변:**

```typescript
'use client';

import { useWriteContract, useWaitForTransactionReceipt } from 'wagmi';

const abi = [
  {
    name: 'increment',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
] as const;

function IncrementButton() {
  const { writeContract, data: hash, isPending } = useWriteContract();

  const { isLoading: isConfirming, isSuccess } = useWaitForTransactionReceipt({
    hash,
  });

  return (
    <div>
      <button
        onClick={() =>
          writeContract({
            address: '0x1234...5678',
            abi,
            functionName: 'increment',
          })
        }
        disabled={isPending || isConfirming}
      >
        {isPending ? '서명 대기 중...' : isConfirming ? '확인 중...' : '증가'}
      </button>

      {isSuccess && <p>트랜잭션 성공!</p>}
    </div>
  );
}
```

**트랜잭션 상태 흐름을 설명하세요:**

1. **isPending 상태:** 사용자가 버튼을 눌러 트랜잭션을 보냈고, 아직 지갑에서 서명 승인 중이거나 전송 요청이 처리 중인 상태다.
2. **isConfirming 상태:** 트랜잭션 해시는 나왔지만 아직 블록에 포함되고 충분히 확인되기를 기다리는 상태다.
3. **isSuccess 상태:** 트랜잭션 receipt가 정상적으로 확인되어 블록에 포함되었고, 사용자에게 성공 메시지를 보여줄 수 있는 상태다.

---

## 문제 9: 검증자 생애주기 (다이어그램 해석)

**1) Active 상태에서 검증자가 수행하는 주요 활동은 무엇인가요?**

Active 상태의 검증자는 슬롯에 따라 블록 제안자로 선택되면 새 블록을 만들고, 그렇지 않으면 다른 검증자가 제안한 블록에 대해 attestation을 제출한다. 즉, PoS 합의에 실제로 참여하면서 블록을 제안하고 검증하는 핵심 상태다.

**2) Active에서 Slashed로 전이되는 조건은 무엇인가요? 이 경우 검증자에게 어떤 일이 발생하나요?**

같은 슬롯에 서로 다른 블록을 제안하거나, 서로 모순되는 attestation을 제출하면 Slashed 상태로 전이될 수 있다. 이 경우 스테이킹한 ETH 일부가 소각되고 강제 퇴장 절차에 들어가며, 일정 기간 동안 추가 패널티를 받을 수 있고 바로 자유롭게 출금도 못 한다.

**3) 검증자가 자발적으로 종료(Exiting)하려면 왜 바로 ETH를 출금할 수 없고 대기 기간이 필요한가요?**

즉시 출금을 허용하면 검증자가 악의적인 행동을 한 뒤 바로 자금을 빼서 책임을 피할 수 있다. 대기 기간은 과거 행동에 대한 슬래싱 가능성을 남겨 두고, 합의 안정성과 네트워크 안전성을 지키기 위한 안전장치다.

---

## 문제 10: Provider 계층 구조 (다이어그램 해석)

**1) WagmiProvider가 가장 바깥에 있어야 하는 이유는 무엇인가요?**

`WagmiProvider`는 app 전체에 wagmi config와 wallet context를 공급하는 뿌리 provider이기 때문이다. `RainbowKitProvider`와 `useAccount`, `useWriteContract` 같은 wagmi hook은 모두 이 context를 전제로 동작하므로, 가장 바깥에서 먼저 감싸야 한다.

**2) QueryClientProvider의 역할은 무엇인가요? 없다면 어떤 문제가 발생하나요?**

`QueryClientProvider`는 TanStack Query의 캐시, 재요청, 비동기 상태 관리를 담당한다. wagmi의 많은 React hook이 이 QueryClient에 의존하므로, 이 provider가 없으면 쿼리 상태 관리가 되지 않거나 관련 runtime 오류가 발생할 수 있다.

**3) 아래 코드에서 useAccount() hook이 "Cannot find WagmiContext" 오류를 발생시키는 이유는 무엇인가요?**

이 트리는 provider 순서가 잘못되어 있어서 wallet 관련 서브트리 전체가 올바른 wagmi context 위에 놓여 있지 않다. 특히 `RainbowKitProvider`가 `WagmiProvider` 바깥에 있으면 RainbowKit과 그 하위 wallet UI가 wagmi context를 기대하는 시점에 context를 찾지 못해 `Cannot find WagmiContext` 같은 오류가 발생할 수 있다.

정상 동작하려면 `WagmiProvider`가 가장 바깥에서 전체 wallet UI 트리를 감싸고, 그 안에 `QueryClientProvider`, 그 안에 `RainbowKitProvider`가 들어가야 한다.
