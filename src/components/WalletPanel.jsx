// Cüzdan paneli: bağlantı durumu, adres, XLM bakiyesi, yenile ve Friendbot fonlama.
import { useState } from 'react'
import { shortenAddress } from '../lib/stellar'

export default function WalletPanel({
  address,
  network,
  isTestnet,
  balance,
  funded,
  loadingBalance,
  onRefresh,
  onFund,
  onDisconnect,
}) {
  const [copied, setCopied] = useState(false)
  const [funding, setFunding] = useState(false)

  const copyAddress = async () => {
    try {
      await navigator.clipboard.writeText(address)
      setCopied(true)
      setTimeout(() => setCopied(false), 1500)
    } catch {
      /* pano erişimi yoksa sessizce geç */
    }
  }

  const handleFund = async () => {
    setFunding(true)
    try {
      await onFund()
    } finally {
      setFunding(false)
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>Cüzdan</h2>
        <span className={`badge ${isTestnet ? 'badge-ok' : 'badge-warn'}`}>
          {network || 'Bilinmiyor'}
        </span>
      </div>

      {!isTestnet && (
        <p className="alert alert-warn">
          ⚠️ Freighter <strong>Testnet</strong> ağında değil. Uzantı ayarlarından ağı
          “Test Net” yapıp yeniden bağlan.
        </p>
      )}

      <div className="field">
        <label>Adres</label>
        <div className="row">
          <code className="mono" title={address}>
            {shortenAddress(address)}
          </code>
          <button className="btn btn-ghost btn-sm" onClick={copyAddress}>
            {copied ? 'Kopyalandı ✓' : 'Kopyala'}
          </button>
        </div>
      </div>

      <div className="field">
        <label>XLM Bakiyesi</label>
        <div className="balance">
          {loadingBalance ? (
            <span className="muted">Yükleniyor…</span>
          ) : funded ? (
            <>
              <span className="balance-num">{Number(balance).toLocaleString('tr-TR', { maximumFractionDigits: 7 })}</span>
              <span className="balance-unit">XLM</span>
            </>
          ) : (
            <span className="muted">Hesap henüz fonlanmamış</span>
          )}
        </div>
      </div>

      <div className="row row-wrap">
        <button className="btn btn-ghost" onClick={onRefresh} disabled={loadingBalance}>
          ↻ Bakiyeyi Yenile
        </button>
        {!funded && (
          <button className="btn btn-secondary" onClick={handleFund} disabled={funding}>
            {funding ? 'Fonlanıyor…' : '🚰 Friendbot ile Fonla'}
          </button>
        )}
        <button className="btn btn-ghost btn-danger" onClick={onDisconnect}>
          Bağlantıyı Kes
        </button>
      </div>
    </section>
  )
}
