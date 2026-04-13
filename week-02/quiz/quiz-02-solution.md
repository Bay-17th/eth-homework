# Week 2 퀴즈: Transaction/서명 + Foundry

**제출 방법:**
1. 이 파일을 복사하여 `quiz-02-solution.md`로 저장
2. 각 문제에 답변 작성 (왜 그런지 설명 포함)
3. Pull Request 생성 (`quiz_submission` 템플릿 사용)

**평가 기준:**
- 정답 여부보다 **개념 이해도**를 중점 평가합니다
- "왜"에 대한 설명이 충분한지 확인합니다
- 코드 문제는 문법보다 논리적 정확성을 평가합니다

---

## 문제 1: [이론] 트랜잭션 필드 (객관식)

다음 중 이더리움 트랜잭션에서 `gasPrice`와 `gasLimit`의 관계를 올바르게 설명한 것은?

**보기:**
A) gasPrice는 최대 사용량, gasLimit은 단위당 가격이다
B) gasPrice는 단위당 가격, gasLimit은 최대 사용량이다
C) 둘 다 같은 의미이며 호환되어 사용된다
D) gasLimit이 높을수록 트랜잭션이 빨리 처리된다

**답변:**
B) `gasPrice`는 가스 1단위당 지불할 가격(Wei 단위)이고, `gasLimit`은 이 트랜잭션에서 사용할 수 있는 가스의 최대 한도입니다. 총 가스 비용은 `gasPrice × gasUsed`로 계산됩니다. 여기서 `gasUsed`는 실제로 소비된 가스양이며, `gasLimit` 이하입니다. 예를 들어 gasPrice가 20 Gwei이고 실제 가스 사용량이 21,000이라면, 총 비용은 20 × 21,000 = 420,000 Gwei = 0.00042 ETH입니다. gasLimit은 "최대 이만큼까지 쓸 수 있다"는 상한선이고, 남은 가스는 환불됩니다.


---

## 문제 2: [이론] nonce의 역할 (객관식)

다음 상황에서 어떤 일이 발생하나요?

```
Alice가 다음 두 트랜잭션을 동시에 네트워크에 브로드캐스트합니다:
- TX-A: nonce=5, Bob에게 1 ETH (gasPrice: 50 Gwei)
- TX-B: nonce=6, Charlie에게 2 ETH (gasPrice: 100 Gwei)

Alice의 현재 nonce: 5
```

**보기:**
A) TX-B가 gasPrice가 높아서 먼저 처리되고, TX-A는 나중에 처리된다
B) TX-A가 먼저 처리되어야 TX-B가 처리될 수 있다. gasPrice와 무관하게 순서대로 처리된다
C) 두 트랜잭션이 동시에 처리된다
D) 둘 다 실패하고 Alice의 계정이 잠긴다

**답변:**
B) nonce는 트랜잭션의 순서를 강제합니다. Alice의 현재 nonce가 5이므로 nonce=5인 TX-A가 반드시 먼저 처리되어야 합니다. TX-B의 nonce는 6이므로, nonce=5가 처리된 후에야 유효해집니다. TX-B의 gasPrice가 아무리 높아도 nonce 순서를 건너뛸 수 없습니다. 이는 트랜잭션의 순서 보장과 이중 지불 방지를 위한 핵심 메커니즘입니다. 만약 nonce 순서가 무시된다면, 같은 nonce의 트랜잭션이 여러 번 처리되거나 의도하지 않은 순서로 실행될 수 있습니다.


---

## 문제 3: [이론] 디지털 서명 (객관식)

디지털 서명(ECDSA)이 보장하는 세 가지 속성 중, "누군가 내 트랜잭션을 위조할 수 없다"를 보장하는 것은?

**보기:**
A) 인증 (Authentication)
B) 무결성 (Integrity)
C) 부인 방지 (Non-repudiation)
D) 암호화 (Encryption)

