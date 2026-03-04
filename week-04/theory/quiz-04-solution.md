# Week 4 Quiz: Network/Block + wagmi

> **제출 방법:** 이 파일을 복사하여 답변을 작성한 후, PR로 제출하세요.
> **평가 기준:** 개념 이해도 중심 - 문법 오류보다 논리적 설명을 중시합니다.

---

## 문제 1: 블록 헤더 필드 (객관식)

다음 상황을 고려하세요:

```
블록 100의 해시: 0xabc123...
블록 101의 해시: 0xdef456...
```

블록 101의 `parentHash` 필드에는 어떤 값이 저장되어 있나요? 그리고 **왜** 이런 방식으로 연결하나요?

**보기:**
A) 0xdef456... - 자기 자신의 해시를 저장하여 무결성을 보장한다
B) 0xabc123... - 이전 블록의 해시를 저장하여 체인 연결과 불변성을 보장한다
C) 블록 번호 100 - 숫자로 순서를 추적한다
D) 빈 값 - 헤더에는 해시가 저장되지 않는다

**답변:**
<!--
정답 알파벳과 왜 이 답을 선택했는지 설명하세요.
다른 보기가 왜 틀린지도 간략히 설명해 주세요.
-->
B 이전 블록의 해시를 포함시켜 과거 블록이 변경되면 이후 블록 해시가 연쇄적으로 변하게 되어 체인의 불변성을 보장한다.
다른 값들은 이전 블록과 연결 되어있다는것을 보장하지 않는다.


---

## 문제 2: MPT 목적 (객관식)

이더리움에서 Merkle Patricia Trie(MPT)를 사용하는 **가장 중요한 이유**는 무엇인가요?

**보기:**
A) 데이터를 암호화하여 외부에서 읽을 수 없게 한다
B) 트랜잭션 처리 속도를 10배 이상 높인다
C) 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명한다
D) 블록 크기를 줄여서 저장 공간을 절약한다

**답변:**
<!--
정답 알파벳과 왜 이 기능이 중요한지 설명하세요.
Light Node와 연결지어 설명하면 더 좋습니다.
-->
C, MPT는 블록헤더의 stateRoot를 통해 Light Node가 전체 상태를 저장하지 않고도 특정 데이터의 존재와 무결성을 검증 하기 위해 사용된다.


---

## 문제 3: 체인 연결과 보안 (객관식)

공격자가 블록 50의 트랜잭션을 수정하려고 합니다. 현재 체인의 최신 블록은 100입니다. 이 공격이 **왜** 어려운가요?

**보기:**
A) 블록 50은 너무 오래되어서 시스템에서 접근할 수 없다
B) 블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다
C) 블록 50은 이미 암호화되어 있어서 복호화 키가 필요하다
D) 네트워크 관리자만 과거 블록을 수정할 수 있다

**답변:**
<!--
정답 알파벳과 블록체인의 불변성이 어떻게 작동하는지 설명하세요.
-->
B, 블록 50을 수정하면 해시가 바뀌고, 이후 블록의 parentHash가 연쇄적으로 무효화 된다.
공격자는 51~100까지 모든 블록을 다시 채굴하고 동시에 네트워크의 정직한 체인을 추월해야 하므로 현실적으로 매우 어렵다.

---

## 문제 4: MPT 진화 과정 (단답형)

MPT(Merkle Patricia Trie)는 세 가지 자료구조의 장점을 결합한 것입니다:
1. **Trie** -> 2. **Patricia Trie** -> 3. **Merkle Patricia Trie**

**왜** 각 단계의 발전이 필요했나요? 각 단계가 해결하는 문제를 간단히 설명하세요.

**답변:**
<!--
1. Trie가 해결하는 문제:

2. Patricia Trie가 해결하는 문제 (Trie의 한계):

3. Merkle Patricia Trie가 해결하는 문제 (Patricia Trie의 한계):

