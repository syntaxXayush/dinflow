# Running a private Dinflow server

GitHub Pages supports the standalone app. The optional Node.js host serves the same files at the root of a separate origin and adds GitHub sign-in, manual version sync and optional AI suggestions. A GitHub connection in a development tool does not supply credentials to this app.

This implementation is intended for a small group of trusted users on one server. It needs a persistent disk and a single long-running process. Anyone can load the static planner. Only GitHub accounts whose numeric IDs are on your allowlist can access server features.

## Configuration

1. Use Node.js 22.13 or later with the built-in SQLite module. Run the host as a dedicated user with a private, persistent directory outside the checkout.
2. [Register a GitHub OAuth app](https://docs.github.com/en/apps/oauth-apps/building-oauth-apps/creating-an-oauth-app) with your exact site origin as the homepage. Set its callback URL to that origin followed by `/api/callback`. For local development use `http://127.0.0.1:5173/api/callback`.
3. Set these variables in the server's secret store or process environment. Keep secrets and the database out of Git, Pages and the public directory.

| Variable | Purpose |
| --- | --- |
| `ORIGIN` | Exact HTTPS origin without a trailing slash. Loopback HTTP is allowed for local testing. |
| `GITHUB_CLIENT_ID` and `GITHUB_CLIENT_SECRET` | Credentials for the registered app. No repository scopes are requested. |
| `GITHUB_USER_IDS` | Comma-separated numeric GitHub account IDs. Verify the public `id` field at `https://api.github.com/users/USERNAME`. |
| `DB_PATH` | Absolute path to the SQLite file outside the repository, for example `/var/lib/dinflow/planner.sqlite`. The parent directory must exist. |
| `PORT` | Optional loopback port, default 5173. |
| `OPENAI_API_KEY` and `OPENAI_MODEL` | Optional server key and model for the [Responses API](https://developers.openai.com/api/docs/guides/text/). Default model is `gpt-4.1-mini`. Omitting the key disables AI. |

4. Start the process with `node server.cjs`. For an internet deployment, put an HTTPS reverse proxy in front of the loopback listener. Preserve the public Host and Origin headers. Forward the root and all paths to this process. Disable proxy caching for API routes and redact OAuth callback query strings, request bodies and cookies from logs. Limit request rates at the proxy.
5. Open Profile and sign in. Upload a test planner, change a field and restore the saved version. Verify that the app still opens offline and that signing out prevents further server access.

## How sync works

Open **Profile → Sync & backups** and choose **Upload this device**. A confirmation sends a complete planner snapshot including names, notes, financial details and habit history. On the second device sign in to the same account and choose a version to restore. This replaces the local planner after confirmation. Export local changes before restoring. The app does not merge records or sync in the background.

The server keeps the latest five snapshots per GitHub account and rejects an upload if the version list changed since it was opened. Each snapshot is limited by the 2 MiB request size. Use **Delete server backups** to remove the account’s snapshots. Signing out leaves browser data intact. Avoid shared browser profiles.

Snapshots are plain JSON in SQLite. Protect the disk, restrict access, maintain separate encrypted backups and test restore procedures. Five versions on one disk cannot protect against loss of that disk. Deleting snapshots from the app does not remove copies from separately managed backups.

Sessions expire after 24 hours or a process restart. The provider token is used to read account identity during sign-in and is not stored. AI suggestions require an explicit button press. Only unfinished habit names and the current week’s check-in count are sent as planner data. Set a provider budget before enabling AI. Each account gets ten requests per UTC day. SQLite keeps the account ID, UTC date and count in one row, separate from planner backups. The counter survives restarts and backup deletion. Requests count even when the provider fails. The next request after midnight UTC starts a fresh count.

## Verification

`node --test` exercises sign-in with simulated providers, account separation, revision conflicts, retention, restore, deletion and the limited AI payload. `node browser-check.cjs` also exercises the hosted flow in Chromium. Live provider configuration, phone permissions and TLS must be verified on the target deployment.
