# invoice-kit

Helpers for invoices: `formatMoney`, `lineTotal`, `invoiceTotal`, `toISODate`, `dispatch(event, invoice)` (events: create, pay, refund).

`src/report.js` exports `summary(invoice)`, used by the `invoice-cli` package through `require('invoice-kit/src/report')`.