-->
1. Trie는 공통 prefix는 하나의 경로로 공유하게끔하여  키 기반 검색을 효율적으로 하게 해주었다. 
2. Patricia는 단일 경로를 하나의 노드로 압축하여 단일 자식 노드가 길게 이어지면 노드 낭비가 발생하는 것을 해결
3. Merkle Patricia는 각 노드에 해시를 추가 하고 부모 노드는 자식 노드들의 해시를 포함해 해시하여 데이터의 무결성을 증명할 수 있음 이를 통해 Light Node가 전체 데이터를 저장하지 않고도 상태를 검증할 수 있게됨

---

## 문제 5: Eclipse Attack 방어 (단답형)

Eclipse Attack은 공격자가 피해자 노드의 **모든 피어 연결**을 자신이 통제하는 노드로 바꾸는 공격입니다.

1) 이 공격이 성공하면 피해자에게 **어떤 피해**가 발생할 수 있나요?
2) 개인 노드 운영자가 이 공격을 **방어**하기 위해 할 수 있는 행동은 무엇인가요?

**답변:**
<!--
1) 가능한 피해 (2가지 이상):




2) 방어 방법 (2가지 이상):

-->
1. 가능한 피해
- 공격자가 가짜 체인을 보여줘 오래된 체인에 머무르게 할 수 있음
- 채굴자를 고립시켜 블록 전파 지연을 유도한다.
- 공격자가 특정 트랜잭션을 전달하지 않는다.

2. 방어방법
- 다양한 IP 대역 피어를 연결한다. (계속해서 같은 피어만 연결하지 않기)
- 피어 수를 충분히 유지한다. (연결 수 적으면 공격 쉬움)


---

## 문제 6: 노드 종류 선택 (단답형)

친구가 이더리움 개발을 시작하려고 합니다. 다음 세 가지 상황에서 각각 어떤 노드 타입(Full, Light, Archive)을 추천하시겠습니까? **왜** 그 노드를 추천하는지도 설명하세요.

1) 모바일 지갑 앱 개발
2) 블록체인 데이터 분석 서비스 개발
3) 일반적인 dApp 백엔드 개발

**답변:**
<!--
1) 모바일 지갑 앱:
   추천 노드:
   이유:

2) 블록체인 데이터 분석:
   추천 노드:
   이유:

3) dApp 백엔드:
   추천 노드:
   이유:
-->
1) 모바일 지갑 앱:
    추천 노드: Light 노드
    이유: 모바일 환경은 저장 공간과 메모리 자원이 제한적이므로 풀 노드를 돌리긴 어렵다. 라이트 노드는 블록 헤더와 Merkle Proof를 통해 전체 데이터를 저장하지 않고도 계정 잔액과 트랜잭션 상태를 검증할 수 있어 모바일 지갑에 적합하다.

2) 블록체인 데이터 분석:
    추천 노드: Archive 노드
    이유:데이터 분석 서비스는 과거 특정 블록 시점의 계정 상태나 스마트 컨트랙트 storage 값을 조회해야 하는 경우가 많다. 아카이브 노드는 모든 과거 상태를 보존하므로 히스토리 데이터 분석, 잔액 변화 추적, 온체인 통계 계산에 좋다.

3) dApp 백엔드:
    추천 노드: Full 노드
    이유: 일반적인 dApp 백엔드는 최신상태 조회, 트랜잭션 전송, 이벤트 로그 구독 등 현재 체인 상태를 기반으로 동작한다. 과거 모든 상태는 필요 없지만, 최신 상태를 독립적으로 검증하고 안정적으로 RPC 요청을 처리하기 위해 풀노드가 적절하다.


---

## 문제 7: useAccount Hook (빈칸 채우기)

다음 코드의 빈칸을 채워서 지갑 연결 상태를 표시하는 컴포넌트를 완성하세요:

```typescript
import { _________________ } from 'wagmi';

function WalletStatus() {
  // TODO: useAccount hook에서 필요한 값들을 가져오세요
  const { _________________, _________________ } = useAccount();

  if (!isConnected) {
    return <div>지갑이 연결되지 않았습니다</div>;
  }

  return (
    <div>
      <p>연결된 주소: {address}</p>
    </div>
  );
}
```

