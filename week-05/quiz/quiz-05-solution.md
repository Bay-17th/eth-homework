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
B) 에너지 소비를 99.95% 이상 줄이고 환경 친화적으로 만들기 위해

**설명:**
PoW(작업 증명)는 물리적인 컴퓨팅 파워(ASIC 채굴기 등)를 사용해 무의미한 해시 연산 경쟁을 해야 했기 때문에, 네트워크 유지에 한 국가 단위의 막대한 전력이 소모되었습니다. 이더리움은 The Merge 업그레이드를 통해 32 ETH를 예치(Stake)하는 경제적 증명 방식인 PoS(지분 증명)로 전환하였고, 그 결과 전 세계 이더리움 네트워크의 에너지 소비량을 99.95% 이상 획기적으로 감축하여 지속 가능한 블록체인 생태계를 구축했습니다.

---

## 문제 2: 검증자 역할 (객관식)

이더리움 PoS에서 검증자(Validator)가 수행하는 **두 가지 주요 역할**은 무엇인가요?

**보기:**
A) 블록 채굴(Mining)과 가스 가격 결정
B) 블록 제안(Proposing)과 블록 증명(Attesting)
C) 트랜잭션 전송과 수수료 수집
D) 스마트 컨트랙트 배포와 실행

**답변:**
B) 블록 제안(Proposing)과 블록 증명(Attesting)

**설명:**
PoS 네트워크에서 검증자(Validator)는 과거 PoW의 '채굴자' 역할을 대신합니다. 무작위로 리더로 선정된 검증자는 새로운 블록을 만들어 네트워크에 전파하는 **블록 제안(Proposing)**을 담당합니다. 리더가 아닌 나머지 검증자들은 제안된 블록이 유효한지 검사하고 올바르다고 투표하는 **블록 증명(Attesting)** 역할을 수행하여 합의를 이룹니다.

---

## 문제 3: 왜 PoW에서 PoS로? (단답형)

PoW(작업 증명)와 PoS(지분 증명)의 **핵심 차이점**은 무엇인가요?
"자격 증명 방식"과 "보안 보장 방식" 두 관점에서 각각 비교하세요.

**답변:**
자격 증명 방식:
- PoW: 물리적인 연산 능력과 전력을 소비하여 자격을 증명합니다. (컴퓨터가 얼마나 일을 했는가)
- PoS: 네트워크의 기본 자산(32 ETH)을 스마트 컨트랙트에 예치(Stake)함으로써 자격을 증명합니다. (네트워크에 얼마나 경제적 기여를 했는가)

보안 보장 방식:
- PoW: 51% 공격을 하려면 전 세계 채굴 파워의 절반 이상을 물리적으로 구매해야 하므로 막대한 하드웨어 및 전기 비용이라는 물리적 인센티브를 통해 보안을 보장합니다.
- PoS: 공격을 시도하다 적발되면 자신이 예치한 자산을 몰수당하는 '슬래싱(Slashing)' 패널티를 통해, 공격의 경제적 손실이 이득보다 무조건 크도록 설계하여 경제적 인센티브를 통해 보안을 보장합니다.

---

## 문제 4: 슬래싱의 목적 (단답형)

슬래싱(Slashing)은 검증자의 스테이킹된 ETH를 **강제로 소각**하는 패널티입니다.

1) 슬래싱이 발동되는 **두 가지 조건**은 무엇인가요?
2) **왜** 이런 처벌이 필요한가요? 없다면 어떤 문제가 생길 수 있나요?

**답변:**
1) 슬래싱 조건 (2가지):
   - 이중 투표 (Double Voting / Equivocation): 한 검증자가 같은 슬롯(Slot)에서 서로 다른 두 개의 블록을 제안하거나 투표하는 경우.
   - 포위 투표 (Surround Voting): 검증자가 이전의 합의(투표) 내역과 모순되는 방식으로 투표하여 체인의 완결성(Finality) 규칙을 위반하는 경우.

