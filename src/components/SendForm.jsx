// XLM gönderme formu: hedef adres + miktar al, imzalat, gönder, sonucu göster.
import { useState } from 'react'
import {
  buildPaymentXdr,
  submitSignedXdr,
  isValidPublicKey,
  describeHorizonError,
  EXPLORER_TX_URL,
} from '../lib/stellar'

// status: 'idle' | 'sending' | 'success' | 'error'
export default function SendForm({ address, balance, sign, onSent }) {
  const [destination, setDestination] = useState('')
  const [amount, setAmount] = useState('')
  const [status, setStatus] = useState('idle')
  const [txHash, setTxHash] = useState('')
  const [errorMsg, setErrorMsg] = useState('')

  const sending = status === 'sending'

  const validate = () => {
    if (!isValidPublicKey(destination)) {
      return 'Geçersiz hedef adres. Stellar adresi “G” ile başlar ve 56 karakterdir.'
    }
    if (destination === address) {
      return 'Kendine gönderemezsin; farklı bir hedef adres gir.'
    }
    const amt = Number(amount)
    if (!amount || Number.isNaN(amt) || amt <= 0) {
      return 'Geçerli, sıfırdan büyük bir miktar gir.'
    }
    if (amt > Number(balance)) {
      return 'Miktar bakiyenden fazla olamaz.'
    }
    return ''
  }

  const handleSubmit = async (e) => {
    e.preventDefault()
    setErrorMsg('')
    setTxHash('')

    const validationError = validate()
    if (validationError) {
      setStatus('error')
      setErrorMsg(validationError)
      return
    }

    setStatus('sending')
    try {
      // 1) İşlemi oluştur (imzasız XDR)
      const xdr = await buildPaymentXdr({ source: address, destination, amount })
      // 2) Freighter'a imzalat
      const signedXdr = await sign(xdr)
      // 3) Ağa gönder
      const result = await submitSignedXdr(signedXdr)

      setTxHash(result.hash)
      setStatus('success')
      setDestination('')
      setAmount('')
      onSent?.() // bakiyeyi tazele
    } catch (err) {
      setStatus('error')
      setErrorMsg(describeHorizonError(err))
    }
  }

  return (
    <section className="card">
      <div className="card-head">
        <h2>XLM Gönder</h2>
        <span className="badge badge-muted">Testnet</span>
      </div>

      <form onSubmit={handleSubmit}>
        <div className="field">
          <label htmlFor="destination">Hedef Adres</label>
          <input
            id="destination"
            className="input mono"
            placeholder="G... (56 karakter)"
            value={destination}
            onChange={(e) => setDestination(e.target.value.trim())}
            disabled={sending}
            autoComplete="off"
            spellCheck={false}
          />
        </div>

        <div className="field">
          <label htmlFor="amount">Miktar (XLM)</label>
          <input
            id="amount"
            className="input"
            type="number"
            min="0"
            step="0.0000001"
            placeholder="Örn. 5"
            value={amount}
            onChange={(e) => setAmount(e.target.value)}
            disabled={sending}
          />
        </div>

        <button className="btn btn-primary btn-block" type="submit" disabled={sending}>
          {sending ? 'Gönderiliyor…' : '💸 Gönder'}
        </button>
      </form>

      {status === 'success' && (
        <div className="alert alert-ok">
          <strong>✅ İşlem başarılı!</strong>
          <div className="field" style={{ marginTop: 10 }}>
            <label>İşlem Hash</label>
            <code className="mono break">{txHash}</code>
          </div>
          <a
            className="link"
            href={`${EXPLORER_TX_URL}/${txHash}`}
            target="_blank"
            rel="noreferrer"
          >
            Stellar Expert’te görüntüle ↗
          </a>
        </div>
      )}

      {status === 'error' && (
        <div className="alert alert-err">
          <strong>❌ İşlem başarısız</strong>
          <p style={{ margin: '6px 0 0' }}>{errorMsg}</p>
        </div>
      )}
    </section>
  )
}
