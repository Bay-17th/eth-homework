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
B) 0xabc123... - 이전 블록의 해시를 저장하여 체인 연결과 불변성을 보장한다

**설명:**
블록체인은 말 그대로 '블록'들이 '체인'처럼 연결된 구조입니다. 이 연결 고리 역할을 하는 것이 바로 parentHash입니다. 새로 생성되는 블록(101)은 반드시 직전 블록(100)의 고유한 해시값(0xabc123...)을 자신의 헤더에 포함해야 합니다. 이를 통해 체인의 순서가 암호학적으로 고정되며, 누군가 과거 블록을 조작하려 할 때 이후의 모든 연결이 끊어지게 만들어 불변성을 보장합니다.

**오답 설명:**
* A: 자기 자신의 해시는 연결 고리가 될 수 없습니다.
* C: 블록 번호도 저장되지만, 단순한 숫자는 위변조를 감지할 수 없어 암호학적 연결 고리로 쓰일 수 없습니다.
* D: 헤더에 이전 블록 해시가 없다면 블록'체인'이 성립할 수 없습니다.

---

## 문제 2: MPT 목적 (객관식)

이더리움에서 Merkle Patricia Trie(MPT)를 사용하는 **가장 중요한 이유**는 무엇인가요?

**보기:**
A) 데이터를 암호화하여 외부에서 읽을 수 없게 한다
B) 트랜잭션 처리 속도를 10배 이상 높인다
C) 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명한다
D) 블록 크기를 줄여서 저장 공간을 절약한다

**답변:**
C) 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명한다

**설명:**
이더리움은 수많은 계정의 상태(잔액, 스마트 컨트랙트 데이터 등)를 관리해야 합니다. MPT는 이러한 데이터를 해시 트리 형태로 구성하여, 가장 꼭대기 노드인 'Root Hash' 하나만으로 트리 전체의 무결성을 대표합니다.
특히 스마트폰 등 저장 공간이 부족한 Light Node는 수백 GB의 전체 블록체인을 다운로드할 필요 없이, 이 Root Hash와 트리 경로의 일부만 검증하여 "내 잔액이 10 ETH가 맞다"는 것을 빠르고 정확하게 증명할 수 있습니다.

---

## 문제 3: 체인 연결과 보안 (객관식)

공격자가 블록 50의 트랜잭션을 수정하려고 합니다. 현재 체인의 최신 블록은 100입니다. 이 공격이 **왜** 어려운가요?

**보기:**
A) 블록 50은 너무 오래되어서 시스템에서 접근할 수 없다
B) 블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다
C) 블록 50은 이미 암호화되어 있어서 복호화 키가 필요하다
D) 네트워크 관리자만 과거 블록을 수정할 수 있다

**답변:**
B) 블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다

**설명:**
해시 함수의 특성상, 블록 50의 내용이 단 1비트만 바뀌어도 블록 50의 해시값은 완전히 다른 값으로 변합니다. 블록 51은 기존 블록 50의 해시를 parentHash로 가지고 있었으므로, 연결이 즉시 끊어집니다. 이 공격이 성공하려면 공격자는 블록 50의 해시를 다시 계산하고, 이어진 51, 52... 100까지의 모든 블록 해시를 짧은 시간에 다시 계산하여 정직한 네트워크가 형성한 체인을 합의 측면에서 따라잡아야 하므로 현실적으로 불가능에 가깝습니다.

---

## 문제 4: MPT 진화 과정 (단답형)

MPT(Merkle Patricia Trie)는 세 가지 자료구조의 장점을 결합한 것입니다:
1. **Trie** -> 2. **Patricia Trie** -> 3. **Merkle Patricia Trie**

**왜** 각 단계의 발전이 필요했나요? 각 단계가 해결하는 문제를 간단히 설명하세요.

**답변:**
1. Trie가 해결하는 문제: 검색 속도 향상. 문자열의 공통 Prefix를 공유하여 저장하므로, 이더리움의 긴 지갑 주소(0x...)나 데이터를 검색할 때 앞자리부터 순차적으로 빠르게 찾아갈 수 있도록 해줍니다.

2. Patricia Trie가 해결하는 문제 (Trie의 한계): 공간 낭비 문제 해결. 일반 Trie는 자식 노드가 하나뿐인 경로에서도 노드를 계속 생성하여 메모리를 심하게 낭비합니다. Patricia Trie는 자식이 하나뿐인 노드들을 하나의 'Extension Node'로 압축하여 저장 공간과 탐색 비용을 획기적으로 줄여줍니다.