**답변:**
A) "누군가 내 트랜잭션을 위조할 수 없다"는 **인증(Authentication)**에 해당합니다. 인증은 트랜잭션을 보낸 사람이 정말로 해당 Private Key의 소유자인지 증명합니다. Private Key 없이는 유효한 서명을 만들 수 없으므로, 제3자가 내 명의의 트랜잭션을 위조할 수 없습니다.

나머지 속성:
- **무결성(Integrity)**: 트랜잭션 내용이 서명 이후 변조되지 않았음을 보장합니다. 서명된 트랜잭션의 금액이나 수신자를 누군가가 바꾸면, 서명 검증에서 실패합니다.
- **부인 방지(Non-repudiation)**: 트랜잭션을 보낸 사람이 나중에 "나는 보내지 않았다"고 부인할 수 없게 합니다. 서명은 해당 Private Key로만 생성 가능하므로, 서명이 존재한다는 것 자체가 본인이 보냈다는 증거입니다.


---

## 문제 4: [이론] 키 유도 (객관식)

다음 중 키 유도 과정에서 올바른 방향을 설명한 것은?

**보기:**
A) Public Key -> Private Key -> Address 순으로 유도된다
B) Address -> Public Key -> Private Key 순으로 역추적 가능하다
C) Private Key -> Public Key -> Address 순으로 유도되며, 역방향은 불가능하다
D) 세 값은 독립적으로 생성되며 서로 연관이 없다

**답변:**
C) 키 유도는 단방향(one-way)으로만 가능합니다: Private Key → (타원곡선 곱셈) → Public Key → (Keccak-256 해시) → Address. 역방향이 불가능한 이유는 수학적 난이도 때문입니다. Private Key에서 Public Key를 구하는 것은 타원곡선 위의 스칼라 곱셈으로 쉽지만, Public Key에서 Private Key를 구하는 것은 이산 로그 문제(ECDLP)로 현재 컴퓨터 기술로는 실질적으로 풀 수 없습니다. 마찬가지로 Address에서 Public Key를 역추적하는 것도 해시 함수의 일방향성 때문에 불가능합니다.


---

## 문제 5: [이론] nonce의 필요성 (단답형)

이더리움에서 **왜** nonce가 필요한가요?

만약 nonce가 없다면 어떤 공격이 가능해질까요? 구체적인 예시와 함께 설명하세요.

**답변:**
nonce가 없다면 **리플레이 공격(Replay Attack)**이 가능해집니다. 예를 들어 Alice가 Bob에게 1 ETH를 보내는 서명된 트랜잭션을 네트워크에 보냈다고 합시다. nonce가 없다면, 이 서명된 트랜잭션은 언제든 다시 유효합니다. Bob(혹은 누구든)이 이 트랜잭션을 복사해서 네트워크에 다시 보내면, Alice의 잔액에서 또 1 ETH가 빠져나갑니다. 이를 계속 반복하면 Alice의 모든 ETH를 탈취할 수 있습니다. nonce가 있으면 각 트랜잭션이 고유한 일련번호를 가지므로, 한 번 처리된 트랜잭션(nonce)은 다시 실행될 수 없어 리플레이 공격이 원천 차단됩니다.


---

## 문제 6: [이론] Private Key 보안 (단답형)

2022년 Ronin Bridge 해킹에서 약 $625M이 탈취되었습니다.

**왜** Private Key 유출이 이렇게 치명적인가요? 은행 계좌 비밀번호 유출과 비교해서 설명하세요.

**답변:**
은행 비밀번호가 유출되어도 은행이 이상 거래를 감지하고 거래를 취소하거나, 계좌를 동결하거나, 고객 지원을 통해 복구할 수 있습니다. 중앙화된 기관이 중재자 역할을 하기 때문입니다. 반면 블록체인에서 Private Key가 유출되면, 공격자가 해당 계정의 모든 자산을 전송할 수 있고, 한 번 확정된 트랜잭션은 누구도 되돌릴 수 없습니다. 블록체인에는 "관리자"나 "고객센터"가 없으며, Private Key = 완전한 소유권이므로, 키를 가진 사람이 곧 계정의 주인입니다. Ronin Bridge 해킹에서도 검증자 노드의 Private Key 5개가 탈취되어 다중서명 요건을 충족시켰고, $625M이 돌이킬 수 없이 빠져나갔습니다.


