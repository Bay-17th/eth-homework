# MilestoneFunding - 마일스톤 크라우드펀딩 dApp

> 후원자 투표로 자금을 단계별 릴리즈하는 크라우드펀딩 플랫폼

## 프로젝트 소개

기존 크라우드펀딩의 가장 큰 문제는 "돈 받고 안 만듦"입니다. MilestoneFunding은 펀딩 금액을 한 번에 주지 않고, **마일스톤마다 후원자 투표를 통과해야 다음 자금이 풀리는** 구조로 이 문제를 해결합니다.

### 핵심 플로우
1. 크리에이터가 프로젝트 생성 (목표 금액 + 마일스톤 설정)
2. 후원자들이 ETH로 후원 (크리에이터는 자기 프로젝트에 후원 불가)
3. 크리에이터가 마일스톤 완료 신청
4. 후원자들이 찬성/반대 투표 (기여금 비례 가중치)
5. 과반 찬성 → 해당 비율 자금 릴리즈 / 과반 반대 → 남은 자금 환불

## 기술 스택

| 구분 | 기술 |
|------|------|
| Smart Contract | Solidity 0.8.26, Foundry |
| Frontend | Next.js 16, TypeScript, Tailwind CSS |
| Web3 | wagmi v2, viem, RainbowKit |
| Network | Sepolia Testnet |

## 배포 정보

| 항목 | 값 |
|------|-----|
| Network | Sepolia |
| Factory | `0x63c5ED29c8BF61277542acB5f79672505382062d` |
| Etherscan | https://sepolia.etherscan.io/address/0x63c5ED29c8BF61277542acB5f79672505382062d |

## 설치 및 실행

### 컨트랙트 테스트

```bash
forge test --match-path week-06/dev/test/MilestoneFunding.t.sol -vv
```

### 프론트엔드 실행

```bash
cd week-06/dev/frontend
npm install
npm run dev
```

`http://localhost:3000` 에서 확인

## 프로젝트 구조

```
week-06/dev/
├── src/
│   ├── MilestoneFunding.sol          # 개별 프로젝트 컨트랙트
│   └── MilestoneFundingFactory.sol   # 프로젝트 생성 팩토리
├── test/
│   └── MilestoneFunding.t.sol        # Foundry 테스트 (9개)
├── script/
│   └── Deploy.s.sol                  # 배포 스크립트
├── frontend/
│   ├── app/
│   │   ├── page.tsx                  # 메인 (프로젝트 목록)
│   │   ├── create/page.tsx           # 프로젝트 생성
│   │   └── project/page.tsx          # 프로젝트 상세
│   ├── components/
│   │   ├── ProjectCard.tsx           # 프로젝트 카드
│   │   ├── FundProject.tsx           # 후원 폼
│   │   ├── ActionPanel.tsx           # 투표/확정/환불
│   │   ├── Countdown.tsx             # 마감 카운트다운
│   │   └── MyContribution.tsx        # 내 기여 정보
│   └── config/
│       ├── wagmi.ts                  # wagmi + Sepolia 설정
│       └── contract.ts              # ABI + 컨트랙트 주소
└── README.md
```

## 컨트랙트 주요 함수

| 함수 | 설명 | 호출자 |
|------|------|--------|
| `fund()` | ETH 후원 | 후원자 (크리에이터 제외) |
| `submitMilestone()` | 마일스톤 완료 제출 | 크리에이터 |
| `vote(bool)` | 찬성/반대 투표 | 후원자 |
| `finalizeMilestone()` | 투표 결과 확정 | 누구나 |
| `claimRefund()` | 환불 청구 | 후원자 |

## 보안

- **CEI 패턴**: 모든 ETH 전송 함수에 Checks-Effects-Interactions 적용
- **재진입 방지**: 상태 변경 후 외부 호출 (hasRefunded 플래그)
- **가중 투표**: 기여금 비례 투표로 시빌 공격 방지
- **자기 후원 방지**: 크리에이터가 자기 프로젝트에 후원 불가
- **비례 환불**: 이미 릴리즈된 자금을 제외한 잔여 금액 비례 분배

## 테스트 결과

```
9 tests passed (0 failed)

- test_Fund_UpdatesContribution
- test_Fund_TransitionsToActiveWhenGoalMet
- test_Fund_EmitsEvent
- test_SubmitMilestone_SetsVotingState
- test_Vote_AndFinalize_ApproveMilestone
- test_Vote_AndFinalize_RejectMilestone
- test_ClaimRefund_AfterMilestoneRejection
- test_ClaimRefund_AfterDeadlineExpiry
- test_RevertWhen_ReentrancyOnClaimRefund
```
