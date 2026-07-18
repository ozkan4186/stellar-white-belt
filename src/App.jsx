// Ana ekran: tüm parçaları birleştirir.
// Bağlı değilken → "Cüzdanı Bağla" ekranı. Bağlıyken → cüzdan paneli + gönderme formu.
import { useCallback, useEffect, useState } from 'react'
import { useFreighter } from './hooks/useFreighter'
import { getXlmBalance, fundWithFriendbot } from './lib/stellar'
import WalletPanel from './components/WalletPanel'
import SendForm from './components/SendForm'
import './App.css'

export default function App() {
  const {
    address,
    network,
    connected,
    isTestnet,
    installed,
    connecting,
    error,
    connect,
    disconnect,
    sign,
  } = useFreighter()

  const [balance, setBalance] = useState('0')
  const [funded, setFunded] = useState(false)
  const [loadingBalance, setLoadingBalance] = useState(false)

  // Bağlı adresin bakiyesini Horizon'dan çeker.
  const refreshBalance = useCallback(async () => {
    if (!address) return
    setLoadingBalance(true)
    try {
      const { balance: bal, funded: isFunded } = await getXlmBalance(address)
      setBalance(bal)
      setFunded(isFunded)
    } catch {
      setBalance('0')
      setFunded(false)
    } finally {
      setLoadingBalance(false)
    }
  }, [address])

  // Adres değişince (bağlanınca) bakiyeyi otomatik yükle.
  useEffect(() => {
    if (connected) refreshBalance()
    else {
      setBalance('0')
      setFunded(false)
    }
  }, [connected, refreshBalance])

  const handleFund = useCallback(async () => {
    await fundWithFriendbot(address)
    await refreshBalance()
  }, [address, refreshBalance])

  return (
    <div className="page">
      <header className="hero">
        <div className="hero-badge">⚪️ White Belt · Level 1</div>
        <h1>Stellar Simple Payment dApp</h1>
        <p className="subtitle">
          Freighter cüzdanını bağla, bakiyeni gör ve Stellar <strong>Testnet</strong>’te XLM gönder.
        </p>
      </header>

      <main className="content">
        {!connected ? (
          <section className="card card-connect">
            <div className="connect-emoji">🔌</div>
            <h2>Başlamak için cüzdanını bağla</h2>
            <p className="muted">
              Bu uygulama Stellar Testnet üzerinde çalışır — gerçek para kullanılmaz.
            </p>

            {!installed && (
              <p className="alert alert-warn">
                Freighter uzantısı bulunamadı.{' '}
                <a className="link" href="https://www.freighter.app/" target="_blank" rel="noreferrer">
                  freighter.app
                </a>{' '}
                adresinden kurup sayfayı yenile.
              </p>
            )}

            <button className="btn btn-primary btn-lg" onClick={connect} disabled={connecting}>
              {connecting ? 'Bağlanıyor…' : 'Cüzdanı Bağla'}
            </button>

            {error && <p className="alert alert-err">{error}</p>}
          </section>
        ) : (
          <div className="grid">
            <WalletPanel
              address={address}
              network={network}
              isTestnet={isTestnet}
              balance={balance}
              funded={funded}
              loadingBalance={loadingBalance}
              onRefresh={refreshBalance}
              onFund={handleFund}
              onDisconnect={disconnect}
            />
            <SendForm
              address={address}
              balance={balance}
              sign={sign}
              onSent={refreshBalance}
            />
          </div>
        )}
      </main>

      <footer className="footer">
        <span>Stellar Journey to Mastery · White Belt</span>
        <a
          className="link"
          href="https://stellar.expert/explorer/testnet"
          target="_blank"
          rel="noreferrer"
        >
          Testnet Explorer ↗
        </a>
      </footer>
    </div>
  )
}