---

## 문제 7: [이론] EIP-1559 이해 (단답형)

EIP-1559 이전과 이후의 가스 수수료 메커니즘의 가장 큰 차이점은 무엇인가요?

**힌트:** `baseFee`와 `priorityFee`의 역할을 설명하면서 답변하세요.

**답변:**
EIP-1559 이전에는 사용자가 gasPrice를 직접 입력하는 "경매 방식"이었습니다. 네트워크가 혼잡할 때 얼마를 제시해야 할지 예측하기 어려워 과다 지불하거나 트랜잭션이 오래 대기하는 문제가 있었습니다. EIP-1559 이후에는 수수료가 `baseFee + priorityFee(tip)`로 나뉩니다. `baseFee`는 프로토콜이 네트워크 혼잡도에 따라 자동으로 결정하는 기본 수수료로, **소각(burn)**됩니다. `priorityFee`는 사용자가 검증자에게 직접 지불하는 팁으로, 빠른 처리를 원할 때 높게 설정합니다. 이 구조 덕분에 수수료 예측이 쉬워지고, baseFee 소각으로 ETH에 디플레이션 압력이 생겨 경제 모델도 개선되었습니다.


---

## 문제 8: [코드] SimpleStorage 테스트 (빈칸 채우기)

다음 테스트 코드의 빈칸을 채워서 deposit 기능을 테스트하세요:

```solidity
// SPDX-License-Identifier: MIT
pragma solidity 0.8.26;

import "forge-std/Test.sol";
import "../src/SimpleStorage.sol";

contract SimpleStorageTest is Test {
    SimpleStorage public storage_;
    address public user = address(0x1);

    function setUp() public {
        storage_ = new SimpleStorage();
        // user에게 10 ETH 부여
        vm.deal(user, 10 ether);
    }

    function test_DepositUpdatesBalance() public {
        // Arrange: user 관점에서 실행
        _______________________;  // TODO: user로 전환하는 코드

        // Act: 1 ETH 입금
        _______________________;  // TODO: 1 ether를 입금하는 코드

        // Assert: 잔액 확인
        assertEq(storage_.getBalance(user), ______);  // TODO: 예상 잔액
    }
}
```

**답변:**
```solidity
function test_DepositUpdatesBalance() public {
    // Arrange: user 관점에서 실행
    vm.prank(user);

    // Act: 1 ETH 입금
    storage_.deposit{value: 1 ether}();

    // Assert: 잔액 확인
    assertEq(storage_.getBalance(user), 1 ether);
}
```

**왜 이렇게 작성했나요:**
- `vm.prank(user)`: Foundry의 cheatcode로, 바로 다음 외부 호출의 `msg.sender`를 `user` 주소로 변경합니다. 실제 테스트 컨트랙트가 아닌 user가 호출하는 것처럼 시뮬레이션합니다.
- `storage_.deposit{value: 1 ether}()`: Solidity에서 `payable` 함수를 호출할 때 ETH를 함께 보내려면 `{value: ...}` 구문을 사용합니다. `1 ether`는 `1e18 wei`와 동일합니다.
- `1 ether`: user가 1 ETH를 입금했으므로, `getBalance(user)`의 반환값은 1 ether여야 합니다.


---

## 문제 9: [코드] require 조건 (취약점 찾기)

다음 코드에서 잠재적 문제점을 찾으세요:

```solidity
// BAD CODE - 문제점 찾기
contract Wallet {
    mapping(address => uint256) public balances;

    function deposit() public payable {
        balances[msg.sender] += msg.value;
    }

    function withdraw(uint256 amount) public {
        // 잔액 차감
        balances[msg.sender] -= amount;

        // ETH 전송
        payable(msg.sender).transfer(amount);
    }
}
```

