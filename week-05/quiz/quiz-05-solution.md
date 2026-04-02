# Week 5 Quiz: PoS/Consensus + RainbowKit

> **제출 방법:** 이 파일을 복사하여 답변을 작성한 후, PR로 제출하세요.
> **평가 기준:** 개념 이해도 중심 - 문법 오류보다 논리적 설명을 중시합니다.

---

## 문제 1: PoS 개념 (객관식)

이더리움이 PoW(작업 증명)에서 PoS(지분 증명)로 전환한 **가장 주요한 이유**는 무엇인가요?

**보기:**
A) 트랜잭션 처리 속도를 10배 이상 높이기 위해
B) 에너지 소비를 99.95% 이상 줄이고 환경 친화적으로 만들기 위해
C) 블록 크기를 늘려서 더 많은 데이터를 저장하기 위해
D) 채굴 장비 없이도 누구나 블록을 생성할 수 있게 하기 위해

**답변:**
<!--
정답 알파벳과 왜 이 답을 선택했는지 설명하세요.
PoW의 문제점과 PoS의 해결책을 연결지어 설명하면 더 좋습니다.
-->
B) 기존 PoW 방식은 채굴을 위해 엄청난 양의 전력을 소비해야 했지만, PoS는 지분(ETH)을 스테이킹하는 방식이므로 하드웨어 연산이 필요 없어 에너지 효율이 압도적으로 높다. 또한 하드웨어 장비가 아닌 자산 기반이기에 네트워크의 장기적 가치와 보안을 더 밀접하게 연결시킨다.

---

## 문제 2: 검증자 역할 (객관식)

이더리움 PoS에서 검증자(Validator)가 수행하는 **두 가지 주요 역할**은 무엇인가요?

**보기:**
A) 블록 채굴(Mining)과 가스 가격 결정
B) 블록 제안(Proposing)과 블록 증명(Attesting)
C) 트랜잭션 전송과 수수료 수집
D) 스마트 컨트랙트 배포와 실행

**답변:**
<!--
정답 알파벳과 각 역할이 무엇을 의미하는지 설명하세요.
-->
B) 검증자는 정해진 순서에 따라 새로운 블록을 생성하여 네트워크에 제안(Proposing)하고, 다른 검증자가 제안한 블록이 유효한지 검사하여 투표(Attesting)하는 역할을 수행한다. 이 두 과정이 합쳐져 블록이 확정된다.

---

## 문제 3: 왜 PoW에서 PoS로? (단답형)

PoW(작업 증명)와 PoS(지분 증명)의 **핵심 차이점**은 무엇인가요?
"자격 증명 방식"과 "보안 보장 방식" 두 관점에서 각각 비교하세요.

**답변:**
<!--
자격 증명 방식:
- PoW:
- PoS:

보안 보장 방식:
- PoW:
- PoS:
-->
자격 증명 방식:
- PoW: 연산 능력이 높은 하드웨어를 통해 복잡한 수학 문제를 가장 먼저 푸는 것으로 블록 생성 자격을 얻는다.
- PoS: 일정량 이상의 ETH를 네트워크에 예치(Staking)한 검증자 중에서 무작위로 선정되어 자격을 얻는다.

보안 보장 방식:
- PoW: 공격자가 네트워크를 장악하려면 전체 해시 파워의 51%를 확보해야 하는 물리적 비용에 의존한다.
- PoS: 공격자가 정직하지 않은 행동을 할 경우 스테이킹된 자산을 몰수하는 경제적 페널티(Slashing)를 통해 보안을 유지한다.

---

## 문제 4: 슬래싱의 목적 (단답형)

슬래싱(Slashing)은 검증자의 스테이킹된 ETH를 **강제로 소각**하는 패널티입니다.

1) 슬래싱이 발동되는 **두 가지 조건**은 무엇인가요?
2) **왜** 이런 처벌이 필요한가요? 없다면 어떤 문제가 생길 수 있나요?

**답변:**
<!--
1) 슬래싱 조건 (2가지):
   -
   -

2) 슬래싱이 필요한 이유:

-->
1) 슬래싱 조건 (2가지):
   - 이중 제안(Double Proposing): 같은 슬롯에 두 개 이상의 블록을 제안하는 경우.
   - 서라운드 투표(Surround Voting): 기존에 투표한 이력을 무시하고 상충되는 투표를 하는 경우.

