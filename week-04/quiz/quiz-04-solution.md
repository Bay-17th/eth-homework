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
B) 0xabc123... - 이전 블록의 해시를 저장하여 체인 연결과 불변성을 보장한다.
이전 블록의 해시값을 현재 블록이 포함하고 있어야 블록들이 체인처럼 연결될 수 있다. 만약 앞선 블록의 데이터가 조금이라도 바뀌면 해시값이 변하게 되고, 이를 참조하는 모든 뒤쪽 블록들의 연결이 끊어지기 때문에 데이터 변조가 불가능해진다.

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
C) 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명한다.
이더리움의 방대한 상태 데이터를 다 저장하지 않고도, 루트 해시와 몇 개의 경로 정보만 있으면 특정 계정의 잔액이 맞는지 쉽게 증명할 수 있다. 이는 모든 데이터를 갖지 못하는 라이트 노드에게 필수적인 기능이다.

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
B) 블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다.
블록 50의 내용을 수정하면 해당 블록의 해시가 변하고, 이를 parentHash로 가진 51번 블록도 영향을 받는다. 결국 최신 블록까지의 모든 해시를 다시 계산해서 체인을 새로 쌓아야 하므로 공격이 사실상 불가능하다.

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
1. Trie가 해결하는 문제: 공통 접두어를 사용하는 주소들을 효율적으로 탐색하고 저장할 수 있다.
2. Patricia Trie가 해결하는 문제: 자식이 하나뿐인 노드들을 합치는 경로 압축을 통해 트리의 깊이를 줄이고 저장 공간을 절약한다.
3. Merkle Patricia Trie가 해결하는 문제: 해시값을 사용하여 데이터의 무결성을 증명할 수 있게 하여, 특정 데이터가 실제로 존재하는지 검증이 가능해진다.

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
1) 가능한 피해: 공격자가 가짜 블록 정보를 주어 이중 지불을 유도하거나, 사용자의 트랜잭션이 네트워크에 전파되지 못하도록 가로막을 수 있다.
2) 방어 방법: 신뢰할 수 있는 노드들을 고정 피어로 설정하거나, 나가는 연결(Outbound)의 피어들이 특정 네트워크 대역에 쏠리지 않도록 분산시켜야 한다.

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
   추천 노드: Light Node
   이유: 모바일은 용량과 연산 능력이 부족하므로, 헤더와 MPT 증명만으로 필요한 정보를 확인하는 방식이 효율적이다.
2) 블록체인 데이터 분석:
   추천 노드: Archive Node
   이유: 과거의 모든 트랜잭션과 시점별 상태 값을 모두 조회해야 분석이 가능하기 때문에 모든 히스토리를 저장해야 한다.
3) dApp 백엔드:
   추천 노드: Full Node
   이유: 현재의 상태를 확인하고 트랜잭션을 전파하기에 충분하며, 아카이브 노드보다 운영 비용 면에서 유리하다.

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
import { useAccount } from 'wagmi';

function WalletStatus() {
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
useAccount 훅에서 지갑 주소(`address`)와 연결 상태(`isConnected`)를 가져와서 사용한다. 연결되지 않았을 때는 예외 처리를 하여 사용자에게 상태를 알려준다.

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
    address: '0x1234...5678',
    abi: counterABI,
    functionName: 'getCount',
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
컨트랙트를 읽기 위해서는 해당 컨트랙트 주소, ABI, 그리고 호출할 함수 이름이 필수적으로 필요하다. 리턴된 BigInt 데이터는 문자열로 변환하여 출력한다.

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
writeContract 호출 시 컨트랙트의 ABI가 누락되었다.


**2) 왜 이것이 문제인가:**
<!--
이 문제가 어떤 오류나 동작 이상을 일으키는지 설명하세요.
-->
ABI가 없으면 해당 함수가 어떤 데이터를 필요로 하는지 알 수 없으므로 트랜잭션을 인코딩할 수 없어 실행에 실패한다.


**3) 올바른 수정 방법:**
```typescript
import { useWriteContract } from 'wagmi';

function IncrementButton() {
  const { writeContract, isPending } = useWriteContract();

  const handleClick = () => {
    writeContract({
      address: '0x1234...5678',
      abi: counterABI, // ABI 추가
      functionName: 'increment',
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
블록 2의 해시인 `0x123...`이 들어간다.


2) 만약 블록 1의 내용이 수정되면, 블록 2와 블록 3에 **어떤 영향**이 있나요? 왜 그런가요?
블록 1의 데이터가 수정되면 해시(H1)가 바뀌고, 이를 참조하는 블록 2의 parentHash도 달라진다. 결과적으로 블록 2의 해시(H2)와 그 이후 모든 블록의 해시가 변하게 된다.


3) 제네시스 블록(블록 0)의 parentHash는 어떤 특별한 값을 가지나요? 왜 그런가요?
보통 `0` 또는 빈 값을 가진다. 시작점인 제네시스 블록은 이전 블록이 존재하지 않기 때문이다.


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
두 주소의 앞부분(Prefix)이 '0a'로 동일하기 때문에 같은 경로를 공유하다가 Branch 노드에서 갈라지게 된다.


2) Extension Node가 하는 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?
자식이 하나뿐인 노드들을 하나로 묶어 트리의 높이를 낮춘다. 이게 없으면 트리가 너무 깊어져서 데이터를 조회할 때마다 해시 연산 비용이 커진다.


3) Root Hash만 알면 어떻게 특정 계정의 데이터 존재를 **증명**할 수 있나요? (Light Client 관점에서)
루트 해시와 내가 가진 경로 증명값들을 합쳐서 계산했을 때 최종 루트 해시와 일치하면, 해당 데이터가 변조되지 않았음을 증명할 수 있다.


---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