**1) 발견한 문제점:**
`withdraw()` 함수에 잔액이 충분한지 확인하는 `require` 검증이 빠져 있습니다. 잔액을 차감하기 전에 `balances[msg.sender] >= amount` 조건을 확인하지 않습니다.


**2) 왜 이것이 문제인가:**
잔액이 1 ether밖에 없는 사용자가 `withdraw(100 ether)`를 호출하면, `balances[msg.sender] -= amount`에서 `1 - 100 = -99`가 되어 Solidity 0.8에서는 언더플로우로 revert됩니다. 하지만 이는 의미 없는 에러 메시지만 나오며, 코드의 의도가 불명확합니다. 또한 Solidity 0.7 이하에서는 언더플로우 체크가 없어 `2^256 - 99`라는 엄청난 값이 되어 실제 ETH가 전송될 수 있어 치명적입니다. 근본적으로 "검증 없이 상태 변경"은 안전하지 않습니다.


**3) 올바른 수정 방법:**
```solidity
function withdraw(uint256 amount) public {
    // 잔액 확인 (Checks)
    require(balances[msg.sender] >= amount, "Insufficient balance");

    // 잔액 차감 (Effects)
    balances[msg.sender] -= amount;

    // ETH 전송 (Interactions)
    payable(msg.sender).transfer(amount);
}
```

---

## 문제 10: [코드] 테스트 실패 이유 (코드 분석)

다음 테스트가 실패하는 이유를 분석하세요:

```solidity
contract SimpleStorageTest is Test {
    SimpleStorage public storage_;

    function setUp() public {
        storage_ = new SimpleStorage();
    }

    function test_WithdrawFails() public {
        // 입금 없이 바로 출금 시도
        storage_.withdraw(1 ether);
    }
}
```

**질문 1:** 이 테스트가 실패하는 이유는 무엇인가요?

**답변:**
입금 없이 `withdraw(1 ether)`를 호출하면, 호출자의 `balances[msg.sender]`가 0입니다. withdraw 함수 내부의 `require(balances[msg.sender] >= amount, "Insufficient balance")` 조건에서 `0 >= 1 ether`는 false이므로 "Insufficient balance" 에러와 함께 revert됩니다. 테스트 함수는 이 revert를 예상하지 않았기 때문에(즉, revert를 정상 동작으로 처리하는 코드가 없으므로) 테스트가 실패합니다.


**질문 2:** 이 테스트를 "출금 실패를 테스트하는 정상 테스트"로 바꾸려면 어떻게 수정해야 하나요?

**답변:**
```solidity
function test_WithdrawFails() public {
    // 다음 호출이 "Insufficient balance" 메시지로 revert될 것을 예상
    vm.expectRevert("Insufficient balance");

    // 입금 없이 바로 출금 시도
    storage_.withdraw(1 ether);
}
```
`vm.expectRevert("Insufficient balance")`를 호출하면, Foundry는 바로 다음 외부 호출이 해당 메시지로 revert되는 것을 "기대"합니다. 실제로 revert가 발생하면 테스트가 성공으로 처리됩니다. 이것이 "실패를 테스트하는" 표준 패턴입니다.

---

## 자기 평가

모든 문제를 풀었다면, 아래 체크리스트로 자기 평가를 해보세요:

- [x] 트랜잭션 필드(nonce, gasPrice, gasLimit 등)의 역할을 이해했다
- [x] 디지털 서명의 세 가지 보장(인증, 무결성, 부인 방지)을 설명할 수 있다
- [x] Private Key 보안의 중요성을 이해했다
- [x] Foundry 테스트 기본 패턴(vm.prank, vm.deal, assertEq)을 사용할 수 있다
- [x] require 조건의 필요성을 이해했다

---

## 참고 자료

- 이론: `eth-materials/week-02/theory/slides.md`
- 코드: `eth-homework/week-02/dev/src/SimpleStorage.sol`
- 테스트: `eth-homework/week-02/dev/test/SimpleStorage.t.sol`
- 용어: `eth-materials/resources/glossary.md`