2) 슬래싱이 필요한 이유:
검증자가 악의적인 의도로 체인을 혼란에 빠뜨리거나 두 체인 모두에 투표하여 합의를 방해하는 것을 막기 위함이다. 이런 처벌이 없다면 공격 비용이 매우 낮아져 네트워크의 신뢰성이 무너질 수 있다.

---

## 문제 5: 체인 선택 규칙 (단답형)

여러 유효한 블록이 동시에 제안되면 **포크(Fork)**가 발생합니다.
이더리움의 LMD-GHOST(Latest Message Driven GHOST) 규칙은 어떻게 "정규 체인"을 선택하나요?

1) LMD-GHOST의 기본 원리는 무엇인가요?
2) **왜** "가장 최근 메시지"를 사용하나요? (오래된 메시지를 사용하면 어떤 문제가?)

**답변:**
<!--
1) LMD-GHOST 원리:


2) 최근 메시지 사용 이유:

-->
1) LMD-GHOST 원리:
검증자들이 보낸 투표(Attestations) 중 가장 많은 지지를 받은 체인을 정규 체인으로 선택한다. 즉, 더 많은 '가중치'가 실린 가지(Fork)를 따르는 방식이다.

2) 최근 메시지 사용 이유:
검증자의 최신 의사를 반영하기 위함이다. 오래된 메시지를 허용하면 과거에 투표하고 현재는 오프라인인 노드들의 정보가 합의를 방해하거나, 과거 정보를 이용한 "Long-range attack" 같은 공격에 취약해질 수 있다.

---

## 문제 6: RainbowKit Provider 계층 (빈칸 채우기)

다음 코드의 빈칸을 채워서 RainbowKit을 올바르게 설정하세요.
**Provider 순서가 중요합니다!**

```typescript
'use client';

// TODO: 필요한 스타일 import
_________________________________________

import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { config } from '@/config/wagmi';

const queryClient = new QueryClient();

export default function RootLayout({ children }) {
  return (
    <html lang="ko">
      <body>
        {/* TODO: Provider를 올바른 순서로 중첩하세요 */}
        <_________________ config={config}>
          <_________________ client={queryClient}>
            <_________________>
              {children}
            </_________________>
          </_________________>
        </_________________>
      </body>
    </html>
  );
}
```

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
<!--
Provider 순서가 왜 중요한지 설명하세요.
순서가 잘못되면 어떤 오류가 발생하나요?
-->
WagmiProvider는 블록체인 연결 정보를 제공하고, QueryClientProvider는 wagmi가 내부적으로 사용하는 데이터 캐싱을 담당하며, RainbowKitProvider는 이 정보들을 바탕으로 UI를 구성한다. 하위 Provider는 상위 Provider가 제공하는 컨텍스트(Context)를 사용하므로 이 순서가 어긋나면 필요한 정보를 찾지 못해 런타임 에러가 발생한다.

---

## 문제 7: Provider 순서 버그 (취약점 찾기)

다음 코드에서 **문제점**을 찾고 수정하세요:

```typescript
// BAD CODE - 문제점 찾기
'use client';

import '@rainbow-me/rainbowkit/styles.css';
import { RainbowKitProvider } from '@rainbow-me/rainbowkit';
import { WagmiProvider } from 'wagmi';
import { QueryClientProvider, QueryClient } from '@tanstack/react-query';
import { config } from '@/config/wagmi';

const queryClient = new QueryClient();

export default function Providers({ children }) {
  return (
    // 문제가 있는 Provider 순서!
    <QueryClientProvider client={queryClient}>
      <RainbowKitProvider>
        <WagmiProvider config={config}>
          {children}
        </WagmiProvider>
      </RainbowKitProvider>
    </QueryClientProvider>
  );
}
```

**1) 발견한 문제점:**
<!--
무엇이 잘못되었는지 설명하세요.
-->
RainbowKitProvider가 WagmiProvider보다 바깥쪽에 위치해 있다.

**2) 왜 이것이 문제인가:**
<!--
이 순서로 인해 어떤 오류가 발생하는지 설명하세요.
-->
RainbowKitProvider는 내부적으로 wagmi의 hook들을 사용하여 지갑 연결 상태를 관리한다. 하지만 WagmiProvider가 안쪽에 있으면 RainbowKitProvider는 필요한 wagmi 컨텍스트에 접근할 수 없어 오류가 발생한다.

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

다음 코드의 빈칸을 채워서 트랜잭션 전송 후 **확인 상태를 추적**하세요:

