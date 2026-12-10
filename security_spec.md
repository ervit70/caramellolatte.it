# Security Specification — Lumière Botanica E-Commerce (Firestore Rules TDD)

## 1. Data Invariants
1. **Default-Deny Catch-All**: No document in the database can be read or written unless explicitly matched by a hardened collection rule.
2. **Guest Checkout & Newsletter PII Isolation**:
   - Unregistered guests can `create` documents in `/orders/{orderId}` and `/newsletter_subscribers/{subscriberId}` ONLY if the payload strictly passes `isValidOrder(incoming())` or `isValidSubscriber(incoming())` with bounded string lengths and exact key sets.
   - Because `/orders` and `/newsletter_subscribers` contain customer PII (firstName, lastName, email, phone, streetAddress, postalCode), `get`, `list`, `update`, and `delete` are strictly restricted to verified administrators (`isAdmin()`).
3. **Product Catalog Visibility & Admin Control**:
   - Public shoppers can `get` and `list` documents in `/products/{productId}` ONLY when `resource.data.active == true` (or if `isAdmin()`). Deactivated products (`active == false`) cannot be scraped or listed by unauthenticated visitors.
   - Only `isAdmin()` can `create`, `update`, or `delete` products, and every write must pass `isValidProduct(incoming())`.
4. **Immutable Creation Timestamps**: During `update` operations on any entity, `createdAt` (or `subscribedAt`) must remain equal to `existing().createdAt`.

## 2. The "Dirty Dozen" Adversarial Payloads
1. **Shadow Field Injection on Guest Order**: Guest attempts to create an order with an extra field `"isAdminApproved": true` -> Rejected by `hasOnly()`.
2. **Oversized String DoW Attack on Order Address**: Guest submits a 10,000-char `streetAddress` -> Rejected by `.size() <= 250`.
3. **PII Scraping on Orders**: Unauthenticated or non-admin authenticated user attempts `get` or `list` on `/orders` -> Rejected by `isAdmin()`.
4. **PII Scraping on Newsletter Subscribers**: Non-admin user attempts `list` on `/newsletter_subscribers` -> Rejected by `isAdmin()`.
5. **Unverified Admin Email Spoofing**: User with `email == 'ervit1970@gmail.com'` but `email_verified == false` attempts to modify a product -> Rejected by `request.auth.token.email_verified == true`.
6. **Unauthorized Product Creation**: Guest attempts to create a product in `/products/prod-hack` -> Rejected by `isAdmin()`.
7. **Reading Deactivated Product**: Guest attempts to `get` or `list` a product where `active == false` -> Rejected by `existing().active == true || isAdmin()`.
8. **Path ID Poisoning**: Guest attempts to create an order with ID containing special characters or `> 128` chars -> Rejected by `isValidId(orderId)`.
9. **Immutable Timestamp Tampering**: Admin updates a product and changes `createdAt` -> Rejected by `incoming().createdAt == existing().createdAt`.
10. **Invalid Order Status Injection**: Guest creates an order with `status: "Pagato — Da Spedire"` or arbitrary string not in allowed enum -> Rejected by `isValidOrder()`.
11. **Value Poisoning on Product Update**: Updating `price` with a string `"free"` instead of a number -> Rejected by `isValidProduct(incoming())` wrapping the update block.
12. **Store Settings Tampering (IBAN Hijack)**: Non-admin attempts to update `/store_settings/main` to replace the owner's IBAN -> Rejected by `isAdmin()`.
