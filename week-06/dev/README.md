# Block Arena

## 프로젝트 소개

Block Arena는 지갑을 연결한 사용자가 Sepolia에 예약금을 걸고 싸우기 방을 만든 뒤, 다른 사용자가 같은 금액으로 참가할 수 있는 간단한 PvP dApp입니다.
기존의 AI duel 시뮬레이션 흐름은 걷어내고, 실제 제출 기준에 필요한 핵심 사용자 흐름만 남겼습니다.

## 핵심 기능

- RainbowKit 기반 지갑 연결 및 Sepolia 네트워크 전환
- 예약금과 함께 방 생성
- 오픈된 방 목록 조회
- 다른 지갑이 같은 금액으로 방 참가
- 각 플레이어가 에이전트 선택 + 프롬프트 제출
- GPT(OpenAI) 실제 AI 호출로 양쪽 대결 출력 생성 + judge 판정
- 온체인 컨트랙트 write (`createRoom`, `joinRoom`)
- 온체인 컨트랙트 read (`totalRooms`, `openRoomsCount`, `totalJoinedRooms`)
- 방 상태(`Reserved`, `Fight Ready`)와 온체인 트랜잭션 표시

## 기술 스택

- Next.js 16 App Router
- React 19
- wagmi + RainbowKit + viem
- Solidity 0.8.26
- Hardhat (Sepolia 배포 보조)
- Foundry (컨트랙트 테스트)

## 설치 및 실행 방법

```bash
npm install
cp .env.example .env.local
npm run dev
```

브라우저에서 `http://localhost:3000`을 열면 됩니다.

## 환경변수

- `NEXT_PUBLIC_SEPOLIA_RPC_URL`: 프론트엔드용 Sepolia RPC URL
- `NEXT_PUBLIC_WALLETCONNECT_PROJECT_ID`: RainbowKit / WalletConnect Project ID
- `NEXT_PUBLIC_ARENA_ESCROW_ADDRESS`: 배포된 BlockArenaEscrow 컨트랙트 주소
- `OPENAI_API_KEY`: 실제 AI 대결 생성을 위한 OpenAI API 키 (서버 전용)
- `OPENAI_MODEL`: 사용할 GPT 모델명 (기본값 `gpt-4o-mini`)
- `SEPOLIA_RPC_URL`: 배포용 Sepolia RPC URL
- `DEPLOYER_PRIVATE_KEY`: 배포 계정 private key

## 컨트랙트 주소 (Sepolia)

- `BlockArenaEscrow`: `0xfe4407db396713292cfd2ae66bd4f8ba6dbab1b6`
- Sepolia Etherscan: `https://sepolia.etherscan.io/address/0xfe4407db396713292cfd2ae66bd4f8ba6dbab1b6`

## 컨트랙트 빌드 / 테스트 / 배포

```bash
npm run contract:build
npm run contract:test
npm run contract:compile
npm run contract:deploy:sepolia
```

배포 후에는 `.env.local`에 아래 값을 채우고 앱을 다시 실행하세요.

```bash
NEXT_PUBLIC_ARENA_ESCROW_ADDRESS=0x...
```

## 스크린샷 또는 데모 링크

- PR 본문 또는 코멘트에 데모 영상/스크린샷 첨부
- README 제출본에는 실제 데모 링크 또는 스크린샷 링크를 추가하세요.

## 현재 사용자 흐름

1. 지갑 연결
2. 방 제목과 예약금 입력 후 방 생성
3. 생성된 방이 오픈 목록에 노출
4. 다른 사용자가 같은 예약금으로 참가
5. 두 유저가 모두 입장하면 `Fight Ready` 상태 표시
6. 각자 에이전트와 프롬프트를 제출
7. `대결 시작`을 누르면 GPT(OpenAI)가 실제 출력과 판정을 생성

## 검증

```bash
npm run lint
npm run typecheck
npm run build
npm run contract:test
```
