# PCI Scope

Combat Conversions uses Stripe Checkout for paid audits, booking deposits, and future retainer billing.

- Card data is collected only by Stripe-hosted Checkout or Stripe Customer Portal.
- Combat Conversions stores Stripe IDs, payment status, invoice metadata, and booking links, but never PAN, CVC, or raw card data.
- The operational target is SAQ A.
- Webhooks must verify the `Stripe-Signature` header before recording or processing events.
- Failed or timed-out booking deposits release the protected slot through the booking hold sweeper.
