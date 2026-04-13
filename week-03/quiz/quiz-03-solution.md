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
B) 이더리움은 탈중앙화 네트워크로, 전 세계 수천 개의 노드가 독립적으로 동일한 트랜잭션을 실행합니다. 합의(consensus)를 이루려면 모든 노드가 같은 입력에 대해 반드시 같은 결과를 도출해야 합니다. 그래서 EVM에서는 랜덤 함수나 외부 API 호출 같은 비결정론적 연산이 금지됩니다. 만약 노드마다 다른 결과가 나오면, 어떤 상태가 "정답"인지 합의할 수 없어 블록체인이 분열되거나 작동 불능 상태에 빠집니다. CPU 종류와는 무관합니다(A 오답) — EVM은 하드웨어 위에서 동작하는 가상 머신이므로 하드웨어에 독립적입니다.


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
B) `data`는 파라미터에 `memory` 키워드가 명시되어 있으므로 Memory에 저장됩니다. Memory는 함수 실행 동안만 존재하는 임시 공간으로, 함수가 종료되면 자동으로 삭제됩니다.

비용 비교:
- **Storage**: 가장 비쌈. 블록체인에 영구 저장. SSTORE(쓰기) ≈ 20,000 gas, SLOAD(읽기) ≈ 2,100 gas. 모든 노드가 이 데이터를 영구적으로 보관해야 하므로 비쌉니다.
- **Memory**: 중간. 함수 실행 동안만 존재. 읽기/쓰기 ≈ 3 gas. 크기가 커질수록 비용이 비선형적으로 증가합니다.
- **Stack**: 가장 저렴. EVM의 연산 스택으로 기본 값 타입(uint, address 등)이 저장됩니다. 최대 1024개 항목, 항목당 32바이트 제한이 있습니다.


---

## 문제 3: [이론] Gas 비용 (객관식)

다음 중 Gas 비용이 가장 높은 연산은?

**보기:**
A) ADD (덧셈)
B) MUL (곱셈)
C) SLOAD (Storage 읽기)
D) SSTORE (Storage 쓰기)

**답변:**
D) SSTORE(Storage 쓰기)가 가장 비쌉니다. 새로운 값을 Storage에 쓸 때 약 20,000 gas가 소모됩니다. 이유는 Storage에 저장된 데이터가 블록체인에 **영구적으로** 보존되기 때문입니다. 모든 풀 노드가 이 데이터를 디스크에 저장하고 영원히 유지해야 하므로, 네트워크 전체의 저장 비용을 반영한 높은 가스를 부과합니다.

비교: ADD ≈ 3 gas, MUL ≈ 5 gas, SLOAD ≈ 2,100 gas (cold), SSTORE ≈ 20,000 gas (0→non-zero). Storage 관련 연산이 산술 연산보다 수백~수천 배 비싼 것은 영구 저장의 대가입니다.


---

## 문제 4: [이론] CEI 패턴 (단답형)

**왜** CEI(Checks-Effects-Interactions) 패턴에서 Effects(상태 변경)가 Interactions(외부 호출)보다 먼저 와야 하나요?

재진입 공격 시나리오와 연결해서 구체적으로 설명하세요.

**답변:**
외부 호출(Interactions)을 할 때, 호출 대상 컨트랙트의 코드가 실행됩니다. 만약 그 코드에서 다시 원래 함수를 호출(재진입)하면, 상태가 아직 변경되지 않은 상태에서 같은 로직이 반복됩니다. 예를 들어 출금 함수에서 ETH를 먼저 보내고(Interactions) 잔액을 나중에 차감(Effects)하면, 공격자의 receive() 함수가 다시 출금을 호출할 때 잔액이 아직 원래 값이므로 검증을 통과합니다. Effects를 먼저 수행하면, 재진입 시 이미 잔액이 0이므로 `require(balance >= amount)` 체크에서 실패하여 공격이 차단됩니다.


---

## 문제 5: [이론] The DAO 사건 교훈 (단답형)

2016년 The DAO 해킹($60M 피해)에서 우리가 배워야 할 **가장 중요한 교훈**은 무엇인가요?

이 사건 이후 이더리움 생태계에 어떤 변화가 있었나요?

**답변:**
기술적 교훈: 스마트 컨트랙트는 배포 후 수정이 불가능하므로, 배포 전에 철저한 보안 감사(audit)가 필수입니다. 특히 외부 호출 시 재진입 공격 가능성을 항상 고려해야 하며, CEI 패턴이나 ReentrancyGuard 같은 방어 패턴이 표준으로 자리잡았습니다.

생태계 교훈: 이 사건은 이더리움 커뮤니티의 대분열을 일으켰습니다. 피해를 복구하기 위해 하드포크를 단행하여 현재의 이더리움(ETH)이 되었고, 포크를 반대한 측은 이더리움 클래식(ETC)으로 남았습니다. "코드가 법"이라는 블록체인의 불변성 원칙과 피해자 구제 사이의 긴장이 드러났으며, 이후 OpenZeppelin 같은 보안 라이브러리와 전문 감사 회사가 생태계의 핵심 인프라로 자리잡았습니다.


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
**재진입(Reentrancy) 취약점**입니다. `withdraw()` 함수에서 ETH 전송(`call`)이 잔액 차감(`balances -= amount`)보다 먼저 실행됩니다. Interactions가 Effects보다 앞에 있어 CEI 패턴을 위반합니다.


