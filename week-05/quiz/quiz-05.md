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
-->a, PoW는 난스 값을 찾기 위해 채굴자들이 고성능 컴퓨터를 계속 돌려 에너지의 낭비가 심각했다. PoS는 물리적인 채굴기 대신 예치된 암호화폐를 기준으로 블록 생성자를 선정하고, 나머지는 투표만 하면 되기에 에너지 소비를 줄일 수 있었다.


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
-->b
무작위로 선정된 검증자는 트랜잭션을 모아 블록을 생성하고, 다른 검증자들은 생성된 블록을 이중 지불이나 규칙 위반이 없는지 확인하고 투표하는 블록 증명 역할을 한다.


---

## 문제 3: 왜 PoW에서 PoS로? (단답형)

PoW(작업 증명)와 PoS(지분 증명)의 **핵심 차이점**은 무엇인가요?
"자격 증명 방식"과 "보안 보장 방식" 두 관점에서 각각 비교하세요.

**답변:**
<!--
자격 증명 방식:
- PoW: 물리적인 컴퓨팅 연산 능력에 따라 난스 값을 가장 먼저 푸는 사람에게 블록 생성 권한을 준다. 즉 물리적인 컴퓨팅 성능으로 자격을 증명한다.
- PoS: 예치된 자금을 바탕으로 블록 생성자가 선정되고, 그 자금이 많을수록 선정될 확률이 높아진다. 네트워크에 묶어둔 자본으로 자격을 증명한다.

보안 보장 방식:
- PoW: 네트워크를 조작하려면 전 세계 채굴기보다 높은 연산력을 확보해야하는데, 이는 경제적으로 불가능하기에 공격이 불가능하다.
- PoS: 검증자가 예치해둔 금액을 몰수하는 슬래싱을 도입하여 보안을 유지한다.
-->


---

## 문제 4: 슬래싱의 목적 (단답형)

슬래싱(Slashing)은 검증자의 스테이킹된 ETH를 **강제로 소각**하는 패널티입니다.

1) 슬래싱이 발동되는 **두 가지 조건**은 무엇인가요?
2) **왜** 이런 처벌이 필요한가요? 없다면 어떤 문제가 생길 수 있나요?

**답변:**
<!--
1) 슬래싱 조건 (2가지):
   - 이중 투표 : 동일한 시간의 갈라진 블록에 둘다 투표
   - 서라운드 투표 : 과거에 이미 합의된 올바른 투표 기록을 덮어쓰거나, 확정 규칙에 모순되는 투표

2) 슬래싱이 필요한 이유:

--> 투표를 하는데 물리적인 비용이 거의 들지 않기 때문에, 리스크 없이 아무렇게나 투표하거나 악의적으로 투표하는 행위를 막기 위해 필요하다.


---

## 문제 5: 체인 선택 규칙 (단답형)

여러 유효한 블록이 동시에 제안되면 **포크(Fork)**가 발생합니다.
이더리움의 LMD-GHOST(Latest Message Driven GHOST) 규칙은 어떻게 "정규 체인"을 선택하나요?

1) LMD-GHOST의 기본 원리는 무엇인가요?
2) **왜** "가장 최근 메시지"를 사용하나요? (오래된 메시지를 사용하면 어떤 문제가?)

**답변:**
<!--
1) LMD-GHOST 원리: 투표로 더 무거운 쪽의 블록이 채택된다


2) 최근 메시지 사용 이유: 