2) 슬래싱이 필요한 이유: PoW와 달리 PoS에서는 블록을 생성하는 데 물리적인 비용(전기세)이 들지 않습니다. 만약 슬래싱이라는 치명적인 경제적 처벌이 없다면, 검증자들은 포크가 발생했을 때 페널티 없이 양쪽 체인 모두에 투표해 버리는 'Nothing at Stake' 상황이 발생합니다. 슬래싱은 악의적인 행동에 대한 강력한 억지력을 제공하여 네트워크가 하나의 체인으로 합의할 수 있도록 강제합니다.

---

## 문제 5: 체인 선택 규칙 (단답형)

여러 유효한 블록이 동시에 제안되면 **포크(Fork)**가 발생합니다.
이더리움의 LMD-GHOST(Latest Message Driven GHOST) 규칙은 어떻게 "정규 체인"을 선택하나요?

1) LMD-GHOST의 기본 원리는 무엇인가요?
2) **왜** "가장 최근 메시지"를 사용하나요? (오래된 메시지를 사용하면 어떤 문제가?)

**답변:**
1) LMD-GHOST 원리: 포크(갈림길)가 발생했을 때, 단순히 체인의 길이가 긴 쪽을 선택하는 것이 아니라 **'검증자들의 투표 가중치가 가장 많이 누적된 체인'**을 정규 체인으로 선택하는 알고리즘입니다.

2) 최근 메시지 사용 이유: 검증자는 네트워크 지연이나 악의적인 이유로 과거에 여러 번 투표를 했을 수 있습니다. 만약 과거 메시지까지 모두 합산하면 특정 검증자의 가중치가 중복으로 계산되거나 공격자가 오래된 투표로 네트워크를 교란할 수 있습니다. 각 검증자의 가장 최신 투표 단 하나만 반영해야 현재 시점의 가장 정확한 네트워크 합의 상태를 알 수 있기 때문입니다.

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
// 완성된 코드를 여기에 작성하세요
'use client';

// TODO: 필요한 스타일 import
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
        {/* TODO: Provider를 올바른 순서로 중첩하세요 */}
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
React의 Context API는 데이터를 '위에서 아래로(부모에서 자식으로)' 전달합니다.
가장 핵심인 블록체인 설정(config)을 가진 **WagmiProvider**가 제일 바깥에 있어야 합니다. 그 데이터를 캐싱하고 비동기 상태를 관리하는 **QueryClientProvider**가 그 안에 있어야 Wagmi의 훅들이 정상 작동합니다. 마지막으로, 앞선 두 Provider의 로직과 데이터를 모두 사용하여 UI를 그리는 **RainbowKitProvider**가 제일 안쪽에 위치해야 지갑 연결 모달 등이 오류 없이 작동할 수 있습니다.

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
WagmiProvider, QueryClientProvider, RainbowKitProvider의 감싸는 순서가 완전히 거꾸로 되어 있습니다. (특히 RainbowKit이 Wagmi를 감싸고 있습니다.)

**2) 왜 이것이 문제인가:**
RainbowKitProvider 내부의 UI 컴포넌트들은 현재 연결된 체인 정보나 설정값을 가져오기 위해 Wagmi의 훅을 사용합니다. 하지만 WagmiContext를 제공하는 WagmiProvider가 더 안쪽에 있기 때문에, 바깥에 있는 RainbowKit은 이 설정값에 접근할 수 없어 "Cannot find WagmiContext"와 같은 치명적인 에러를 발생시키고 앱이 렌더링되지 않습니다.