**답변:**
```typescript
// 완성된 코드를 여기에 작성하세요
import { useAccount } from 'wagmi';

function WalletStatus() {
  // TODO: useAccount hook에서 필요한 값들을 가져오세요
  const { address, isConnected } = useAccount();

  if (!isConnected) {
    return <div>지갑이 연결되지 않았습니다</div>;
  }

  return (
    <div>
      <p>연결된 주소: {address}</p>
    </div>
  );
}

```

**왜 이렇게 작성했나요:**
<!--
useAccount hook이 제공하는 값들과 각각의 역할을 설명하세요.
-->
useAccount 는 wagmi 에서 제공하는 리액트 훅으로 현재 연결된 지갑의 계정상태를 관리함
이 훅을 통해 지갑 주소, 연결 여부등의 상태를 리액트  컴포넌트에서 쉽게 사용가능
- address: 현재 연결된 지갑의 address를 나타냄
- isConnected: 지갑의 연결상태를 나타내는 boolean 값

isConnected 가 true가 되면 address값을 렌더링

---

## 문제 8: useReadContract Hook (빈칸 채우기)

다음 코드의 빈칸을 채워서 컨트랙트의 `getCount` 함수 결과를 화면에 표시하세요:

```typescript
import { useReadContract } from 'wagmi';

const counterABI = [
  {
    name: 'getCount',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: 'count', type: 'uint256' }],
  },
] as const;

function CountDisplay() {
  const { data, isLoading, error } = useReadContract({
    // TODO: 필요한 설정을 채우세요
    address: '0x1234...5678',
    _________________,
    _________________,
  });

  if (isLoading) return <div>로딩 중...</div>;
  if (error) return <div>에러 발생</div>;

  return <div>현재 카운트: {_________________}</div>;
}
```

**답변:**
```typescript
// 완성된 코드를 여기에 작성하세요
import { useReadContract } from 'wagmi';

const counterABI = [
  {
    name: 'getCount',
    type: 'function',
    stateMutability: 'view',
    inputs: [],
    outputs: [{ name: 'count', type: 'uint256' }],
  },
] as const;

function CountDisplay() {
  const { data, isLoading, error } = useReadContract({
    // TODO: 필요한 설정을 채우세요
    address: '0x1234...5678',
    abi: counterABI,
    functionName:'getCount',
  });

  if (isLoading) return <div>로딩 중...</div>;
  if (error) return <div>에러 발생</div>;

  return <div>현재 카운트: {data?.toString()}</div>;
}

```

**왜 이렇게 작성했나요:**
<!--
useReadContract의 필수 설정 항목과 data를 화면에 표시할 때 주의할 점을 설명하세요.
-->
useReadContract는 컨트랙트의 값을 읽어오는 훅으로 
contract의 주소가 필요하고 
abi는 컨트랙트 인터페이스를 설명하는 메타데이터이다.
functionName은 호출할 컨트랙트 함수의 이름이다.
data를 표시할때는 로딩일때는 로딩 error일 때는 error를 표시해주게끔하고
data가 비었을때를 감안하여 ? 를 사용하여 runtime error을 방지한다.


---

## 문제 9: useWriteContract 버그 (취약점 찾기)

다음 코드에서 **문제점**을 찾고 수정하세요:

```typescript
// BAD CODE - 문제점 찾기
import { useWriteContract } from 'wagmi';

function IncrementButton() {
  const { writeContract, isPending } = useWriteContract();

  const handleClick = () => {
    // 문제가 있는 코드
    writeContract({
      address: '0x1234...5678',
      functionName: 'increment',
      // abi가 없음!
    });
  };

  return (
    <button onClick={handleClick} disabled={isPending}>
      증가하기
    </button>
  );
}
```

**1) 발견한 문제점:**
<!--
무엇이 빠졌거나 잘못되었는지 설명하세요.
-->
abi 가 정의되지 않았다.



**2) 왜 이것이 문제인가:**
<!--
이 문제가 어떤 오류나 동작 이상을 일으키는지 설명하세요.
-->
abi는 컨트랙트 함수의 인터페이스 정의로,
프론트엔드가 함수 호출을 인코딩하고 결과를 디코딩하기 위해 필요하다.


