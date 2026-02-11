# Specification

## Summary
**Goal:** Add Internet Identity authentication, role-based access (buyer/seller/admin), a backend-backed checkout/order flow, plus dedicated seller and admin areas while preserving the existing ReVogue landing page experience.

**Planned changes:**
- Add Internet Identity login/logout UI entry points and display authenticated state; create an initial user profile on first login.
- Implement backend user profiles with RBAC roles (buyer default, seller, admin) and enforce authorization checks for seller/admin-only operations.
- Replace the client-side cart-only behavior with an end-to-end checkout flow that captures basic checkout details, creates persisted orders with status, and shows an order confirmation.
- Add a seller dashboard (seller-only) for managing the seller’s own listings (create/edit/publish-unpublish/delete) and viewing orders containing their products.
- Add an admin panel (admin-only) for managing users/roles, moderating product listings, and viewing/updating all orders.
- Add client-side navigation/routes for Checkout/Cart, Seller Dashboard, and Admin Panel with English UI text and graceful unauthorized access handling, keeping the current landing page styling intact.

**User-visible outcome:** Users can log in with Internet Identity, see their logged-in state, place orders through a real checkout that persists orders, and (if authorized) access seller/admin pages to manage listings, users, and orders.
