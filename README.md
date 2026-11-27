# Emecho Workshop

Expo and React Native app for accredited garages to manage service requests, workshop jobs, notifications, and parts orders.

## Run locally

```sh
npm ci
npm run web
```

Start the shared Emecho API separately. The app defaults to `http://127.0.0.1:3000`; a physical phone must use an API address reachable over the local network, not the phone's own loopback address. The API must allow the app's origin in `EMECHO_WEB_ORIGINS` when running on web.

## Accounts and access

Sign in with a garage account, or register a workshop in the app. New garage accounts remain restricted until an Emecho administrator approves accreditation. Customer and admin accounts cannot access garage screens. Native sessions are stored with Expo SecureStore; the web build uses session storage. Sign out to revoke the session.

The API base URL can be changed in `services/api.js` for local devices or a deployed environment. Never ship admin bootstrap secrets or passwords in the app.

## Workshop workflows

- View garage-scoped service requests and accept or decline them.
- After acceptance, access customer contact details and manage the linked workshop job.
- Schedule jobs, assign workshop resources, update repair progress, and view notifications.
- Create purchase orders and mark deliveries received to update inventory.
- Review the live garage profile and accreditation status.

Operational records are persisted through the authenticated Emecho API. Purchase orders are recorded in Emecho; supplier fulfillment is not integrated yet.
