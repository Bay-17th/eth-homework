# Week 3 퀴즈: EVM/Security patterns

**제출 방법:**
1. 이 파일을 복사하여 `quiz-03-solution.md`로 저장
2. 각 문제에 답변 작성 (왜 그런지 설명 포함)
3. Pull Request 생성 (`quiz_submission` 템플릿 사용)

**평가 기준:**
- 정답 여부보다 **개념 이해도**를 중점 평가합니다
- 특히 **보안 취약점 식별과 방어 패턴**을 중점 평가합니다
- 코드 문제는 문법보다 보안 논리를 평가합니다

---

## 문제 1: [이론] EVM 개념 (객관식)

EVM(Ethereum Virtual Machine)이 "결정론적(deterministic)"으로 실행되어야 하는 이유는?

**보기:**
A) 모든 노드가 같은 CPU를 사용해야 하므로
B) 모든 노드가 같은 입력에 대해 같은 결과를 얻어야 합의가 가능하므로
C) 트랜잭션 처리 속도를 높이기 위해
D) 개발자가 코드를 디버깅하기 쉽게 하기 위해

**답변:**
B  
모든 노드가 각각 환경에 의해 실행 결과가 달라진다면 네트워크가 합의를 이룰 수 없다.

---

## 문제 2: [이론] Storage vs Memory (객관식)

다음 코드에서 `data` 변수의 저장 위치와 특성을 올바르게 설명한 것은?

```solidity
function process(uint[] memory data) public pure returns (uint) {
    uint sum = 0;
    for (uint i = 0; i < data.length; i++) {
        sum += data[i];
    }
    return sum;
}
```

**보기:**
A) Storage에 저장되며 함수 종료 후에도 유지된다
B) Memory에 저장되며 함수 종료 시 삭제된다
C) Stack에 저장되며 가장 비싼 저장 공간이다
D) Calldata에 저장되며 수정이 가능하다

**답변:**
B  
memory 키워드는 메모리에 저장되며 해당 데이터가 트랜잭션 실행 중에만 임시로 존재하며, 함수 실행이 완료되면 즉시 휘발된다.  
Stroage > Memory > Stack 순으로 비용이 발생한다. Stroage가 가장 비싼 이유는 네트워크의 모든 노드가 이 데이터를 영구히 보관해야 하기 때문이다.

---

## 문제 3: [이론] Gas 비용 (객관식)

다음 중 Gas 비용이 가장 높은 연산은?

**보기:**
A) ADD (덧셈)
B) MUL (곱셈)
C) SLOAD (Storage 읽기)
D) SSTORE (Storage 쓰기)

**답변:**
D  
Storge는 영구적인 저장되는 데이터로 모든 노드들에 저장되기 때문에 비용이 높다. 즉, Stroage에 값을 저장하는 SSTORE가 가장 비용이 높다.

---

## 문제 4: [이론] CEI 패턴 (단답형)

**왜** CEI(Checks-Effects-Interactions) 패턴에서 Effects(상태 변경)가 Interactions(외부 호출)보다 먼저 와야 하나요?

재진입 공격 시나리오와 연결해서 구체적으로 설명하세요.

**답변:**
외부 호출이 발생하면 제어권이 호출한 컨트랙트로 넘어가게 되는데 공격자가 fallback 함수 등을 이용해 다시 원래의 함수를 호출 가능하다. 즉, 중복으로 공격자에게 자금을 전달할 수 있다.  
이러한 공격을 "재진입 공격"이라 한다. 재진입 공격은 상태 변경 이전에 외부 호출이 앞서 발생한 스마트 컨트랙트 취약점이다.  
그래서 상태 변경을 우선 처리한다.

---

## 문제 5: [이론] The DAO 사건 교훈 (단답형)

2016년 The DAO 해킹($60M 피해)에서 우리가 배워야 할 **가장 중요한 교훈**은 무엇인가요?

이 사건 이후 이더리움 생태계에 어떤 변화가 있었나요?

**답변:**
어느 외부 호출같은 low-level 함수는 조심히 사용해야한다.  
또한, 다수의 참가자들이 해킹 피해를 입은 블록체인 기록을 복구하는 하드 포크에 찬성함으로 이더리움에 기여한다.

---

## 문제 6: [코드] 재진입 공격 식별 (취약점 찾기)

다음 코드에서 재진입 공격 취약점을 찾으세요:

```solidity
// BAD CODE - 취약점 찾기
contract VulnerableVault {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) public {
        require(balances[msg.sender] >= amount, "Insufficient balance");

        // ETH 전송
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Transfer failed");

        // 잔액 차감
        balances[msg.sender] -= amount;
    }
}
```

**1) 발견한 취약점:**
재진입 공격 취약점, withdraw의 msg.sender.call  


**2) 왜 이것이 문제인가:**
1. 공격자 컨트랙트가 withdraw 함수를 호출한다.  
2. 잔액을 확인하고 call 함수를 통해 이더를 전송한다.  
3. 공격자 컨트랙트의 fallback 또는 receive 함수가 실행되며 다시 withdraw를 호출한다.  
4. 상태 변환 코드가 실행되지 않았기 때문에 공격자의 잔액이 여전히 충분하다고 판단하여 이더를 재전송한다.  
5. 잔여 이더가 withdraw양보다 낮을때까지 무한 반복한다.


**3) 올바른 수정 방법 (CEI 패턴):**
```solidity
// GOOD CODE - CEI 패턴으로 수정하세요
function withdraw(uint256 amount) public {
    require(balances[msg.sender] >= amount, "Insufficient balance");

    balances[msg.sender] -= amount; 

    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}
```

---

## 문제 7: [코드] CEI 패턴 구현 (빈칸 채우기)

