import { useAccount, useConnect, useDisconnect } from "wagmi";
import { Counter } from "./components/Counter";

function App() {
  const { address, isConnected } = useAccount();
  const { connect, connectors } = useConnect();
  const { disconnect } = useDisconnect();
  const injectedConnector = connectors[0];

  return (
    <div style={{ minHeight: "100vh", padding: "20px" }}>
      <header style={{ marginBottom: "20px", padding: "10px", borderBottom: "1px solid #ccc" }}>
        <h1>Week 4: Counter dApp</h1>
        
        {isConnected ? (
          <div style={{ display: "flex", alignItems: "center", gap: "10px" }}>
            <span>{address?.slice(0, 6)}...{address?.slice(-4)}</span>
            <button type="button" onClick={() => disconnect()}>연결 해제</button>
          </div>
        ) : (
          <button type="button" onClick={() => injectedConnector && connect({ connector: injectedConnector })}>
            MetaMask 연결
          </button>
        )}
      </header>

      <main>
        <Counter />
      </main>
    </div>
  );
}

export default App;
