# Week 3 퀴즈 답안

## 문제 1: EVM 개념

**답변: B**

EVM이 결정론적이어야 하는 이유는 모든 노드가 같은 입력에 대해 같은 결과를 얻어야 합의가 가능하기 때문이다.

랜덤 함수나 외부 API 호출이 금지된 이유는 이것들이 각 노드마다 다른 결과를 낼 수 있어서다. 예를 들어 어떤 노드는 API에서 A를 받고 다른 노드는 B를 받으면 상태가 달라져서 합의가 깨진다. 그래서 블록체인 안에서는 모든 것이 예측 가능하고 재현 가능해야 한다.

---

## 문제 2: Storage vs Memory

**답변: B**

data는 Memory에 저장되며 함수 종료 시 삭제된다.

**Storage/Memory/Stack 비용:**
- Storage: 영구 저장, 가장 비쌈 (SSTORE는 20,000 gas, SLOAD는 2,100 gas)
- Memory: 임시 저장, Storage보다 싸지만 Stack보다는 비쌈
- Stack: 가장 싸고 빠름, 하지만 크기 제한 있음 (최대 1024 slots)

Storage가 비싼 이유는 블록체인에 영구적으로 기록되어 모든 노드가 저장해야 하기 때문이다.

---

## 문제 3: Gas 비용

**답변: D (SSTORE)**

Storage 쓰기가 가장 비싸다.

왜 Storage가 비싼가:
- Storage에 저장된 데이터는 블록체인에 영구적으로 기록된다
- 모든 풀 노드가 이 데이터를 저장해야 한다
- SSTORE는 처음 쓸 때 20,000 gas, 수정할 때 5,000 gas가 든다
- 반면 ADD는 3 gas, MUL은 5 gas, SLOAD는 2,100 gas라서 훨씬 싸다

---

## 문제 4: CEI 패턴

**답변:**

Effects(상태 변경)가 Interactions(외부 호출)보다 먼저 와야 하는 이유는 외부 호출에서 재진입이 일어날 수 있기 때문이다.

재진입 공격 시나리오:
1. 공격자가 withdraw() 호출
2. require는 통과 (잔액 충분)
3. call()로 ETH 전송 → 공격자의 receive() 실행됨
4. receive()에서 다시 withdraw() 호출
5. 이때 balances가 차감되지 않았으면 require 또 통과
6. 반복해서 돈을 계속 빼갈 수 있음

Effects를 먼저 하면 4단계에서 다시 withdraw()가 호출되더라도 이미 balances가 0이라 require에서 막힌다.

---

## 문제 5: The DAO 사건 교훈

**답변:**

**기술적 교훈:** 외부 호출 전에 반드시 상태를 업데이트하라 (CEI 패턴). 코드 한 줄 순서가 6천만 달러를 날릴 수 있다.

**생태계 교훈:** 이더리움은 원칙적으로 되돌릴 수 없지만, 피해 규모가 너무 커서 커뮤니티가 하드포크를 결정했다. 이로 인해 이더리움(ETH)과 이더리움 클래식(ETC)로 분리됐다.

이 사건 이후로 OpenZeppelin 같은 검증된 라이브러리 사용과 보안 감사(security audit)가 표준으로 자리잡았다.

---

## 문제 6: 재진입 공격 식별

**1) 발견한 취약점:**

재진입(Reentrancy) 취약점이다. withdraw 함수에서 ETH 전송(call)을 하고 나서야 balances를 차감하고 있다.

**2) 왜 이것이 문제인가:**

1. 공격자가 Attacker 컨트랙트로 1 ETH 입금
2. withdraw(1 ether) 호출
3. require 통과 (balances >= 1 ether)
4. call()로 ETH 전송 → Attacker의 receive() 실행
5. receive()에서 다시 withdraw(1 ether) 호출
6. 아직 balances가 차감 안 됐으므로 require 또 통과
7. 반복해서 Vault의 모든 돈을 빼갈 수 있음

**3) 올바른 수정 방법 (CEI 패턴):**

