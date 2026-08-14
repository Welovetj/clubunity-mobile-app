# ClubUnity Delivery Checklist (May 13, 2026)

Last updated: 2026-08-07

Backend integration target: Odoo

This checklist audits the current app against the project goals/specs and marks missing backend work as placeholders for the next developer.

Status legend:
- `Done`: implemented and usable now
- `Frontend ready`: UX exists, still needs real backend integration
- `Backend placeholder`: needs backend services/contracts before full implementation

| Area | Requirement | Status | Placeholder / Next Backend Step |
|---|---|---|---|
| Goals | Allow members to browse and book tee times from phone | Frontend ready | Integrate with Odoo tee time models via JSON-RPC/REST wrapper (availability, create booking, cancel booking). |
| Goals | Real-time waitlist alerts + notifications | Backend placeholder | Use Odoo scheduled actions/webhooks for cancellation watch; store Expo push tokens in Odoo and trigger notifications from Odoo events. |
| Goals | Scalable custom API for multiple clubs | Backend placeholder | Model clubs as Odoo records (multi-company/multi-entity) with club-scoped access rules and membership relations. |
| Goals | Premium polished UI | Frontend ready | Continue design QA and visual consistency checks |
| Goals | Keep experience fast and reliable | Frontend ready | Add Odoo-side query optimization, caching layer for high-read endpoints, retries, and monitoring. |
| Additional | Update profile information | Done | None |
| Additional | View/post scores to Golf Canada | Backend placeholder | Build Odoo integration service for Golf Canada APIs and expose score sync/status to app. |
| Additional | Browse tee time history | Backend placeholder | Expose booking history from Odoo booking models with date filters and pagination. |
| Additional | View/manage buddy list | Frontend ready | Persist buddy list in Odoo partner/member relation models with CRUD operations. |
| Additional | View golf club news feed | Done | Replace mock feed with Odoo news/announcement model when ready. |
| Additional | View member statements | Backend placeholder | Serve statements from Odoo accounting/invoice records with secure document access. |
| Compliance | Privacy policy page available in app | Done | Linked from Settings to `/privacy.html`. |
| Compliance | Terms of use page available in app | Done | Linked from Settings to `/terms.html`. |
| Compliance | Support/contact page available in app | Done | Linked from Settings to `/support.html`. |
| Branding | Favicon + mobile app icons use ClubUnity logo | Done | Updated web favicon and Android/iOS launcher icon assets. |
| Specs | iOS + Android via Expo, store readiness | Backend placeholder | Add Odoo production environment config, secrets handling, and release pipeline readiness checks. |
| Specs | Member can belong to several clubs and switch | Backend placeholder | Support club switching by mapping users to multiple Odoo club memberships and current-club context. |
| Specs | Push notifications for watch/weather delays | Backend placeholder | Integrate Odoo-triggered push events with Expo push service for weather/watch alerts. |

## Current Frontend Placeholders in App

- Checklist is maintained in this markdown file (single source of truth).
- Backend-required items are explicitly labeled "Backend placeholder" with next-step notes.
- Use this document to track delivery status and handoff notes for the next developer.

## Suggested Backend Work Order

1. Odoo auth/session strategy and club membership context (multi-club support)
2. Odoo tee sheet read/write integration (availability + booking lifecycle)
3. Odoo booking history + buddy list persistence
4. Odoo-triggered push notification infrastructure (waitlist/weather)
5. Odoo integrations for scores and member statements

## Odoo Integration Notes

- Preferred app API path: mobile app -> lightweight backend facade -> Odoo.
- Keep Odoo credentials and business rules off-device.
- Standardize contracts for: auth, current club, tee times, bookings, buddies, news, statements, notifications.
- Add Odoo model/field mapping docs as integration progresses.

## Update Cadence

- Update this file whenever a feature status changes (`Done`, `Frontend ready`, `Backend placeholder`).
- Add date notes under the updated item when backend contracts/endpoints are finalized.
- Keep placeholder notes concrete so handoff remains actionable.
