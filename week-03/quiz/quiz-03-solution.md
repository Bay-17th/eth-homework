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
정답:B
VM이 결정론적이어야 하는 이유는 전 세계 모든 노드가 같은 트랜잭션 입력을 받았을 때 항상 같은 실행 결과를 내야 블록 합의가 가능하기 때문입니다.  
만약 어떤 노드는 A 결과를, 다른 노드는 B 결과를 내면 같은 블록을 두고도 판단이 갈려 체인이 분리될 수 있습니다.  
그렇기 때문에 컨트랙트 내부에서 실행할 때마다 값이 달라지는 함수를 사용하거나 외부 API를 직접 호출하는 방식이 금지됩니다. 그런 값은 노드마다 달라질 수 있어 합의를 깨기 때문입니다.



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

정답:B
코드에 memory data라고 명시되어있으므로 data는 함수 실행중에만 살아있는 임시 메모리 영역에 저장되고 함수가 끝나면 메모리 데이터는 사라집니다. Storage, memory, stack 순으로 비용이 비싼데, storage는 모든 노드가 그 상태를 영구히 저장하고 복제해야 해서 가장 비싼 반면, 스택은 짧은 값 계산용으로 쓰이는 가장 가벼운 영역이기때문에 비용이 가장 저렴합니다.

---

## 문제 3: [이론] Gas 비용 (객관식)

다음 중 Gas 비용이 가장 높은 연산은?

**보기:**
A) ADD (덧셈)
B) MUL (곱셈)
C) SLOAD (Storage 읽기)
D) SSTORE (Storage 쓰기)

**답변:**

정답D

SSTORE은 블록체인의 영구 저장소에 값을 쓰기때문에 가장 비쌉니다.
gas는 네트워크 전체가 드는 일에 대한 요금이기 때문에
1. 영구적이고
2. 모든 노드가 동일하게 저장, 복제해서 합의 기준이 되는
스토리지 데이터의 특성때문에 가스 비용이 가장 높고
add, mul같은 산술연산은 일시적인 계산이라 비용이 훨씬 낮습니다.

---

## 문제 4: [이론] CEI 패턴 (단답형)

**왜** CEI(Checks-Effects-Interactions) 패턴에서 Effects(상태 변경)가 Interactions(외부 호출)보다 먼저 와야 하나요?

재진입 공격 시나리오와 연결해서 구체적으로 설명하세요.

**답변:**
CEI에서 상태변경을 먼저 하는 이유는, 외부 호출을 하면 상대 컨트랙트 코드가 실행되면서 다시 우리 함수로 들어오는 재진입 문제가 생길 수 있기 때문입니다.  
이때 잔액 같은 상태를 아직 안 바꿨으면 재진입한 호출도 `require`를 또 통과해서 같은 돈을 여러 번 뺄 수 있습니다.  
그래서 상태를 먼저 업데이트해 두고 마지막에 외부 호출을 해야, 재진입이 발생해도 이미 잔액이 줄어있어서 조건 검사를 통과하지 못하므로 추가 출금을 막을 수 있습니다.

---

## 문제 5: [이론] The DAO 사건 교훈 (단답형)

2016년 The DAO 해킹($60M 피해)에서 우리가 배워야 할 **가장 중요한 교훈**은 무엇인가요?

이 사건 이후 이더리움 생태계에 어떤 변화가 있었나요?

**답변:**
가장 중요한 기술적 교훈은 스마트 컨트랙트에서 외부 호출과 상태 변경 순서를 잘못 두면 재진입 문제와 같은 큰 피해가 날 수 있어서, CEI 같은 보안 패턴과 사전 감사가 필수라는 점입니다.  
생태계 관점에서는 DAO 사건 이후 하드포크가 일어나서 이더리움과 이더리움 클래식으로 체인이 분리되었습니다.  
이 일을 계기로 이더리움 생태계 전반에 보안 감사, 표준 라이브러리 사용, 재진입 방어 패턴 적용 문화가 훨씬 강해졌습니다.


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
withdraw()에 재진입 취약점이 있습니다.  
call로 외부 호출을 먼저 하고, 잔액 차감을 나중에 해서 순서가 잘못되었습니다.


