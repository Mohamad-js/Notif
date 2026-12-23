# Signal

An installable Next.js notification workspace.

## Run locally

Run `npm install`, then `npm run dev`. Open http://localhost:3000.

For phone testing, deploy over HTTPS and open the deployed URL on the phone. A plain HTTP LAN address generally does not provide the secure context required for service workers and notifications.

## Installation

The install banner offers the browser install prompt when available. On iPhone and iPad, use Share → Add to Home Screen. Installation and notification availability depend on the browser and operating system.

## Notifications

Enable notifications using the button in the workspace. The form displays a notification on the current device. Edit `src/app/reminders.js` to change daily reminders. Times use the device's local time. The workspace must remain open for its timer to run, and browsers may suspend background tabs.

This version does not send notifications to other users or deliver scheduled messages when the app is closed. Those capabilities require a server-side push delivery service, persistent subscriptions and a scheduler.

## Checks

Run `npm run lint` and `npm run build`.