다음 코드의 빈칸을 채워 CEI 패턴을 완성하세요:

```solidity
function secureWithdraw(uint256 amount) public {
    // 1. Checks - 조건 확인
    require(______________________, "Insufficient balance");

    // 2. Effects - 상태 변경 (외부 호출 전에!)
    ______________________;

    // 3. Interactions - 외부 호출 (마지막에!)
    (bool success, ) = msg.sender.call{value: ______}("");
    require(success, "Transfer failed");
}
```

**답변:**
```solidity
function secureWithdraw(uint256 amount) public {
    require(balances[msg.sender] >= amount, "Insufficient balance");

    balances[msg.sender] -= amount; 

    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}
```

**왜 이 순서가 중요한가요:**
외부 호출보다 상태 변환을 우선 처리해서 공격자 컨트랙트가 withdraw를 재호출 하는것을 방지한다.


---

## 문제 8: [코드] tx.origin 취약점 (취약점 찾기)

다음 코드에서 보안 취약점을 찾으세요:

```solidity
// BAD CODE - 취약점 찾기
contract PhishingVulnerable {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function transferOwnership(address newOwner) public {
        require(tx.origin == owner, "Not owner");
        owner = newOwner;
    }
}
```

**1) 발견한 취약점:**
transferOwnership의 require(tx.origin == owner, "Not owner");로직이다.


**2) 공격 시나리오:**
tx.origin은 EOA를 반환하고, owner가 공격자의 컨트랙트의 함수를 호출하면 컨트랙트 소유권이 공격자에게 넘어간다.


**3) 올바른 수정 방법:**
```solidity
contract PhishingVulnerable {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function transferOwnership(address newOwner) public {
        require(msg.owner == owner, "Not owner");
        owner = newOwner;
    }
}
```

---

## 문제 9: [코드] ReentrancyGuard 적용 (빈칸 채우기)

다음 코드의 빈칸을 채워 ReentrancyGuard를 적용하세요:

```solidity
// TODO: OpenZeppelin import
import "@openzeppelin/contracts/security/ReentrancyGuard.sol"; 

// TODO: 상속 추가
contract SecureVault is ReentrancyGuard {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    // TODO: modifier 추가
    function withdraw(uint256 amount) public nonReentrant {
        require(balances[msg.sender] >= amount, "Insufficient");
        balances[msg.sender] -= amount;
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Failed");
    }
}
```

**답변:**
```solidity
// 빈칸을 채운 완성 코드를 작성하세요
```

**CEI 패턴 vs ReentrancyGuard - 언제 무엇을 사용하나요:**

CEI : 상대적으로 가스 소모가 적다. 그러나, 로직이 복잡해지면 순서 맞추는게 어려워진다.  
ReentrancyGuard : 구현이 간단하고 기타 버그 발생을 낮춘다. 그러나 CEI와 대조적으로 가스 소모가 높다.


---

## 문제 10: [다이어그램] 재진입 공격 흐름 해석 (다이어그램 분석)

다음 재진입 공격 시퀀스 다이어그램을 분석하세요:

```mermaid
sequenceDiagram
    participant A as 공격자
    participant V as VulnerableVault

    Note over A,V: 초기 상태: Vault 잔액 10 ETH, 공격자 예치금 1 ETH

    A->>V: 1. withdraw(1 ether) 호출
    V->>V: 2. require 통과 (잔액 1 ETH >= 1 ETH)
    V->>A: 3. call{value: 1 ether}() - ETH 전송
    Note over A: 4. receive() 트리거됨
    A->>V: 5. receive()에서 다시 withdraw(1 ether) 호출
    V->>V: 6. require 통과 (잔액 아직 1 ETH!)
    V->>A: 7. 또 1 ETH 전송
    Note over A: 8. 반복...
    Note over V: 9. Vault 잔액 0이 될 때까지 반복
    V->>V: 10. 최종: balances[attacker] -= 1 ether (여러 번 실행됨)
```

**질문 1:** 6번에서 require 체크가 통과하는 이유는 무엇인가요?

**답변:**
잔액 차감 로직(상태변경)인 10번을 거치지 않는다. 즉, 상태는 그대로 유지되기 때문에 require를 통과한다.


**질문 2:** CEI 패턴을 적용하면 6번에서 어떻게 되나요?

**답변:**
상태 변경 처리 로직이 call보다 먼저 실행되면 require에서 에러가 발생하고 공격자 컨트랙트의 무한 withdraw호출을 막는다.


**질문 3:** 공격자가 총 몇 ETH를 탈취할 수 있나요? (예치금 1 ETH, Vault 총 잔액 10 ETH 가정)

**답변:**
최대 11ETH 탈취 가능하다. 기존의 1ETH, Vault의 10ETH를 합친 값이다.


---

## 자기 평가

모든 문제를 풀었다면, 아래 체크리스트로 자기 평가를 해보세요:

- [O] EVM의 결정론적 실행 필요성을 이해했다
- [O] Storage/Memory/Stack의 차이와 비용을 알고 있다
- [O] 재진입 공격의 원리를 설명할 수 있다
- [O] CEI 패턴으로 재진입 공격을 방어할 수 있다
- [O] tx.origin vs msg.sender의 보안 차이를 알고 있다
- [O] ReentrancyGuard를 적용할 수 있다

---

## 참고 자료

- 이론: `eth-materials/week-03/theory/slides.md`
- 취약한 코드: `eth-homework/week-03/dev/src/Vault.sol`
- 안전한 코드: `eth-homework/week-03/dev/src/VaultSecure.sol`
- 테스트: `eth-homework/week-03/dev/test/Vault.t.sol`
- 용어: `eth-materials/resources/glossary.md`
