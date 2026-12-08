# Bangash Mobile

A mobile shop counter for phones and accessories in Qatar. This interactive browser prototype demonstrates inventory, checkout, sales returns and daily balances. Use sample data only.

| Dashboard | Transaction history |
|---|---|
| ![Dashboard](screenshots/home.png) | ![Sales and returns](screenshots/history.png) |
| **Statement dates** | **Sale receipt** |
| ![Date range](screenshots/dates.png) | ![Receipt](screenshots/slip.png) |

| Scan one device label | App updates |
|---|---|
| ![Device form](screenshots/device.png) | ![Updates](screenshots/update.png) |

## Version 3.1

- **Scan device label** opens one camera session in new stock, device editing and trade-ins. Keep only one box in view. Review the proposed IMEI order, serial and encoded specifications, then tap **Apply details**. Existing entries are retained unless replacement is confirmed. The scanner reads supported barcodes and QR payloads, including labelled text and flat JSON. It cannot infer specifications from an IMEI or read ordinary printed text. Use manual entry or paste codes on unsupported browsers. Camera access normally requires HTTPS or localhost.
- **Menu → Update app** also appears in More. On a hosted site it checks the same page for a newer version, checks that the assets are reachable and reloads the release. Finish checkout first. Records stay in browser storage on the same origin. Local file copies require replacing the files before reloading.
- To publish a web update, increment the three-part app-version meta value and both asset query versions in index.html. Deploy the matching three files together to the same URL. A standalone preview must be rebuilt separately. This mechanism does not install Android packages.

## Run locally

Keep index.html, style.css and script.js together. Open index.html in a browser and enter **1234**. No build is required. For a stable local origin, run `python -m http.server 8000 --bind 127.0.0.1` here and visit http://localhost:8000.

## Try the shop

- **Menu → Shop settings** adds an optional logo before the shop name. The financial year starts in January by default and can be changed here. Switch to an empty shop here to try a separate dataset.
- **Stock** searches phones and accessories. Open a result to edit it. Each phone can carry two IMEIs, serial, specifications, inspection results, supplier details, warranty, photo and custom fields. Existing receipts retain the original item details.
- **Sell** creates a receipt at checkout. Save the PDF, print through the system dialog or enter a WhatsApp number and review the prepared message. Eight local digits use Qatar’s +974 prefix.
- **Menu → Transaction history** groups sales and returns by Qatar date. Right arrows mark sales and left arrows mark returns. Search by invoice, customer, phone, model, IMEI, serial or accessory. Tap a return to inspect the refund and reopen the original receipt.
- **Return item** appears on eligible invoice lines during the configured return period. Choose quantity, stock condition, payment method and reason. The discounted return value reduces outstanding dues first. The remainder leaves cash or bank. Only restocked units become available for sale.
- **Download icon in history** opens the statement date picker. It includes every sale and return in the inclusive period, regardless of search filters. Review totals, download the PDF or choose WhatsApp in the phone share sheet. Attach the download manually if file sharing is unavailable.
- **Menu → Favorites / More** provides pinned actions, reports and other shop tools. The dashboard shows drawer and bank balances once.

## Maintenance

The header, navigation, history, receipts and statements were revised in this version. Edit the page shell in index.html, layout and contrast in style.css, and screen content, calculations and PDF generation in script.js. Refresh the screenshots above whenever these screens change. Recheck a cash sale, credit refund, damaged return and multi-page export after changes.

## Prototype limits

Records stay in browser storage and can disappear if storage is cleared or the file location changes. The visible demo PIN provides no security. There is no cloud backup, live payment processing or native Bluetooth printer integration. Printing depends on an installed system printer. PDF pages are image-based. WhatsApp requires user confirmation. Camera and file sharing depend on browser permissions and may need HTTPS. This is a design prototype for the planned Android app.
