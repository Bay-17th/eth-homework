import { ConnectButton } from '@rainbow-me/rainbowkit'

function shortenAddress(address: string) {
  return `${address.slice(0, 6)}...${address.slice(-4)}`
}

export function CustomConnectButton() {
  return (
    <ConnectButton.Custom>
      {({
        account,
        chain,
        mounted,
        authenticationStatus,
        openAccountModal,
        openChainModal,
        openConnectModal,
      }) => {
        const ready = mounted && authenticationStatus !== 'loading'
        const connected = ready && account && chain

        if (!ready) {
          return (
            <button className="primary-button button-disabled" type="button" disabled>
              지갑 준비 중...
            </button>
          )
        }

        if (!connected) {
          return (
            <button className="primary-button" type="button" onClick={openConnectModal}>
              지갑 연결
            </button>
          )
        }

        if (chain.unsupported) {
          return (
            <button className="warning-button" type="button" onClick={openChainModal}>
              지원되지 않는 네트워크
            </button>
          )
        }

        return (
          <div className="wallet-actions">
            <button className="secondary-button" type="button" onClick={openChainModal}>
              {chain.hasIcon && chain.iconUrl ? (
                <img className="chain-icon" src={chain.iconUrl} alt={chain.name ?? 'Chain icon'} />
              ) : null}
              <span>{chain.name}</span>
            </button>

            <button className="primary-button" type="button" onClick={openAccountModal}>
              {account.displayBalance ? `${shortenAddress(account.address)} · ${account.displayBalance}` : shortenAddress(account.address)}
            </button>
          </div>
        )
      }}
    </ConnectButton.Custom>
  )
}
