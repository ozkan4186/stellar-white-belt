// Freighter cüzdanı ile bağlantı mantığını tek bir React hook'unda topluyoruz.
// Bileşenler sadece: connect(), disconnect(), address, network... kullanır.
import { useCallback, useEffect, useState } from 'react'
import {
  isConnected as freighterIsConnected,
  requestAccess,
  getAddress,
  getNetwork,
  signTransaction,
} from '@stellar/freighter-api'
import { NETWORK_PASSPHRASE } from '../lib/stellar'

const TESTNET_NAME = 'TESTNET'

export function useFreighter() {
  const [address, setAddress] = useState('')
  const [network, setNetwork] = useState('')
  const [installed, setInstalled] = useState(true)
  const [connecting, setConnecting] = useState(false)
  const [error, setError] = useState('')

  const connected = Boolean(address)
  const isTestnet = network === TESTNET_NAME

  // Uzantı kurulu mu? (sayfa açılışında bir kez kontrol)
  useEffect(() => {
    let active = true
    freighterIsConnected()
      .then((res) => {
        if (active) setInstalled(Boolean(res?.isConnected))
      })
      .catch(() => {
        if (active) setInstalled(false)
      })
    return () => {
      active = false
    }
  }, [])

  // Cüzdanı bağla: izin iste, adresi ve ağı al.
  const connect = useCallback(async () => {
    setError('')
    setConnecting(true)
    try {
      const access = await requestAccess()
      if (access.error) throw new Error(access.error.message || 'Erişim reddedildi.')
      setAddress(access.address)

      const net = await getNetwork()
      if (net.error) throw new Error(net.error.message || 'Ağ bilgisi alınamadı.')
      setNetwork(net.network)
    } catch (e) {
      setError(e?.message || 'Cüzdana bağlanılamadı. Freighter kurulu ve açık mı?')
      setAddress('')
      setNetwork('')
    } finally {
      setConnecting(false)
    }
  }, [])

  // Bağlantıyı kes: uygulama tarafındaki cüzdan durumunu temizle.
  // (Freighter'da programatik "disconnect" yoktur; state'i sıfırlamak = bağlantıyı unutmak.)
  const disconnect = useCallback(() => {
    setAddress('')
    setNetwork('')
    setError('')
  }, [])

  // Bir XDR'i Freighter'a imzalatır ve imzalı XDR'i döndürür.
  const sign = useCallback(
    async (xdr) => {
      const res = await signTransaction(xdr, {
        networkPassphrase: NETWORK_PASSPHRASE,
        address,
      })
      if (res.error) throw new Error(res.error.message || 'İmzalama iptal edildi.')
      return res.signedTxXdr
    },
    [address],
  )

  return {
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
  }
}