**2) 왜 이것이 문제인가:**
공격자는 `receive()`가 있는 공격용 컨트랙트를 만들어서 악용합니다.  
1. 먼저 공격 컨트랙트가 `deposit()`으로 소량 ETH를 넣습니다.  
2. 그다음 `withdraw(1 ether)`를 호출하면 Vault가 먼저 `call`로 ETH를 보냅니다.  
3. ETH를 받는 순간 공격 컨트랙트의 `receive()`가 실행되고, 그 안에서 `withdraw(1 ether)`를 다시 호출합니다.  
4. 이때 원래 `withdraw()`의 잔액 차감이 아직 안 끝난 상태라서 `require(balances[msg.sender] >= amount)`를 또 통과합니다.  
5. 이 과정을 반복하면 원래 예치한 금액보다 더 많이 출금할 수 있습니다.

즉, 상태를 바꾸기 전에 외부에 제어권을 넘긴 것이 문제입니다.


**3) 올바른 수정 방법 (CEI 패턴):**
```solidity
// GOOD CODE - CEI 패턴으로 수정
function withdraw(uint256 amount) public {
    // 1) Checks
    require(balances[msg.sender] >= amount, "Insufficient balance");

    // 2) Effects (상태 먼저 변경)
    balances[msg.sender] -= amount;

    // 3) Interactions (외부 호출은 마지막)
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
    // 1. Checks - 조건 확인
    require(balances[msg.sender] >= amount, "Insufficient balance");

    // 2. Effects - 상태 변경 (외부 호출 전에!)
    balances[msg.sender] -= amount;

    // 3. Interactions - 외부 호출 (마지막에!)
    (bool success, ) = msg.sender.call{value: amount}("");
    require(success, "Transfer failed");
}
```

**왜 이 순서가 중요한가요:**
CEI의 핵심은 외부와 상호작용하기 전에 내 상태를 먼저 안전한 값으로 바꿔 놓는 것입니다.  
그래야 외부 호출 중 재진입이 일어나도 이미 잔액이 감소된 상태라 같은 금액을 반복 인출하기 어려워지기 때문입니다.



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
권한 검증에 `tx.origin`을 사용한 것이 취약점입니다.  
`tx.origin`은 “트랜잭션을 처음 시작한 EOA”를 가리키므로, 중간에 공격자 컨트랙트를 거쳐 호출돼도 owner로 보일 수 있습니다.


**2) 공격 시나리오:**
1. 공격자는 피싱 컨트랙트를 만들고, 내부에서 `PhishingVulnerable.transferOwnership(attacker)`를 호출하도록 구성합니다.  
2. owner 사용자가 속아서 피싱 컨트랙트의 함수를 실행하면, `tx.origin`은 여전히 owner 주소입니다.  
3. 따라서 `require(tx.origin == owner)`가 통과되고, 실제 호출자(`msg.sender`)가 공격자 컨트랙트여도 소유권이 공격자에게 넘어갑니다.

핵심은 `tx.origin`이 “직접 호출자”를 검증하지 못한다는 점입니다.


**3) 올바른 수정 방법:**
```solidity
contract PhishingSafe {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    modifier onlyOwner() {
        require(msg.sender == owner, "Not owner");
        _;
    }

    function transferOwnership(address newOwner) public onlyOwner {
        require(newOwner != address(0), "Zero address");
        owner = newOwner;
    }
}
```

---

## 문제 9: [코드] ReentrancyGuard 적용 (빈칸 채우기)

다음 코드의 빈칸을 채워 ReentrancyGuard를 적용하세요:

```solidity
// TODO: OpenZeppelin import
______________________________________

// TODO: 상속 추가
contract SecureVault _________________ {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    // TODO: modifier 추가
    function withdraw(uint256 amount) public _________________ {
        require(balances[msg.sender] >= amount, "Insufficient");
        balances[msg.sender] -= amount;
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Failed");
    }
}
```

