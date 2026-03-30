import { formatEther } from 'viem'
import { useAccount, useBalance } from 'wagmi'
import { sepolia } from 'wagmi/chains'
import { CustomConnectButton } from './components/CustomConnectButton'
import { TransferPanel } from './components/TransferPanel'
import {
  isWalletConnectProjectIdConfigured,
  walletConnectProjectId,
} from './config/wagmi'

function App() {
  const { address, chain, isConnected } = useAccount()
  const { data: balance } = useBalance({
    address,
    chainId: sepolia.id,
  })

  return (
    <div className="app-shell">
      <header className="hero-card">
        <div className="hero-copy">
          <p className="eyebrow">Week 5 · RainbowKit + wagmi</p>
          <h1>지갑 연결부터 ETH 전송까지 한 화면에서 확인하는 dApp</h1>
          <p className="hero-description">
            RainbowKit으로 지갑 연결 UI를 만들고, wagmi 훅으로 Sepolia 네트워크 전환과
            ETH 전송 상태를 추적하도록 구성했습니다.
          </p>
        </div>

        <div className="hero-actions">
          <CustomConnectButton />
          <div className="wallet-summary">
            <div>
              <span>연결된 체인</span>
              <strong>{chain?.name ?? '연결 전'}</strong>
            </div>
            <div>
              <span>잔액</span>
              <strong>
                {isConnected && balance
                  ? `${Number(formatEther(balance.value)).toFixed(4)} ${balance.symbol}`
                  : '--'}
              </strong>
            </div>
            <div>
              <span>전송 대상 체인</span>
              <strong>{sepolia.name}</strong>
            </div>
          </div>
        </div>
      </header>

      {!isWalletConnectProjectIdConfigured ? (
        <section className="notice warning-notice full-width-notice">
          <div>
            <strong>WalletConnect Project ID가 아직 예시 값입니다.</strong>
            <p>
              <code>VITE_WALLETCONNECT_PROJECT_ID</code> 환경변수에 실제 값을 넣으면 RainbowKit
              모달이 정상적으로 여러 지갑을 표시합니다.
            </p>
          </div>
          <code className="inline-code">{walletConnectProjectId}</code>
        </section>
      ) : null}

      <main className="content-grid">
        <TransferPanel />

        <section className="panel checklist-panel">
          <p className="eyebrow">Assignment checklist</p>
          <h2>과제 요구사항 반영 내용</h2>

          <ul className="checklist">
            <li>RainbowKit 스타일과 Provider 계층 추가</li>
            <li>ConnectButton.Custom 기반 커스텀 지갑 연결 UI 구현</li>
            <li>Sepolia 네트워크 전환 버튼 구현</li>
            <li>전송 후 최근 트랜잭션 히스토리 표시</li>
            <li>반응형 레이아웃 및 잔액 변화 반영</li>
            <li>받는 주소 · 금액 입력 후 ETH 전송</li>
            <li>서명 대기 / 확인 중 / 완료 상태 표시</li>
          </ul>

          <div className="tips-card">
            <h3>제출 전에 확인할 점</h3>
            <ol>
              <li>.env.example을 복사해 .env.local을 만들고 Project ID를 설정하세요.</li>
              <li>Sepolia 테스트 ETH가 있는 계정으로 연결하세요.</li>
              <li>실행 화면 캡처나 짧은 데모 영상을 함께 제출하세요.</li>
            </ol>
          </div>
        </section>
      </main>
    </div>
  )
}

export default App
