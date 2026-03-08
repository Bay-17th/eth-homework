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
정답:B

블록 101의 parenthash는 바로 이전 블록의 해시를 저장하는 칸이고, 그렇게 해야 블록들이 서로 연결돼서 중간 블록이 바뀌었을때 위조를 쉽게 발견할 수 있습니다. 
A처럼 자기 해시를 넣으면 블록들이 연결이 안되고 
C로 번호만 넣으면 내용이 위조됐는지 검증할 수 없고, 필드 안에는 실제로 값이 저장되기 때문에 해시가 저장되지 않는다는 D의 말은 틀렸습니다.

---

## 문제 2: MPT 목적 (객관식)

이더리움에서 Merkle Patricia Trie(MPT)를 사용하는 **가장 중요한 이유**는 무엇인가요?

**보기:**
A) 데이터를 암호화하여 외부에서 읽을 수 없게 한다
B) 트랜잭션 처리 속도를 10배 이상 높인다
C) 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명한다
D) 블록 크기를 줄여서 저장 공간을 절약한다

**답변:**
정답:C

MPT는 이더리움이 데이터를 저장하고, 데이터가 맞는지 증명하는 트리구조입니다. 데이터 하나가 바뀌면 경로 해시들이 연쇄적으로 바뀌고 루트도 바뀌는데 루트 해시만 알아도 이 값이 진짜 포함됐는지 검증 가능하기때문에 전체 데이터 없이 경로 노드들만으로 확인이 가능하기때문에 사용합니다

---

## 문제 3: 체인 연결과 보안 (객관식)

공격자가 블록 50의 트랜잭션을 수정하려고 합니다. 현재 체인의 최신 블록은 100입니다. 이 공격이 **왜** 어려운가요?

**보기:**
A) 블록 50은 너무 오래되어서 시스템에서 접근할 수 없다
B) 블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다
C) 블록 50은 이미 암호화되어 있어서 복호화 키가 필요하다
D) 네트워크 관리자만 과거 블록을 수정할 수 있다

**답변:**
정답:B

블록 50이 수정되면 블록 51의 parenthash랑 안맞게 되어 이 불일치가 52부터 100까지 연쇄적으로 퍼져서 연결이 깨지게 됩니다. 그래서 공격자는 51부터 100까지 전부 다시 계산해서 만들고, 네트워크 합의까지 가져와야 해서 현실적으로 공격이 어려운것 같습니다


---

## 문제 4: MPT 진화 과정 (단답형)

MPT(Merkle Patricia Trie)는 세 가지 자료구조의 장점을 결합한 것입니다:
1. **Trie** -> 2. **Patricia Trie** -> 3. **Merkle Patricia Trie**

**왜** 각 단계의 발전이 필요했나요? 각 단계가 해결하는 문제를 간단히 설명하세요.

**답변:**

1. Trie가 해결하는 문제:
   
   기존 key-value저장은 값은 저장이 되지만 구조적으로 경로가 명확하지 않거나 증명하기 어려운 문제가 있었습니다. Trie는 키를 글자단위로 쪼개서 트리 경로로 저장하기 때문에 조회 경로가 일정하고, prefix 기반 구조가 명확해서 특정키를 일관된 방식으로 찾을 수 있습니다

2. Patricia Trie가 해결하는 문제 (Trie의 한계):
   Trie는 여전히 키가 많고 길면 중간 노드가 엄청 많아진다는 한계가 있었습니다. Patricia 는 단일 자식으로 길게 이어진 경로를 압축해 불필요한 노드를 줄여서 트리를 더 작게 만들어서 이러한 문제를 해결하였습니다