**답변:**
```solidity
import "@openzeppelin/contracts/utils/ReentrancyGuard.sol";

contract SecureVault is ReentrancyGuard {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) public nonReentrant {
        require(balances[msg.sender] >= amount, "Insufficient");
        balances[msg.sender] -= amount;
        (bool success, ) = msg.sender.call{value: amount}("");
        require(success, "Failed");
    }
}
```

**CEI 패턴 vs ReentrancyGuard - 언제 무엇을 사용하나요:**
CEI는 재진입을 막기 위한 기본 설계 원칙이고, ReentrancyGuard는 함수 실행 중 재진입 자체를 막는 잠금 장치입니다. CEI만으로도 많은 취약점을 줄일 수 있지만, 복잡한 출금,정산 로직에서는 실수를 대비해 nonReentrant를 함께 사용합니다.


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

취약한 코드으ㅢ withdraw()실행 순서를 보면,
1. 잔액 확인
2. eth 전송
3. 잔액 차감
으로 진행되는데, 2번에서 eth를 보내면서 공격자의 receive() 가 실행되고, 그 안에서 withdraw()를 다시 호출하는것이 문제입니다. 
이때 3번은 아직 실행되지 않았기 때문에 balance[attacker]은 여전히 1ETH입니다. 그래서 require(1ETH>=ETH)가 또 통과되어서, 돈을 이미 보냈는데 장부를 아직 안 고친 상태가 되어서 같은 돈을 또 꺼낼 수 있는 문제가 발생합니다.

**질문 2:** CEI 패턴을 적용하면 6번에서 어떻게 되나요?

**답변:**

CEI 패턴은 실행 순서를 아래처럼 바꿉니다
1. 잔액확인
2. 잔액 먼저 차감
3. ETH 전송
이렇게 ETH를 전송하기 전에 먼저 잔액을 2번 단계에서 깎아놨으므로 공격자의 receive()가 실행되어 withdraw()를 다시 호출하더라도 require(0>=1 ether)가 되어 실패합니다.
그래서 돈을 건네기 전에 장부를 먼저 고쳐놓았기 때문에 공격자가 다시 와도 거절됩니다.

**질문 3:** 공격자가 총 몇 ETH를 탈취할 수 있나요? (예치금 1 ETH, Vault 총 잔액 10 ETH 가정)

**답변:**
<!--
공격 시나리오를 수치로 분석해 보세요.
-->
공격자는 vault에 있는 10ETH 전부를 빼낼 수 있습니다. 
공격자 예치금: 1 ETH 
Vault 총 잔액: 10 ETH
인데
1회차 withdraw() 에서 1 ETH 를 출금하면 Vault가 9ETH가 되고,
2회차 withdraw() 에서 1 ETH를 출금하면 Vault가 8ETH가 되고,
3회차 withdraw() 에서 1 ETH를 출금하면 Vault가 7TH가 되고,
...

이렇게 계속 반복해서 매번 잔액 차감이 안된 상태에서 require을 통과하기 때문에 vault가 텅빌때까지 반복할 수 있습니다
---

## 자기 평가

모든 문제를 풀었다면, 아래 체크리스트로 자기 평가를 해보세요:

- [x] EVM의 결정론적 실행 필요성을 이해했다
- [x] Storage/Memory/Stack의 차이와 비용을 알고 있다
- [x] 재진입 공격의 원리를 설명할 수 있다
- [x] CEI 패턴으로 재진입 공격을 방어할 수 있다
- [x] tx.origin vs msg.sender의 보안 차이를 알고 있다
- [x] ReentrancyGuard를 적용할 수 있다

---

## 참고 자료

- 이론: `eth-materials/week-03/theory/slides.md`
- 취약한 코드: `eth-homework/week-03/dev/src/Vault.sol`
- 안전한 코드: `eth-homework/week-03/dev/src/VaultSecure.sol`
- 테스트: `eth-homework/week-03/dev/test/Vault.t.sol`
- 용어: `eth-materials/resources/glossary.md`
