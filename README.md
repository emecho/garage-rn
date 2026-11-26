# Emecho Workshop

A garage-operations app prototype built with Expo and React Native.

## Run locally

```sh
npm ci --ignore-scripts
npm run web
```

The project still includes an old Firebase dependency whose `grpc` native package cannot build with current Windows tooling. The workshop preview does not load Firebase; `--ignore-scripts` avoids that obsolete native build. Then run `npm start` to open the project in an Expo client.

## Workshop workflows

- **Dashboard:** See workshop capacity, active vehicles, today's bookings, customer requests, and low-stock parts.
- **Schedule:** Review jobs, contact customers, mark work complete, and add service jobs.
- **Requests:** Accept or decline customer requests. Accepted requests are added to the service schedule; call and message actions open the device's phone or messaging app.
- **Parts:** Search sample inventory, adjust order quantities, create purchase orders, and mark received orders to update stock.
- **Garage:** Review the workshop profile and supported vehicle categories.

## Prototype data

Jobs, requests, inventory, and purchase orders use sample data held in app memory. Changes reset when the app reloads. Creating an order does not contact a supplier, and customer request data is not connected to a live customer service. A production rollout needs a secured backend, authentication, garage and customer APIs, and supplier integrations.
