# Week 4 퀴즈 답안

## 문제 1: 블록 헤더 필드

**답변: B**

블록 101의 parentHash는 블록 100의 해시인 0xabc123...을 저장한다.

왜 이렇게 하냐면 블록들을 체인처럼 연결해서 순서와 불변성을 보장하기 위함이다. 블록 100을 수정하면 해시가 바뀌고, 블록 101의 parentHash와 안 맞게 된다. 그러면 블록 101도 invalid가 되고, 그 뒤 모든 블록도 invalid가 된다. 이렇게 해서 과거 블록을 고치는 게 어렵게 만든다.

---

## 문제 2: MPT 목적

**답변: C**

MPT는 전체 데이터 없이도 특정 데이터의 존재와 정확성을 효율적으로 증명하는 게 가장 중요하다.

예를 들어 Light Node는 전체 블록체인 데이터를 다운로드 안 하고도 Merkle Proof만 받아서 "이 트랜잭션이 진짜 이 블록에 있나" 확인할 수 있다. Root Hash만 알면 되서 데이터가 작다.

---

## 문제 3: 체인 연결과 보안

**답변: B**

블록 50을 수정하면 해시가 바뀌고, 블록 51부터 100까지 모든 블록의 parentHash가 불일치하게 된다.

블록 해시는 블록 내용(헤더 + 트랜잭션)을 해싱한 거라서 내용이 조금이라도 바뀌면 완전히 다른 해시가 나온다. 그래서 블록 50을 고치면 51의 parentHash가 맞지 않게 되고, 51도 다시 계산해야 하고... 이렇게 끝까지 다 고쳐야 해서 공격 비용이 엄청나게 비싸진다.

---

## 문제 4: MPT 진화 과정

**Trie:**
- 문자열이나 키를 한 글자씩 나눠서 트리 구조로 저장
- 검색 시간이 키 길이에 비례해서 빠름
- 하지만 경로가 길어지면 공간 낭비가 심함

**Patricia Trie:**
- 한 글자씩이 아니라 공통 접두사를 압축해서 저장
- 예: "cat", "car" → "ca" 한 번만 저장
- Trie보다 공간 효율적이고 빠름

**Merkle Patricia Trie:**
- Patricia Trie에 Merkle Tree 개념 추가
- 각 노드에 해시값을 저장해서 트리 전체의 무결성을 검증 가능
- Root Hash만으로 전체 트리의 무결성 증명 가능

---

## 문제 5: Eclipse Attack 방어

**1) 피해:**
- 피해자가 가짜 블록체인을 보게 됨 (공격자가 조작한 체인)
- 이중지불(Double Spending)에 속을 수 있음
- 진짜 네트워크와 차단되어 정상적인 트랜잭션을 못 봄

**2) 방어 방법:**
- 다양한 소스에서 피어를 찾음 (Bootstrap 노드 여러 개 사용)
- 비밀번호 같은 추가 인증 사용
- 오랜 기간 연결된 신뢰할 수 있는 피어 유지
- 비정상적인 피어 연결 패턴 감지

---

## 문제 6: 노드 종류 선택

**1) 모바일 지갑 앱:**
- 추천: Light Node
- 이유: 모바일 기기는 저장공간과 배터리가 제한적이라 Full Node를 돌리기 어려움. Light Node는 필요한 데이터만 요청해서 가볍게 동작함.

**2) 블록체인 데이터 분석:**
- 추천: Archive Node
- 이유: 모든 블록의 모든 상태(잔액 등)를 조회해야 해서. Archive Node는 모든 시점의 상태를 저장하고 있음.

**3) dApp 백엔드:**
- 추천: Full Node
- 이유: 최신 상태를 조회하고 트랜잭션을 검증해야 함. Light Node는 검증 못 하고, Archive Node는 과함. Full Node가 적당함.

---

## 문제 7: useAccount Hook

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

- `useAccount`: 현재 연결된 지갑 정보를 가져오는 wagmi hook
- `address`: 연결된 지갑 주소 (string | undefined)
- `isConnected`: 지갑 연결 여부 (boolean)

---

## 문제 8: useReadContract Hook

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

- `abi`: 컨트랙트 ABI (어떤 함수가 있는지 정의)
- `functionName`: 호출할 함수 이름
- `data`: 함수 반환값 (BigInt라서 toString()으로 변환)

---

## 문제 9: useWriteContract 버그

**1) 발견한 문제점:**
- `abi`가 빠져있음

**2) 왜 이것이 문제인가:**
- wagmi가 어떤 함수를 호출해야 하는지 모름
- 함수 파라미터 타입, 반환 타입을 알 수 없어서 트랜잭션 생성 실패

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

## 문제 10: 블록 연결 구조

**1) 블록 3의 parent:**
블록 2의 해시인 0x123...

**2) 블록 1 수정의 영향:**
- 블록 1의 해시가 바뀜
- 블록 2의 parentHash가 맞지 않게 됨
- 블록 2도 invalid가 되고, 3도 invalid가 됨
- 즉, 블록 1을 수정하려면 2, 3까지 다시 채굴해야 함

**3) 제네시스 블록의 parentHash:**
0x000...0 (0으로 채워진 특수값)

제네시스 블록은 첫 블록이라 이전 블록이 없어서. 이걸로 특별한 첫 블록임을 표시함.

---

## 문제 11: MPT 트리 구조

**1) 계정 A와 B가 같은 Branch Node 아래에 있는 이유:**
둘 다 주소가 0a로 시작해서 같은 Extension Node(0a) 아래에 있음. 그 다음 글자가 다른데(1 vs 5), Branch Node의 다른 슬롯에 저장됨.

**2) Extension Node 역할:**
공통 접두사를 압축해서 저장. 없으면 한 글자씩만 공유하는 노드가 많이 생겨서 트리가 너무 커지고 비효율적이 됨.

**3) Root Hash로 증명:**
- Light Client는 Root Hash만 알고 있음
- Full Node에게 "계정 A의 데이터 줘"라고 요청
- Full Node는 데이터 + Merkle Proof(경로상의 해시들)를 줌
- Light Client는 Proof를 따라가서 Root Hash가 맞는지 확인
- Root Hash가 맞으면 데이터가 진짜임을 신뢰할 수 있음