**3) 올바른 수정 방법:**
```typescript
// GOOD CODE - 수정된 버전을 작성하세요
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
// 완성된 코드를 여기에 작성하세요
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

  // TODO: 트랜잭션 확인 상태를 추적하는 hook
  const { isLoading: isConfirming, isSuccess } =
  useWaitForTransactionReceipt({
    hash,
    query: { enabled: !!hash },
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
1) isPending 상태: writeContract 함수가 호출된 직후의 상태입니다. 사용자의 지갑(MetaMask 등) 창이 팝업되어 **"서명을 대기 중"**인 상황을 나타냅니다. (아직 네트워크로 전송되지 않음)
2) isConfirming 상태: 사용자가 서명을 완료하여 트랜잭션 해시가 발급되고 네트워크에 전송된 후, 블록에 포함될 때까지 **"채굴(확인)을 대기 중"**인 상태입니다.
3) isSuccess 상태: 트랜잭션이 성공적으로 블록에 기록되고 영구적인 상태로 확정되었음을 나타냅니다. 이때 보통 성공 알림을 띄우거나 UI를 업데이트합니다.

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
자신이 속한 에포크와 슬롯의 일정에 따라 새로운 블록을 네트워크에 제안하거나, 다른 검증자가 제안한 블록이 규칙에 맞는지 검증하고 서명하여 투표하는 활동을 합니다. 이러한 활동의 대가로 스테이킹 이자를 받습니다.

2) Active에서 **Slashed**로 전이되는 조건은 무엇인가요? 이 경우 검증자에게 어떤 일이 발생하나요?
이중 투표 등 네트워크의 합의를 파괴하려는 악의적인 행동을 했을 때 전이됩니다. 이때 예치한 32 ETH 중 일부 또는 전부가 소각되며, 강제로 Active 상태에서 쫓겨나 네트워크 참여 권한을 영구적으로 박탈당하게 됩니다.

3) 검증자가 자발적으로 종료(**Exiting**)하려면 왜 바로 ETH를 출금할 수 없고 대기 기간이 필요한가요?
'먹튀(Hit-and-run) 공격'을 방지하기 위해서입니다. 만약 즉시 출금이 가능하다면, 공격자는 악의적인 블록에 투표하여 네트워크를 망가뜨린 직후 슬래싱 당하기 전에 자신의 ETH를 빼내어 도망갈 수 있습니다. 출금 큐를 두어 대기시킴으로써, 과거의 잘못된 행동이 뒤늦게 적발되더라도 슬래싱을 가할 수 있는 안전장치를 마련한 것입니다.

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
WagmiProvider는 앱 전체가 블록체인과 통신하기 위한 가장 근본적인 설정(Config: 사용할 네트워크, RPC URL, 연결 가능한 지갑 종류 등)을 품고 있습니다. 내부의 QueryClientProvider나 RainbowKitProvider 모두 이 설정값을 기반으로 동작해야 하므로, 제일 최상단에서 데이터를 내려주어야 합니다.

2) **QueryClientProvider**의 역할은 무엇인가요? 없다면 어떤 문제가 발생하나요?
Wagmi가 블록체인에서 가져오는 비동기 데이터(잔액, 컨트랙트 읽기 등)를 자동으로 캐싱하고 상태를 관리해 주는 역할입니다. Wagmi v2의 핵심 훅들은 내부적으로 TanStack React Query에 강력하게 의존하고 있기 때문에, 이 Provider가 없으면 데이터 패칭 자체가 불가능하여 런타임 에러가 발생합니다.

3) 아래 코드에서 `useAccount()` hook이 **"Cannot find WagmiContext"** 오류를 발생시키는 이유는 무엇인가요?
RainbowKitProvider 안에 WagmiProvider가 들어가 있기 때문입니다. RainbowKitProvider 자체가 렌더링될 때 지갑 연결 UI를 구성하기 위해 Wagmi의 상태(Context)를 참조해야 하는데, 자신보다 하위에 있는 Wagmi 데이터를 읽어올 수 없으므로(React Context는 상위에서 하위로만 흐름) 컨텍스트를 찾을 수 없다는 에러를 발생시키는 것입니다.

```typescript
// 오류 발생 코드
<QueryClientProvider>
  <RainbowKitProvider>
    <WagmiProvider>  {/* WagmiProvider가 안쪽에 있음 */}
      <MyComponent />  {/* useAccount() 호출 */}
    </WagmiProvider>
  </RainbowKitProvider>
</QueryClientProvider>
```


---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