**3) 올바른 수정 방법:**
```typescript
// GOOD CODE - 수정된 버전을 작성하세요
import { useWriteContract } from 'wagmi';

function IncrementButton() {
  const { writeContract, isPending } = useWriteContract();
  const counterAbi = [
      {
        type: 'function',
        name:'increment',
        inputs: [],
        stateMutability:'nonpayable',
        outputs:[]
      }
    ] as const;

  const handleClick = () => {
    // 문제가 있는 코드
    writeContract({
      address: '0x1234...5678',
      functionName: 'increment',
      abi:counterAbi
    });
  };

  return (
    <button onClick={handleClick} disabled={isPending}>
      증가하기
    </button>
  );
}

```

---

## 문제 10: 블록 연결 구조 (다이어그램 해석)

다음 다이어그램은 블록체인의 연결 구조를 보여줍니다:

```mermaid
graph LR
    subgraph B0["제네시스 블록"]
        H0["hash: 0xabc..."]
    end
    subgraph B1["블록 1"]
        PH1["parent: 0xabc..."]
        H1["hash: 0xdef..."]
    end
    subgraph B2["블록 2"]
        PH2["parent: 0xdef..."]
        H2["hash: 0x123..."]
    end
    subgraph B3["블록 3"]
        PH3["parent: ???"]
        H3["hash: 0x789..."]
    end

    B0 --> B1 --> B2 --> B3
```

**질문:**

1) 블록 3의 `parent: ???` 에 들어갈 값은 무엇인가요?
  0x123...

2) 만약 블록 1의 내용이 수정되면, 블록 2와 블록 3에 **어떤 영향**이 있나요? 왜 그런가요?
  블록1의 내용이 수정되면 블록1의 해더가 바뀌어 H1 의 해시값과 B2의 PH2의 해시값이 다르게 된다. 그래서 B2의 PH2 값을 수정하면 B2의 H2의 해시값이 또 바뀌게 되어 B3의 PH3의 해시값도 바꿔주어야한다.

3) 제네시스 블록(블록 0)의 parentHash는 어떤 특별한 값을 가지나요? 왜 그런가요?
  0x000...000 제네시스 블록은 부모 블록이 없기때문에 부모블록 값을 0 으로 정의해준다.

---

## 문제 11: MPT 트리 구조 (다이어그램 해석)

다음 다이어그램은 MPT의 노드 구조를 보여줍니다:

```mermaid
graph TD
    ROOT["Root Hash: 0xfff..."] --> EXT1["Extension Node<br/>path: 0a"]
    ROOT --> EXT2["Extension Node<br/>path: 0b"]

    EXT1 --> BRANCH["Branch Node<br/>(16개 슬롯)"]
    BRANCH --> LEAF1["Leaf: 계정 A<br/>주소: 0a1234..."]
    BRANCH --> LEAF2["Leaf: 계정 B<br/>주소: 0a5678..."]

    EXT2 --> LEAF3["Leaf: 계정 C<br/>주소: 0b9999..."]
```

**질문:**

1) 계정 A와 계정 B가 같은 Branch Node 아래에 있는 이유는 무엇인가요? (주소 패턴을 힌트로 사용하세요)
  계정 A와 계정 B가 모두 주소가 0a로 시작하기 때문이다.


2) Extension Node가 하는 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?
  주소가 0a1234,0a1235 가 있다고 가정할 때 extention node는 path=0a123 이런식으로 경로를 압축한다. 이렇게 하지않으면 0->a->1->2->3>4,5로 분기 이런식으로 depth가 깊어져 노드 수가 많아지고 storage의 효율이 안좋아진다,


3) Root Hash만 알면 어떻게 특정 계정의 데이터 존재를 **증명**할 수 있나요? (Light Client 관점에서)
서버가 Extention Node, Branch Node,Leaf Node 만 보내주면
client는 Leaf Hash 계산 -> Branch Hash 계산 -> Extention Hash 계산 ->Root Hash 계산 한 후 계산된 Root Hash와 블록에 있는 Root Hash를 비교해 증명할 수 있다.


---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
