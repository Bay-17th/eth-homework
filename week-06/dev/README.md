# Week 6 최종 프로젝트: EIP-712 Relay Faucet

## 프로젝트 소개

EIP-712 Typed Data Signature를 활용한 gasless relay faucet입니다.

사용자는 지갑으로 EIP-712 서명만 하면, 실제 트랜잭션은 relay 계층(worker)이 대신 전송합니다. 브라우저는 gas를 지불하지 않으며, relay key는 worker 컨테이너에만 존재합니다.

**Live Demo:** http://52.79.205.207

**Source:** https://github.com/summersurf0452/eip712-relayer-faucet

---

## 기술 스택

| Layer | Stack |
|---|---|
| Smart Contract | Solidity 0.8.26, OpenZeppelin v5, Foundry |
| API | Fastify, TypeScript, Prisma, PostgreSQL |
| Worker | Node.js, TypeScript, viem |
| Frontend | Next.js 15, React 19, wagmi, RainbowKit, viem |
| Infra | Docker Compose, nginx, AWS EC2 |

---

## 배포된 컨트랙트 주소 (Sepolia)

| Contract | Address |
|---|---|
| TestToken (ERC20) | `0x0A8582CaB8562955c986297708C47B9f9f434aC6` |
| Faucet | `0x9C48d73282f5AD00fBc3827D479F18E7BE8F9f2d` |

---

## 아키텍처

```
Browser → API → PostgreSQL → Worker → Faucet Contract → TestToken
   ↑        ↑                   ↑
서명만    검증·큐잉          broadcast
```

- **Frontend**: EIP-712 서명 요청, claim 상태 polling
- **API**: challenge 발급, 서명 검증, claim 큐잉
- **Worker**: DB polling → simulateContract → sendTransaction → receipt 확인
- **Contract**: onchain cooldown, epoch budget, requestId 중복 방지

---

## Smart Contract

### TestToken.sol
- ERC20 토큰 (18 decimals)
- `MINTER_ROLE`을 가진 주소만 mint 가능
- Faucet 배포 시 Faucet 컨트랙트에 minter 권한 부여

### Faucet.sol
- `drip(address recipient, bytes32 requestId)`: relay 주소만 호출 가능
- onchain cooldown (지갑당 24시간), epoch budget (1 epoch당 최대 지급량)
- `requestId` 기반 중복 방지
- `PAUSER_ROLE` / `ADMIN_ROLE` 분리
- CEI 패턴 적용

---

## Foundry 테스트 (13개)

```bash
forge test --match-path "week-06/dev/test/*" -v
```

| 테스트 | 설명 |
|---|---|
| test_drip_success | 정상 drip 성공 |
| test_drip_reverts_when_not_relayer | relayer 아닌 주소 차단 |
| test_drip_reverts_on_cooldown | cooldown 중 재요청 차단 |
| test_drip_reverts_on_duplicate_requestId | 동일 requestId 중복 차단 |
| test_drip_reverts_on_epoch_budget_exceeded | epoch 예산 초과 차단 |
| test_drip_reverts_on_insufficient_balance | 잔액 부족 차단 |
| test_drip_reverts_when_paused | pause 상태에서 차단 |
| test_drip_succeeds_after_cooldown | cooldown 후 재요청 성공 |
| test_drip_succeeds_after_epoch_rollover | epoch rollover 후 재요청 성공 |
| test_pause_reverts_when_not_pauser | pauser 아닌 주소 pause 차단 |
| test_emergencyWithdraw_success | 긴급 출금 성공 |
| test_emergencyWithdraw_reverts_when_not_admin | admin 아닌 주소 출금 차단 |
| test_emergencyWithdraw_reverts_when_not_paused | pause 아닌 상태에서 출금 차단 |

---

## Frontend

`frontend/` 디렉토리에 Next.js 15 + wagmi + RainbowKit 기반 프론트엔드 소스가 있습니다.

주요 파일:
- `frontend/src/app/faucet-panel.tsx` — 핵심 UI, EIP-712 서명 흐름
- `frontend/src/lib/wagmi.ts` — wagmi config
- `frontend/src/lib/api.ts` — API client
- `frontend/src/app/providers.tsx` — WagmiProvider, RainbowKitProvider

wagmi hooks 사용:
- `useAccount` — 지갑 연결 상태
- `useSignTypedData` — EIP-712 서명 (useWriteContract 대신 서명만 수행, relay가 tx 전송)
- `ConnectButton.Custom` (RainbowKit) — 커스텀 지갑 연결 UI

> 이 프론트엔드는 monorepo(`@eip712-faucet/shared` 패키지 의존)로 구성되어 있습니다.
> 전체 실행은 https://github.com/summersurf0452/eip712-relayer-faucet 를 참고하세요.

---

## 로컬 실행

```bash
git clone https://github.com/summersurf0452/eip712-relayer-faucet
cd eip712-relayer-faucet
pnpm install
cp .env.example .env
pnpm db:generate && pnpm db:migrate
pnpm dev:api && pnpm dev:worker && pnpm dev:frontend
```

---

## 배운 점

- EIP-712 typed data signature 구조 (domain, types, message)
- gasless relay 패턴 — 서명과 트랜잭션 전송 주체 분리
- onchain/off-chain 이중 검증 (CEI, epoch budget, cooldown)
- worker의 lease-based 선점 처리 (SELECT FOR UPDATE SKIP LOCKED)
- Docker Compose 멀티 서비스 배포, nginx reverse proxy