```solidity
function withdraw(uint256 amount) public {
    require(balances[msg.sender] >= amount, "Insufficient balance");
    
    balances[msg.sender] -= amount;  // Effects 먼저
    
    (bool success, ) = msg.sender.call{value: amount}("");  // Interactions 나중에
    require(success, "Transfer failed");
}
```

---

## 문제 7: CEI 패턴 구현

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

**왜 이 순서가 중요한가:**

외부 호출(call)이 실행되면 상대방 컨트랙트의 코드가 실행된다. 만약 Effects를 나중에 하면 그 사이에 상대방이 다시 withdraw를 호출했을 때 아직 balances가 차감되지 않았으므로 잔액 체크를 통과할 수 있다.

Effects를 먼저 하면 재진입이 시도되더라도 이미 잔액이 0이 되어 require에서 걸려서 막힌다.

---

## 문제 8: tx.origin 취약점

**1) 발견한 취약점:**

tx.origin을 사용한 권한 체크다. tx.origin은 최초 트랜잭션을 시작한 EOA를 가리키고, msg.sender는 직접 호출한 주소를 가리킨다.

**2) 공격 시나리오:**

1. 공격자가 피싱 컨트랙트를 만든다
2. 피해자(owner)에게 특정 함수를 호출하도록 유도한다
3. 피해자가 공격자 컨트랙트 함수를 호출하면 그 컨트랙트 낶에서 transferOwnership을 호출한다
4. 이때 tx.origin은 여전히 피해자이지만 msg.sender는 공격자 컨트랙트다
5. require(tx.origin == owner)가 통과해서 ownership이 공격자에게 넘어간다

**3) 올바른 수정 방법:**

```solidity
contract Secure {
    address public owner;

    constructor() {
        owner = msg.sender;
    }

    function transferOwnership(address newOwner) public {
        require(msg.sender == owner, "Not owner");  // tx.origin 대신 msg.sender 사용
        owner = newOwner;
    }
}
```

---

## 문제 9: ReentrancyGuard 적용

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

**CEI 패턴 vs ReentrancyGuard:**

- **CEI 패턴**: 가스 효율적, 외부 의존성 없음. 하지만 개발자가 순서를 직접 관리해야 해서 실수할 가능성이 있다.
- **ReentrancyGuard**: nonReentrant modifier로 자동으로 재진입을 막아준다. 명시적이고 안전하지만 약간의 가스 오버헤드가 있다.

**언제 무엇을 사용하나:**
- 학습용/간단한 컨트랙트: CEI 패턴
- 프로덕션/복잡한 컨트랙트: CEI + ReentrancyGuard 둘 다 사용하는 것이 가장 안전하다

---

## 문제 10: 재진입 공격 흐름 해석

**질문 1: 6번에서 require 체크가 통과하는 이유는 무엇인가요?**

balances[attacker] 차감이 아직 안 일어났기 때문이다. call()로 ETH를 볂은 직후라서 상태 변경이 뒤에 있어서 잔액이 여전히 1 ETH로 남아있다.

**질문 2: CEI 패턴을 적용하면 6번에서 어떻게 되나요?**

Effects를 먼저 하면 3번(call) 전에 balances[attacker]가 이미 0이 된다. 그래서 5번에서 다시 withdraw를 호출핼 때 require(balances[attacker] >= 1 ether)에서 0 >= 1 ether는 false라서 revert된다.

**질문 3: 공격자가 총 몇 ETH를 탈취할 수 있나요?**

공격자는 자신이 예치한 1 ETH만 돌려받을 수 있고, 다른 사람의 돈은 탈취할 수 없다.

Vault 총 잔액이 10 ETH(공격자 1 ETH + 다른 사람 9 ETH)일 때:
- 취약한 코드: 공격자가 10 ETH 모두 탈취 가능
- CEI 적용 코드: 공격자는 자신의 1 ETH만 출금 가능, 나머지 9 ETH는 안전

---

## 자기 평가

- EVM의 결정론적 실행 필요성을 이해했다
- Storage/Memory/Stack의 차이와 비용을 알고 있다
- 재진입 공격의 원리를 설명할 수 있다
- CEI 패턴으로 재진입 공격을 방어할 수 있다
- tx.origin vs msg.sender의 보안 차이를 알고 있다
- ReentrancyGuard를 적용할 수 있다
