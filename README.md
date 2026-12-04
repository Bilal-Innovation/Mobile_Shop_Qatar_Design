# MobileDesk

**A mobile shop owner can track each phone by IMEI, sell accessories by quantity, and see what customers still owe.**

MobileDesk is an interactive design prototype for a single mobile phone and accessories shop in Qatar. It brings stock, checkout, trade-ins, expenses and daily profit into one mobile-friendly interface. Prices are in Qatari riyals (QAR).

**Try the demo** · Open `index.html` and enter **1234**, or tap **Open demo**. No account or installation is required.

> **Design preview only.** Use fictional information. The demo saves changes in the current browser. The PIN is visible, and there is no secure login, shared database or live payment processing.

## Screenshots

These are actual mobile views using sample transactions. Select any screenshot to enlarge it.

| Shop overview | Phone inventory | Accessories and goods |
| :---: | :---: | :---: |
| [![Daily sales, profit, expenses and quick actions](docs/screenshots/dashboard.png)](docs/screenshots/dashboard.png) | [![Search phones by model, IMEI or barcode](docs/screenshots/inventory.png)](docs/screenshots/inventory.png) | [![Accessories tracked by price and available quantity](docs/screenshots/accessories.png)](docs/screenshots/accessories.png) |

| Checkout | Customer and supplier dues | Business reports |
| :---: | :---: | :---: |
| [![Review quantity, price, discount and payment](docs/screenshots/checkout.png)](docs/screenshots/checkout.png) | [![Outstanding balances and payment history](docs/screenshots/balances.png)](docs/screenshots/balances.png) | [![Sales, costs, operating profit and stock value](docs/screenshots/reports.png)](docs/screenshots/reports.png) |

## Try a sale in two minutes

1. Open **Stock** and search for `USB-C charger`. Note the available quantity.
2. Open **Sell**, select the charger and tap **Review cart**.
3. Leave the sample price at QAR 85. Enter a QAR 5 discount and QAR 60 received.
4. Enter a fictional customer name and tap **Complete sale**.
5. Check the receipt. The total is **QAR 80**, the customer owes **QAR 20**, and stock has decreased by one.
6. Open **People**, select the invoice and record the remaining payment.

To start again, open **More → Shop settings → Reset all demo data**. This replaces local changes with the original examples.

## What you can explore

| Area | What the prototype does |
| --- | --- |
| Dashboard | Shows daily sales, net operating profit, expenses, recent invoices and low stock. |
| Phones | Records new and used devices individually, including two IMEIs, serial number, variant, cost and selling price. |
| Accessories and other goods | Supports custom categories, optional codes, quantity-based stock, restocking and low-stock thresholds. A barcode is optional. |
| Checkout | Supports mixed carts, discounts, cash, card, bank payments and outstanding balances. The owner confirms payment manually. |
| Trade-ins | Records the incoming phone and applies its agreed value toward the outgoing sale. |
| Customers and suppliers | Tracks amounts to collect and pay, including partial payments. |
| Returns and warranties | Tracks separate expiry periods, records refunds and lets the owner restock eligible returns. |
| Cash and expenses | Records shop costs and optionally compares expected cash with the closing drawer count. |
| Reports | Provides daily, weekly, monthly, yearly and custom date views. Share text through the device share menu or clipboard, or use browser printing to save a PDF where supported. |

## What still needs production work

| Capability | Browser preview | Planned application |
| --- | --- | --- |
| Distribution | HTML, CSS and JavaScript | Signed Flutter Android APK. Windows support is a future option. |
| Data | Browser-local sample records | SQLite on the device and Supabase PostgreSQL in the cloud |
| Offline sales | Simulated pending queue while the page is open | Durable local transactions, automatic retries and server confirmation |
| Scanning | Camera on supported browsers, manual entry and sample codes | Android barcode and QR scanning tested on real devices |
| Receipts | Browser printing and simulated Bluetooth pairing | Direct printing with a tested thermal printer |
| Access | Demonstration PIN | Secure sign-in, local app lock and a tested recovery process |

The production APK, cloud synchronization and Windows application are outside this repository's current demo.

## Run or publish

**Locally** — Keep [index.html](index.html) and [style.css](style.css) together and open the HTML file in a browser. No build step is needed. Camera access depends on the browser, permissions and a secure context such as HTTPS or localhost.

**GitHub Pages** — Upload the repository contents, keeping the folder structure intact. In **Settings → Pages**, choose **Deploy from a branch**, select the branch containing the files and choose **/ (root)**. Save, then share the published Pages URL. Add that URL to the repository's **About** section once available.

Each visitor has a separate demo. Changes made on one phone will not appear on another.

## Editing the design

| File | Purpose |
| --- | --- |
| [index.html](index.html) | Page structure, JavaScript, screen templates, sample inventory and interactions |
| [style.css](style.css) | Colours, typography, layout, responsive rules and receipt printing |
| [docs/screenshots/](docs/screenshots/) | Six images displayed above |
| [scripts/screenshots.cjs](scripts/screenshots.cjs) | Optional screenshot refresh tool for maintainers |
| [README.md](README.md) | Project overview, walkthrough and change history |

### Keeping this README current

When changing a feature, update its description and add a dated entry to the changelog. When changing the interface, replace the corresponding PNGs under `docs/screenshots/`. Keep their filenames unchanged so the gallery updates with the next commit.

To recapture all six screens automatically, run these commands from the repository root with Node.js installed.

```sh
npm install --no-save --package-lock=false playwright
npx playwright install chromium
node scripts/screenshots.cjs
```

The script uses a fresh browser session and sample data. If navigation labels change, update the matching steps in the script. Review the images and commit them with the code and README changes. Exclude `node_modules/` from the commit. The script runs on demand and does not rewrite documentation or publish changes.

## Changelog

### 2026-12-04 · Initial design preview

- Added the dashboard, stock catalogue, checkout, trade-ins, balances, returns and reports.
- Separated the stylesheet from the HTML and kept the interactive JavaScript in the HTML file.
- Added six mobile screenshots, a sample checkout walkthrough and a repeatable screenshot capture script.