3. Merkle Patricia Trie가 해결하는 문제 (Patricia Trie의 한계): 데이터 무결성 검증 추가. 압축된 트리에 암호학적 해시(Merkle)를 도입하여, 하위 노드들의 해시값을 부모 노드가 가지게 합니다. 이를 통해 데이터의 일부분만으로도 전체 데이터가 변조되지 않았음을 빠르고 가볍게 증명할 수 있게 만들었습니다.

---

## 문제 5: Eclipse Attack 방어 (단답형)

Eclipse Attack은 공격자가 피해자 노드의 **모든 피어 연결**을 자신이 통제하는 노드로 바꾸는 공격입니다.

1) 이 공격이 성공하면 피해자에게 **어떤 피해**가 발생할 수 있나요?
2) 개인 노드 운영자가 이 공격을 **방어**하기 위해 할 수 있는 행동은 무엇인가요?

**답변:**
1) 가능한 피해 (2가지 이상):
   * 이중 지불 공격 노출: 피해자는 공격자가 만든 가짜 네트워크 정보만 받게 되므로, 이미 다른 곳으로 송금된 암호화폐를 정상적인 입금으로 착각할 수 있습니다.
   * 네트워크 분리로 인한 채굴 파워 낭비: 피해자가 채굴자라면, 진짜 메인 체인과 동떨어진 고립된 블록을 계속 채굴하게 되어 연산력과 보상을 모두 날리게 됩니다.

2) 방어 방법 (2가지 이상):
   * 다양한 IP 대역의 피어 유지: 연결된 피어들이 특정 IP 대역에 몰려 있지 않은지 확인하고, 다양한 대역의 노드와 연결을 맺도록 설정합니다.
   * 신뢰할 수 있는 부트노드 하드코딩: 최초 연결 시 공격자의 노드가 아닌, 이더리움 재단 등에서 운영하는 신뢰할 수 있는 시드 노드에 강제로 접속하도록 설정합니다.

---

## 문제 6: 노드 종류 선택 (단답형)

친구가 이더리움 개발을 시작하려고 합니다. 다음 세 가지 상황에서 각각 어떤 노드 타입(Full, Light, Archive)을 추천하시겠습니까? **왜** 그 노드를 추천하는지도 설명하세요.

1) 모바일 지갑 앱 개발
2) 블록체인 데이터 분석 서비스 개발
3) 일반적인 dApp 백엔드 개발

**답변:**
1) 모바일 지갑 앱:
   추천 노드: Light Node
   이유: 스마트폰은 저장 공간, 메모리, 네트워크 대역폭이 매우 제한적입니다. 전체 블록 데이터를 다운로드하는 것은 불가능하므로, 블록 헤더만 받아오고 필요한 데이터만 MPT 증명을 통해 검증하는 경량 노드가 필수적입니다.

2) 블록체인 데이터 분석:
   추천 노드: Archive Node
   이유: "1년 전 1,000,000번째 블록에서 특정 지갑의 잔액은 얼마였나?" 같은 과거의 모든 상태 변화 이력을 조회해야 합니다. 일반 Full Node는 용량 확보를 위해 과거 상태를 가지치기하지만, Archive Node는 제네시스 블록부터의 모든 상태 데이터를 보존하고 있어 깊이 있는 분석이 가능합니다.

3) dApp 백엔드:
   추천 노드: Full Node
   이유: 현재 최신 상태의 블록체인 데이터를 스스로 검증하고, 사용자들의 트랜잭션을 네트워크에 안정적으로 브로드캐스팅해야 합니다. Archive Node처럼 거대한 저장 공간이 필요하지 않으면서도, 외부 서비스에 의존하지 않고 독립적인 검증이 가능해 보안과 성능의 밸런스가 가장 좋습니다.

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
  const { isConnected, address } = useAccount();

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
useAccount 훅은 현재 연결된 지갑의 상태 객체를 반환합니다. isConnected는 지갑이 현재 dApp에 연결되어 있는지 여부를 boolean 값(true/false)으로 알려주어 조건부 렌더링에 사용됩니다. address는 연결된 지갑의 16진수 이더리움 주소(0x...)를 담고 있어 사용자에게 화면으로 보여주기 위해 필수적입니다.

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
컨트랙트 데이터를 읽기 위해서는 '어디에 있는(address)', '어떤 형태의(abi)', '어떤 함수(functionName)'를 호출할지 명시해야 합니다. ABI가 있어야 wagmi가 반환값을 올바른 타입으로 디코딩할 수 있습니다.
또한, 이더리움의 uint256 타입은 자바스크립트에서 BigInt 객체로 반환됩니다. React는 객체를 직접 렌더링할 수 없으므로, 반드시 toString()이나 Number()를 사용하여 문자열/숫자 타입으로 변환한 뒤 화면에 출력해야 합니다. (?를 붙인 이유는 로딩 중일 때 data가 undefined일 수 있기 때문입니다.)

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
writeContract 함수를 호출할 때 인자로 전달하는 객체에 컨트랙트의 abi 필드가 누락되어 있습니다.

