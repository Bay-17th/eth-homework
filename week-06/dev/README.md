# RafflePool

펀딩형 ETH 래플 dApp. 참가자들이 ETH로 티켓을 구매하고, 마감 후 랜덤 당첨자가 전체 상금 풀을 가져갑니다.

## 컨셉

> "펀딩처럼 돈을 모으고, 래플처럼 한 명이 다 가져간다"

- 오너가 티켓 가격 / 최대 수량 / 기간을 설정해 래플을 생성
- 참가자는 ETH를 내고 원하는 수만큼 티켓 구매 (많을수록 당첨 확률 상승)
- 마감(시간 초과 or 매진) 후 오너가 `drawWinner()` 호출 → 블록 랜덤으로 당첨자 선정
- 당첨자는 전체 풀을 `claimPrize()`로 수령
- 오너가 취소하면 참가자 전원 `refund()`로 환불

## 기술 스택

| 영역 | 기술 |
|------|------|
| 스마트 컨트랙트 | Solidity 0.8.26, Foundry |
| 랜덤 | `block.prevrandao` (EIP-4399) |
| 프론트엔드 | Next.js 16 App Router, TypeScript, Tailwind CSS |
| Web3 연동 | wagmi v2, viem, RainbowKit |
| 배포 | Sepolia 테스트넷, Vercel |

## 설치 및 실행

### 컨트랙트

```bash
cd week-06/dev
forge test        # 테스트 실행 (19개)
forge build       # 컴파일
```

Sepolia 배포:

```bash
cp .env.example .env
# .env에 PRIVATE_KEY, SEPOLIA_RPC_URL, ETHERSCAN_API_KEY 입력
forge script script/Deploy.s.sol --rpc-url sepolia --broadcast --verify
```

### 프론트엔드

```bash
cd week-06/dev/frontend
cp .env.local.example .env.local
# .env.local에 NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID, NEXT_PUBLIC_RAFFLE_ADDRESS 입력
npm install
npm run dev
```

## 배포 정보

| 항목 | 값 |
|------|-----|
| 네트워크 | Sepolia |
| 컨트랙트 주소 | `0x8d14e8a260f3443c4bcb11a06828f0f03d5b8d0f` |
| Etherscan | https://sepolia.etherscan.io/address/0x8d14e8a260f3443c4bcb11a06828f0f03d5b8d0f |

## 프로젝트 구조

```
week-06/dev/
├── src/Raffle.sol          # 래플 컨트랙트
├── test/Raffle.t.sol       # Foundry 테스트 (19개)
├── script/Deploy.s.sol     # 배포 스크립트
└── frontend/
    ├── app/
    │   ├── layout.tsx
    │   ├── page.tsx
    │   └── providers.tsx   # wagmi + RainbowKit 설정
    ├── components/
    │   ├── RaffleInfo.tsx  # 래플 상태 표시
    │   ├── BuyTicket.tsx   # 티켓 구매
    │   ├── ClaimRefund.tsx # 상금 수령 / 환불
    │   └── OwnerPanel.tsx  # 오너 전용 (추첨/취소)
    └── config/
        └── wagmi.ts        # 체인/ABI 설정
```

## 스마트 컨트랙트 함수

| 함수 | 설명 |
|------|------|
| `buyTicket(amount)` | 티켓 구매 (payable) |
| `drawWinner()` | 당첨자 추첨 (오너 전용) |
| `claimPrize()` | 상금 수령 (당첨자 전용) |
| `cancel()` | 래플 취소 (오너 전용) |
| `refund()` | 환불 수령 (취소 시) |
| `getRaffleInfo()` | 전체 상태 조회 |
