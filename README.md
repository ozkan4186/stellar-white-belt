# ⚪️ Stellar White Belt — Simple Payment dApp

A beginner-friendly **Stellar Testnet** dApp built for **Level 1 (White Belt)** of the
*Stellar Journey to Mastery* program. Connect your **Freighter** wallet, view your **XLM balance**,
and **send XLM** on the Stellar test network — with clear success / error feedback and a transaction hash.

> ⚠️ Runs entirely on **Stellar Testnet**. No real funds are used.

---

## ✨ Features

| Requirement | Implemented |
|---|---|
| **Wallet setup** — Freighter + Testnet | ✅ |
| **Wallet connect** | ✅ Connect button (`requestAccess`) |
| **Wallet disconnect** | ✅ Disconnect clears the session |
| **Fetch & display XLM balance** | ✅ Read from Horizon, shown in the UI |
| **Send an XLM transaction (Testnet)** | ✅ Address + amount form |
| **Transaction feedback** | ✅ Success/error state + **tx hash** + Stellar Expert link |
| **Bonus:** Fund account via Friendbot | ✅ One-click test XLM |

---

## 🛠️ Tech Stack

- **React 18 + Vite** — fast, minimal frontend
- **@stellar/freighter-api** — wallet connection & transaction signing
- **@stellar/stellar-sdk** — Horizon queries, building & submitting transactions
- **Stellar Testnet** via `https://horizon-testnet.stellar.org`

---

## 🚀 Getting Started (run locally)

### Prerequisites
1. **Node.js 18+**
2. **[Freighter wallet](https://www.freighter.app/)** browser extension
   - Create/import a wallet
   - Switch the network to **Test Net** (extension → Settings → Network)

### Install & run
```bash
git clone https://github.com/<your-username>/stellar-white-belt.git
cd stellar-white-belt
npm install
npm run dev
```
Open the printed URL (default `http://localhost:5173`).

### Build for production
```bash
npm run build      # outputs to dist/
npm run preview    # preview the production build
```

---

## 📖 How to use

1. **Connect** — click *Cüzdanı Bağla* (Connect Wallet) and approve in Freighter.
2. **Fund** — if the account is new, click *Friendbot ile Fonla* to receive ~10,000 test XLM.
3. **View balance** — your XLM balance is displayed and can be refreshed.
4. **Send** — enter a destination address (`G...`) and an amount, then **Gönder** (Send).
   Approve the signature in Freighter.
5. **Feedback** — on success you get the **transaction hash** and a link to view it on
   [Stellar Expert](https://stellar.expert/explorer/testnet).
6. **Disconnect** — click *Bağlantıyı Kes* to clear the session.

---

## 📸 Screenshots

| Wallet connected | Balance displayed |
|---|---|
| ![Wallet connected](docs/screenshots/connected.png) | ![Balance](docs/screenshots/balance.png) |

| Successful transaction | Result shown to user |
|---|---|
| ![Send success](docs/screenshots/success.png) | ![Tx result](docs/screenshots/result.png) |

---

## 🗂️ Project structure

```
src/
├── lib/stellar.js          # Horizon server, balance, build/submit tx, Friendbot
├── hooks/useFreighter.js   # connect / disconnect / address / network / sign
├── components/
│   ├── WalletPanel.jsx     # address, balance, refresh, fund, disconnect
│   └── SendForm.jsx        # destination + amount, send, result/error
├── App.jsx                 # wires everything together
└── main.jsx
```

---

## 🌐 Live Demo

Deployed on Vercel: **https://stellar-white-belt-chi.vercel.app**

> Requires the [Freighter](https://www.freighter.app/) extension set to **Test Net** to interact.

---

## 📝 Notes

- Freighter has no programmatic "disconnect"; the app clears its local session to forget the wallet.
- The account must exist on Testnet (funded once via Friendbot) before it can send.
- Network passphrase used: `Test SDF Network ; September 2015`.

---

Built for the **Stellar Journey to Mastery — White Belt** challenge. 🥋