**2) 왜 이것이 문제인가:**
이더리움 네트워크(EVM)는 사람이 읽을 수 있는 'increment'라는 함수 이름을 그대로 이해하지 못합니다. ABI가 있어야 프론트엔드 라이브러리(wagmi/viem)가 함수 이름과 파라미터를 해싱하여 0x... 형태의 기계어 데이터(Hex Data)로 올바르게 인코딩할 수 있습니다. ABI가 없으면 트랜잭션 데이터를 생성할 수 없어 실행 전 에러가 발생합니다.

**3) 올바른 수정 방법:**
```typescript
// GOOD CODE - 수정된 버전을 작성하세요
import { useWriteContract } from 'wagmi';

// 컨트랙트 ABI 정의 (외부 파일에서 import 하는 것이 일반적입니다)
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
      abi: counterABI, // ABI 추가!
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
* 0x123... (블록 2의 해시값)

2) 만약 블록 1의 내용이 수정되면, 블록 2와 블록 3에 **어떤 영향**이 있나요? 왜 그런가요?
* 블록 1의 내용이 수정되면 블록 1의 해시(0xdef...)가 전혀 다른 값으로 변경됩니다. 이로 인해 블록 2의 parent 값과 실제 블록 1의 해시가 불일치하게 되어 블록 2가 유효하지 않게 됩니다. 블록 2가 유효하지 않으니 당연히 블록 2를 가리키고 있는 블록 3 역시 유효성을 상실합니다. 즉, 수정된 블록 이후의 모든 체인이 끊어지고 붕괴됩니다.

3) 제네시스 블록(블록 0)의 parentHash는 어떤 특별한 값을 가지나요? 왜 그런가요?
* 0x0000000000000000000000000000000000000000000000000000000000000000 (모두 0으로 채워진 32바이트 16진수 값)을 가집니다. 제네시스 블록은 블록체인 네트워크의 가장 첫 번째 블록이므로 연결할 '이전 블록' 자체가 존재하지 않기 때문입니다.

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
* 두 계정의 주소가 모두 0a라는 공통된 Prefix로 시작하기 때문입니다. MPT는 경로의 공통된 문자열을 묶어서 탐색하므로, 0a 경로를 타고 내려온 뒤 Branch Node에서 다음 자리의 문자(1 또는 5)에 따라 각 계정으로 갈라지게 됩니다.

2) Extension Node가 하는 역할은 무엇인가요? 없다면 어떤 문제가 생기나요?
* 여러 노드를 거쳐야 하는 길고 중복된 경로(예: 0a 등 갈림길 없이 하나로 쭉 이어지는 길)를 단 하나의 노드로 압축해 주는 역할입니다. 만약 Extension Node가 없다면, 갈림길이 없음에도 불구하고 각 글자마다 16개의 슬롯을 가진 텅 빈 Branch Node를 무의미하게 계속 생성해야 하므로 저장 공간이 낭비되고 탐색 시간도 길어집니다.

3) Root Hash만 알면 어떻게 특정 계정의 데이터 존재를 **증명**할 수 있나요? (Light Client 관점에서)
* 머클 증명 방식을 사용합니다. 라이트 클라이언트는 풀 노드로부터 특정 계정(A)에 해당하는 값과, 루트에서 그 계정까지 도달하는 데 필요한 MPT 노드들(경로상의 extension/branch/leaf 노드)을 전달받습니다. 이 노드들을 순서대로 해싱해 최종 결과가 이미 알고 있는 root hash와 일치하는지 확인하면, 해당 계정 데이터의 존재와 무결성을 검증할 수 있습니다.

---

## 제출 전 체크리스트

- [x] 모든 문제에 답변을 작성했는가?
- [x] 객관식 문제: 정답 선택 **이유**를 설명했는가?
- [x] 단답형 문제: 2-3문장 이상으로 충분히 설명했는가?
- [x] 코드 문제: 완성된 코드와 **왜 그렇게 작성했는지** 설명했는가?
- [x] 다이어그램 문제: 각 질문에 논리적으로 답변했는가?