3. Merkle Patricia Trie가 해결하는 문제 (Patricia Trie의 한계):
   
   Patricia Trie는 여전히 이 값이 진짜로 상태에 포함되는지 암호학적으로 강하게 증명하는 기능이 부족했습니다. 즉, 효율은 좋아졌지만 신뢰 검증이 약한데, 여기에 Merkle 아이디어를 붙여서 각 노드를 해시하고, 최상단 루트해시로 전체 상태를 대표하게 함으로써 이 문제를 해결하였습니다.
  
  - 데이터가 하나만 바뀌어도 해당 경로 해시와 루트 해시가 바뀌기 때문에 위변조 탐지가 용이하고,
  - 전체 데이터베이스를 다 가져오지 않고도 경로노드만 받아서 검증할 수 있습니다




---

## 문제 5: Eclipse Attack 방어 (단답형)

Eclipse Attack은 공격자가 피해자 노드의 **모든 피어 연결**을 자신이 통제하는 노드로 바꾸는 공격입니다.

1) 이 공격이 성공하면 피해자에게 **어떤 피해**가 발생할 수 있나요?
2) 개인 노드 운영자가 이 공격을 **방어**하기 위해 할 수 있는 행동은 무엇인가요?

**답변:**

1) 가능한 피해 (2가지 이상):
   
   공격자가 피해자 노드의 피어를 전부 장악하면 피해자 노드는 공격자가 보여주는 데이터만 보게됩니다. 그래서
   1. 잘못된 블록 번호, 헤더등 공격자가 왜곡한 체인 상태를 믿게 되고 
   2. 피해자가 보낸 트랜잭션을 피어한테 전달해서 네트워크 전체로 퍼뜨려야 하는데 악성 피어가 둘러싸고 있으면 검열을 당하거나 전파가 느려질 수 있습니다.

2) 방어 방법 (2가지 이상):
   1. 같은 ip 대역, 같은 ASN 피어에 몰리지 않게 분산시키고, 지역과 네트워크가 다른 피어들과 연결시킵니다
   2. 신뢰 가능한 고정 피어를 직접 고정 연결해서 완전히 고립되는 상황을 피합니다
   3. 클라이언트 버젼을 최신으로 유지해서 개선된 로직을 바로바로 반영할 수 있게합니다




---

## 문제 6: 노드 종류 선택 (단답형)

친구가 이더리움 개발을 시작하려고 합니다. 다음 세 가지 상황에서 각각 어떤 노드 타입(Full, Light, Archive)을 추천하시겠습니까? **왜** 그 노드를 추천하는지도 설명하세요.

1) 모바일 지갑 앱 개발
2) 블록체인 데이터 분석 서비스 개발
3) 일반적인 dApp 백엔드 개발

**답변:**

1) 모바일 지갑 앱: 
   추천 노드:Light node
   이유: 모바일은 저장공간, 배터리, 네트워크 제약이 커서 전체 체인을 다 들고있는 나머지 타입보다 전체 데이터를 저장하지 않고 필요한 정보만 받아서 검증하는 라이트노드가 적합합ㄴ다

2) 블록체인 데이터 분석:
   추천 노드:Archive Node
   이유: 과거의 모든 상태 히스토리를 조회해야 하므로 아카이브 노드가 필요하다고 생각합니다

3) dApp 백엔드:
   추천 노드:Full
   이유: full노드는 록/트랜잭션을 검증하고 현재 상태를 유지하는 역할을 하는데, 운영 비용도 합리적이기 때문에 최신 상태를 조회하고 트랜잭션을 처리하는 디앱서버에 적합하다고 생각하였습니다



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
import { useAccount } from 'wagmi';// wagmi 라이브러리에서 useAccount 가져오기