```typescript
'use client';

import { useWriteContract, _________________ } from 'wagmi';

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

  // TODO: 트랜잭션 확인 상태를 추적하는 hook
  const { isLoading: isConfirming, isSuccess } = _________________({
    _________________,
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
<!--
1) isPending 상태:
2) isConfirming 상태:
3) isSuccess 상태:
-->
1) isPending 상태: 사용자가 지갑 앱에서 트랜잭션에 서명하기 전까지의 대기 상태를 의미한다.
2) isConfirming 상태: 지갑에서 서명이 완료되어 트랜잭션이 네트워크에 전파되었고, 블록에 포함되어 처리되기를 기다리는 상태이다.
3) isSuccess 상태: 트랜잭션 영수증(Receipt)이 생성되어 블록체인상에서 실행이 성공적으로 완료되었음을 확인한 상태이다.

---

## 문제 9: 검증자 생애주기 (다이어그램 해석)

다음 다이어그램은 이더리움 검증자의 생애주기를 보여줍니다:

```mermaid
stateDiagram-v2
    [*] --> Pending: 32 ETH 입금
    Pending --> Active: 활성화 큐 대기
    Active --> Slashed: 규칙 위반
    Active --> Exiting: 자발적 종료
    Exiting --> Exited: 출금 대기
    Slashed --> Exited: 강제 퇴장
    Exited --> [*]: ETH 출금
```

**질문:**

1) **Active** 상태에서 검증자가 수행하는 주요 활동은 무엇인가요?
블록 제안(Proposing)과 다른 블록에 대한 증명(Attesting) 활동을 하며 보상을 받는다.

2) Active에서 **Slashed**로 전이되는 조건은 무엇인가요? 이 경우 검증자에게 어떤 일이 발생하나요?
이중 제안이나 서라운드 투표와 같은 합의 규칙 위반 시 발생한다. 스테이킹된 ETH의 일부가 즉시 소각되고, 강제로 퇴장 절차를 밟게 된다.

3) 검증자가 자발적으로 종료(**Exiting**)하려면 왜 바로 ETH를 출금할 수 없고 대기 기간이 필요한가요?
탈퇴 직후에 발생할 수 있는 보안 위협이나 공격 가능성을 방지하고, 해당 검증자가 마지막으로 기여한 블록들이 완전히 확정(Finalized)될 때까지 책임을 지게 하기 위함이다.


---

## 문제 10: Provider 계층 구조 (다이어그램 해석)

다음 다이어그램은 RainbowKit/wagmi 앱의 Provider 구조를 보여줍니다:

```mermaid
graph TD
    subgraph App["React App"]
        WP["WagmiProvider<br/>config 제공"]
        QP["QueryClientProvider<br/>캐싱/상태관리"]
        RP["RainbowKitProvider<br/>지갑 UI"]
        COMP["Components<br/>useAccount, useWriteContract 등"]
    end

    WP --> QP --> RP --> COMP

    subgraph Deps["의존성"]
        CONFIG["wagmi config"]
        QC["QueryClient"]
        WALLET["지갑 연결 상태"]
    end

    CONFIG -.-> WP
    QC -.-> QP
    WP -.-> RP
    QP -.-> COMP
```

**질문:**

1) **WagmiProvider**가 가장 바깥에 있어야 하는 이유는 무엇인가요?
하위의 모든 컴포넌트와 Provider들이 블록체인 네트워크 정보(Config)를 기반으로 동작하기 때문이다. 가장 근간이 되는 설계를 제공하는 역할을 한다.

2) **QueryClientProvider**의 역할은 무엇인가요? 없다면 어떤 문제가 발생하나요?
블록체인에서 가져온 데이터를 캐싱하고 상태를 관리한다. 이게 없다면 wagmi의 hook들이 데이터를 가져오거나 업데이트할 때 비동기 처리를 관리할 수 없어 앱이 정상적으로 동작하지 않는다.

3) 아래 코드에서 `useAccount()` hook이 **"Cannot find WagmiContext"** 오류를 발생시키는 이유는 무엇인가요?
useAccount()는 WagmiProvider가 제공하는 컨텍스트를 사용한다. 하지만 예시 코드에서는 MyComponent가 WagmiProvider 내부에 있더라도, WagmiProvider 자체가 RainbowKitProvider보다 안쪽에 있어 전체적인 계층 구조가 꼬였거나, 혹은 컴포넌트가 적절한 컨텍스트 범위 밖에 위치했기 때문이다. 기본적으로 Hook은 자신을 감싸고 있는 Provider의 정보만 읽을 수 있다.

---

## 제출 전 체크리스트

- [O] 모든 문제에 답변을 작성했는가?
- [O] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [O] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [O] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [O] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
