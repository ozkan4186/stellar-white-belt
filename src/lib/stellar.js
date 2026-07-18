// Stellar ağı ile ilgili tüm yardımcı fonksiyonlar burada toplandı.
// Amaç: React bileşenleri "ne" yapılacağını çağırsın, "nasıl" yapıldığı burada kalsın.
import {
  Horizon,
  TransactionBuilder,
  Operation,
  Asset,
  Networks,
  BASE_FEE,
  StrKey,
} from '@stellar/stellar-sdk'

// --- Testnet sabitleri ---
export const HORIZON_URL = 'https://horizon-testnet.stellar.org'
export const NETWORK_PASSPHRASE = Networks.TESTNET // "Test SDF Network ; September 2015"
export const FRIENDBOT_URL = 'https://friendbot.stellar.org'
export const EXPLORER_TX_URL = 'https://stellar.expert/explorer/testnet/tx'

// Horizon sunucusu — bakiye okuma ve işlem gönderme için tek örnek yeterli.
export const server = new Horizon.Server(HORIZON_URL)

// Bir Stellar public key'inin (G... ile başlayan) geçerli olup olmadığını kontrol eder.
export function isValidPublicKey(address) {
  try {
    return StrKey.isValidEd25519PublicKey(address)
  } catch {
    return false
  }
}

// Adresi kısaltarak gösterir: GABC...WXYZ
export function shortenAddress(address) {
  if (!address) return ''
  return `${address.slice(0, 4)}...${address.slice(-4)}`
}

// Bağlı cüzdanın XLM (native) bakiyesini çeker.
// Hesap henüz fonlanmamışsa Horizon 404 döner; bunu 'unfunded' olarak işaretliyoruz.
export async function getXlmBalance(publicKey) {
  try {
    const account = await server.loadAccount(publicKey)
    const native = account.balances.find((b) => b.asset_type === 'native')
    return { balance: native ? native.balance : '0', funded: true }
  } catch (e) {
    // 404 => hesap ağ üzerinde henüz yok (hiç fonlanmamış)
    if (e?.response?.status === 404) {
      return { balance: '0', funded: false }
    }
    throw e
  }
}

// Friendbot ile test XLM ister (yalnızca Testnet). Yeni hesabı ~10.000 XLM ile fonlar.
export async function fundWithFriendbot(publicKey) {
  const res = await fetch(`${FRIENDBOT_URL}?addr=${encodeURIComponent(publicKey)}`)
  if (!res.ok) {
    const body = await res.text()
    throw new Error(`Friendbot fonlaması başarısız: ${res.status} ${body}`)
  }
  return res.json()
}

// Kaynak hesaptan hedefe XLM gönderen bir ödeme (payment) işlemi oluşturur ve
// imzalanmaya hazır XDR string'i döndürür.
export async function buildPaymentXdr({ source, destination, amount, memoBuilder }) {
  const account = await server.loadAccount(source)

  let builder = new TransactionBuilder(account, {
    fee: BASE_FEE,
    networkPassphrase: NETWORK_PASSPHRASE,
  }).addOperation(
    Operation.payment({
      destination,
      asset: Asset.native(), // native = XLM
      amount: String(amount),
    }),
  )

  if (memoBuilder) builder = memoBuilder(builder)

  const tx = builder.setTimeout(60).build()
  return tx.toXDR()
}

// Freighter tarafından imzalanmış XDR'i Horizon'a gönderir ve sonucu döndürür.
export async function submitSignedXdr(signedXdr) {
  const tx = TransactionBuilder.fromXDR(signedXdr, NETWORK_PASSPHRASE)
  return server.submitTransaction(tx)
}

// Horizon'dan dönen hata objesini kullanıcıya gösterilebilir bir mesaja çevirir.
export function describeHorizonError(error) {
  const codes = error?.response?.data?.extras?.result_codes
  if (codes) {
    // Örn: { transaction: 'tx_failed', operations: ['op_underfunded'] }
    if (codes.operations?.includes('op_underfunded')) {
      return 'Yetersiz bakiye: göndermek istediğin miktar hesabındaki XLM’den fazla.'
    }
    if (codes.operations?.includes('op_no_destination')) {
      return 'Hedef hesap ağ üzerinde bulunamadı (henüz fonlanmamış olabilir).'
    }
    return `İşlem reddedildi: ${codes.transaction || ''} ${(codes.operations || []).join(', ')}`.trim()
  }
  return error?.message || 'Bilinmeyen bir hata oluştu.'
}