//WalletStatus라는 화면 컴포넌트 만들기
function WalletStatus() {
  //useAccount() 실행해서 지갑 정보 받기 그중 address, isConnected만 꺼내 변수로 저장함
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

useAccount는 지갑의 현재 상태를 물어보는 함수이고
const { address, isConnected } = useAccount();
여기서 isConnected는 지갑이 연결됐는지 여부를 보여주는 조건문이고, address는 연결된 지갑의 주소값을 저장하고 있어서 연결된 경우 사용자에게 현재 주소를 보여줍니다.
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
  
  const { data, isLoading, error } = 
  useReadContract({
    address: '0x1234...5678',
    abi: counterABI,
    functionName: 'getCount',
  });

  if (isLoading) return <div>로딩 중...</div>;
  if (error) return <div>에러 발생</div>;

  return <div>현재 카운트: {data?.toString() ?? '0'}</div>;
}


```

**왜 이렇게 작성했나요:**

코드는 컨트랙트의 getCount()값을 읽어서 화면에 보여주는 역할을 합니다 useReadContract를 사용하려면 
- adderss: 어떤 컨트랙트를 읽을지
- abi: 그 컨트랙트 함수의 설명서( 함수 이름/ 입출력 타입)
- functionName: 설명서중 어떤 함수를 호출할지
를 정확히 설정해야 하고, 

`data?.toString() ?? '0'`
여기서는 
- data: 컨트랙트에서 읽어온 값
- toString(): 숫자를 화면에 보여주기 쉬운 문자열로 바꾸는 함수이고, bigint는 JS 의 일반 숫자랑 타입이 달라서 UI에서 오류가 나기 쉽기때문에 문자열로 바꿔서 화면에 출력해야합니다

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
writeContract 호출에 abi가 빠져있습니다


**2) 왜 이것이 문제인가:**
abi 가 없으면 wagmi, viem이 increment()를 어떤 형식으로 EVM에 보내야될지 몰라서 호출에 실패하게 됩니다. 그래서 문자열을 바이트 데이터로 바꾸기 위해서는 함수이름, 파라미터 개수와 타입, 반환타입을 포함한 ABI가 꼭 필요합니다


**3) 올바른 수정 방법:**
```typescript

import { useWriteContract } from 'wagmi';

const counterABI = [
  {
    name: 'increment',
    type: 'function',
    stateMutability: 'nonpayable',
    inputs: [],
    outputs: [],
  },
] as const;

function IncrementButton() {
  const { writeContract, isPending } = useWriteContract();

  const handleClick = () => {
    writeContract({
      address: '0x1234...5678',
      abi: counterABI,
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
   : 블록 2의 해시값은 0x123... 이 들어가야합니다

2) 만약 블록 1의 내용이 수정되면, 블록 2와 블록 3에 **어떤 영향**이 있나요? 왜 그런가요?
   : 블록 1이 수정되면 블록 1의 해시가 바뀌고, 블록 2의 parentHash가 불일치하게됩니다 그래서 블록 2의 해시도 다시 바뀌고, 그 영향이 블록3까지 다시 연쇄 전파됩니다


3) 제네시스 블록(블록 0)의 parentHash는 어떤 특별한 값을 가지나요? 왜 그런가요?
   : 제네시스블록의 parentHash는 보통 0x0000...의 제로해시를 가지는데, 첫 블록이라 부모 블록이 없기 때문입니다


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
   :계정 A와 B가 같은 브랜치 노드 아래인 이유는 공통 prefix 0a를 공유해서, 그 지점까지는 같은 경로를 타고 내려오다가 이후 자리에서 갈라지기 때문입니다. 


2) Extension Node가 하는 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?
   : extension node는 공통 경로를 압축해서 노드의 수를 줄여서 트리를 효율적으로 만드는 역할을 합니다. 만약 extension 노드가 없으면 중간 노드가 많아져서 저장과 조회, 증명의 경로가 비효율적이게 됩니다.


3) Root Hash만 알면 어떻게 특정 계정의 데이터 존재를 **증명**할 수 있나요? (Light Client 관점에서)
   : 해당 계정까지의 경로 노드를 받아서 각 노드 해시를 다시 계산해 올라가서 최종값이 루트해시랑 같으면 그 데이터의 존재와 정확성이 증명됩니다


---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