**2) 왜 이것이 문제인가:**
공격 단계:
1. 공격자가 Attacker 컨트랙트를 통해 1 ETH를 deposit
2. 공격자가 withdraw(1 ether) 호출
3. Vault가 call{value: 1 ether}로 공격자에게 ETH 전송
4. 공격자의 receive() 함수가 자동 호출됨
5. receive() 안에서 다시 withdraw(1 ether) 호출 (재진입!)
6. Vault는 balances를 아직 차감하지 않았으므로 require 검증을 통과
7. 또 1 ETH 전송 → receive() → withdraw() → 반복...
8. Vault가 빈털터리가 될 때까지 반복


**3) 올바른 수정 방법 (CEI 패턴):**
```solidity
function withdraw(uint256 amount) public {
    // Checks - 조건 확인
    require(balances[msg.sender] >= amount, "Insufficient balance");

    // Effects - 상태 변경 (외부 호출 전에!)
    balances[msg.sender] -= amount;

    // Interactions - 외부 호출 (마지막에!)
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
CEI 순서에서는 잔액 차감(Effects)이 ETH 전송(Interactions)보다 먼저 실행됩니다. 만약 공격자가 receive()에서 다시 withdraw()를 호출하면, 이미 잔액이 0으로 차감된 상태이므로 `require(balances[msg.sender] >= amount)` 검증에서 실패합니다. 즉, 재진입이 발생하더라도 상태가 이미 업데이트되어 있어 공격이 무력화됩니다.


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
`tx.origin`을 인증에 사용하는 **피싱(Phishing) 취약점**입니다. `tx.origin`은 트랜잭션을 최초로 시작한 EOA 주소이고, `msg.sender`는 현재 함수를 직접 호출한 주소입니다. 중간에 다른 컨트랙트를 거쳐도 `tx.origin`은 변하지 않습니다.


**2) 공격 시나리오:**
1. 공격자가 악성 컨트랙트 `MaliciousContract`를 배포합니다.
2. 공격자가 owner(피해자)에게 "이 컨트랙트와 상호작용해보세요"라고 유인합니다.
3. 피해자(owner)가 MaliciousContract의 함수를 호출합니다.
4. MaliciousContract 내부에서 `PhishingVulnerable.transferOwnership(attacker)` 를 호출합니다.
5. 이 시점에서 `tx.origin`은 피해자(owner)이므로 require 검증을 통과합니다!
6. 소유권이 공격자에게 넘어갑니다.


**3) 올바른 수정 방법:**
```solidity
function transferOwnership(address newOwner) public {
    require(msg.sender == owner, "Not owner");
    owner = newOwner;
}
```
`msg.sender`를 사용하면, 중간 컨트랙트가 호출하더라도 `msg.sender`는 해당 컨트랙트 주소이므로 owner가 아닌 한 검증을 통과하지 못합니다.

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

| 구분 | CEI 패턴 | ReentrancyGuard |
|------|----------|-----------------|
| 장점 | 가스 효율적, 외부 의존성 없음 | 실수 방지, 명시적, 검증된 코드 |
| 단점 | 개발자가 순서를 직접 관리, 실수 가능 | 약간의 가스 오버헤드 (~2,500 gas) |
| 적합한 경우 | 간단한 함수, 가스 최적화가 중요할 때 | 복잡한 로직, 안전성이 최우선일 때 |

프로덕션에서는 **둘 다 함께 사용**하는 것이 권장됩니다. CEI로 코드 순서를 지키면서, ReentrancyGuard로 이중 보호합니다.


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
6번에서 require 체크가 통과하는 이유는 **상태 변경(balances 차감)이 아직 실행되지 않았기 때문**입니다. 취약한 코드에서는 ETH 전송(call)이 잔액 차감(balances -= amount)보다 먼저 일어납니다. 3번에서 ETH를 보내고 10번에서야 잔액을 차감하므로, 5번의 재진입 시점에서는 balances[attacker]가 여전히 1 ETH입니다. 따라서 `require(1 ether >= 1 ether)`는 true로 통과합니다.


**질문 2:** CEI 패턴을 적용하면 6번에서 어떻게 되나요?

**답변:**
CEI 패턴에서는 Effects(잔액 차감)가 Interactions(ETH 전송) 전에 실행됩니다. 즉, 2번 이후 바로 `balances[attacker] -= 1 ether`가 실행되어 잔액이 0이 됩니다. 그 다음 3번에서 ETH를 전송하고, 5번에서 재진입이 시도되면, 6번의 require 체크에서 `require(0 >= 1 ether)`가 되어 **false → revert**됩니다. 재진입 공격이 완전히 차단됩니다.


**질문 3:** 공격자가 총 몇 ETH를 탈취할 수 있나요? (예치금 1 ETH, Vault 총 잔액 10 ETH 가정)

**답변:**
공격자는 최대 **10 ETH** 전체를 탈취할 수 있습니다. 공격자가 1 ETH를 예치하고 withdraw를 호출하면, 매 재진입마다 1 ETH씩 빠져나갑니다. Vault에 10 ETH가 있으므로 10번 반복하면 Vault가 완전히 비게 됩니다. 공격자의 실제 이득은 9 ETH입니다(10 ETH 탈취 - 1 ETH 초기 예치금). 이것이 The DAO 해킹에서 사용된 것과 동일한 패턴입니다.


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