-->과거의 모든 투표 기록을 다 누적해서 합산한다면, 악의적인 공격자가 과거의 특정 시점에 가짜 블록을 향해 엄청난 양의 투표를 쏟아내어 가짜 체인을 더 무겁게 조작 가능, 최근 메시지를 사용함으로써 현재 시점 네트워크의 정확한 상태를 반영할 수 있다.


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
        <WagimiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider>
              {children}
            </RainbowKitProvider>
          </QueryClientProvider>
        </WagimiProvider>
      </body>
    </html>
  );
}
```

**왜 이 순서인가요:**
<!--
Provider 순서가 왜 중요한지 설명하세요.
순서가 잘못되면 어떤 오류가 발생하나요?
-->React의 Provider는 바깥쪽에서 안쪽으로 데이터를 내려주는 구조다.
순서를 뒤섞게 되면, 하위 컴포넌트가 상위의 필수 설정값을 찾지 못하여 에러가 발생한다.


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
--> WagmiProvider 가 가장 바깥쪽에 있어야 한다. 
의존성 문제: RainbowKit은 지갑 연결 상태, 네트워크 체인 정보 등을 가져오고 UI를 렌더링하기 위해 내부적으로 wagmi의 React Hook들에 강하게 의존한다.
Context 참조 실패: RainbowKit이 필요로 하는 Wagmi의 Context에 접근할 수 없다.



**2) 왜 이것이 문제인가:**
<!--
이 순서로 인해 어떤 오류가 발생하는지 설명하세요.
--> Error: wagmi context not found 또는 Error: No QueryClient set
치명적인 런타임 에러가 발생하며 컴포넌트 트리가 렌더링되지 않고 앱이 크래시됩니다.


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
    // 문제가 있는 Provider 순서!
    <WagimiProvider config={config}>
          <QueryClientProvider client={queryClient}>
            <RainbowKitProvider>
          {children}
        </WagmiProvider>
      </RainbowKitProvider>
    </QueryClientProvider>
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
1) 사용자가 지갑에서 서명을 진행중인 상태이다. 사용자가 트랜잭션 내용을 확인하고 서명(승인) 버튼을 누를때까지의 상태->useWriteContract
2) 트랜잭션이 네트워크에 전송되어 블록에 포함되기를 기다리는 상태. 블록에 기록될때까지 유지.. ->useWaitForTransactionReceipt
3) 트랜잭션이 블록체인에 성공적으로 기록된 상태 -> useWaitForTransactionReceipt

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
블록 제안 : 무작위로 슬롯의 리더로 선택되었을 때, 대기 중인 트랜잭션들을 모아 새로운 블록을 생성하고 네트워크에 제안한다.
블록 검증 및 증명 : 다른 검증자가 제안한 블록이 유효한지 검사하고, 이더리움의 규칙에 맞다고 판단되면 동의한다는 투표를 제출한다. 

2) Active에서 **Slashed**로 전이되는 조건은 무엇인가요? 이 경우 검증자에게 어떤 일이 발생하나요?
같은 슬롯에 두 개의 다른 블록을 제안하거나, 이전에 합의된 블록을 덮어쓰려는 서라운드 투표를 하는 경우

3) 검증자가 자발적으로 종료(**Exiting**)하려면 왜 바로 ETH를 출금할 수 없고 대기 기간이 필요한가요?
예치된 자금을 모두 빼앗기고 Active 상태에서 쫓겨나며 더 이상 보상을 받을 수 없다.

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
WagmiProvider는 이더리움 네트워크 연결, 사용할 체인, 지갑 커넥터 등의 핵심 설정(config)을 앱 전체에 제공하는 역할을 한다. RainbowKitProvider는 내부적으로 wagmi의 상태와 기능에 의존한다. React의 Context는 부모에서 자식으로 흐르기 때문에, 하위 Provider들이 wagmi의 설정 값을 읽어올 수 있도록 WagmiProvider가 최상단에 있어야한다.

2) **QueryClientProvider**의 역할은 무엇인가요? 없다면 어떤 문제가 발생하나요?
@tanstack/react-query를 기반으로 블록체인에서 읽어온 데이터의 캐싱, 중복 요청 방지, 비동기 상태 관리(로딩, 성공, 실패 상태 등)를 담당한다. wagmi의 주요 훅들은 내부적으로 리액트 쿼리를 통해 데이터를 가져온다. 없다면 wagmi 훅들이 데이터를 캐싱하거나 관리할 수 없어 "No QueryClient set" 과 같은 런타임 에러가 발생하며 앱이 렌더링되지 않는다.

3) 아래 코드에서 `useAccount()` hook이 **"Cannot find WagmiContext"** 오류를 발생시키는 이유는 무엇인가요?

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
React Context의 단방향(하향식) 데이터 흐름 때문이다. RainbowKitProvider가 렌더링될 때 내부적으로 지갑 상태를 확인하기 위해 wagmi의 Context를 찾으려 시도하지만, WagmiProvider가 자신의 하위에 위치해 있기 때문에 해당 컨텍스트에 접근할 수 없다.

---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
