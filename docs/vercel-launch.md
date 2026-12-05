# Hosting Synapse Workforce on Vercel

Vercel serves the Next.js landing page at `/` and the workspace at `/workspace`. The current backend uses a persistent FastAPI service, a workflow worker, a Zendesk OAuth worker, PostgreSQL with pgvector, and Redis. Run those services on a container host with private networking. The existing workers run continuously. Moving them to Vercel Functions would require a separate queue and worker design.

1. **Preview the front end.** Import `Avinash78799/synapse-workforce` as a Next.js project and select `apps/web` as the Root Directory. Preview the design branch. With no `API_INTERNAL_URL`, the preview shows the public site and explains why workspace sign-in is unavailable. Keep Vercel system environment variables enabled.
2. **Provision a private staging stack.** Choose a Linux container host and HTTPS API hostname. Use the staging commands below to start PostgreSQL with pgvector, Redis, FastAPI, and both workers. The staging configuration uses simulation, keeps public signup and Zendesk OAuth disabled, and skips demo account creation.
3. **Connect the preview to staging.** In the Vercel project settings, add the server-side variable `API_INTERNAL_URL=https://api-staging.example.com` for Preview and redeploy. On FastAPI set `WEB_ORIGIN` to the exact stable HTTPS staging frontend origin and set `SECURE_COOKIES=true`. The browser still uses same-origin `/api/*`. Verify the health route, sign-in and sign-out, workspace invitation, run creation, approval, and session and CSRF behavior using the deployed URL.
4. **Qualify Zendesk first.** Obtain a Zendesk development account, provision its OAuth client credentials in managed Vault, and register the exact `<frontend-origin>/api/oauth/zendesk/callback` URL. Follow [Zendesk OAuth setup](zendesk-oauth.md) to verify read-only authorization, refresh, expiry and revocation. Then qualify policy-approved Zendesk ticket writes with verified read-back, followed by the Shopify dev store and native webhooks.
5. **Prepare public access.** Finish verified email, password recovery, and member deactivation before enabling self-serve signup. Complete monitoring, retained audit checkpoints, backup and restore, real identity provisioning and pilot acceptance. Build the authenticated website widget after vendor qualification and auth hardening.

See the [operations runbook](operations-runbook.md), [backend gate order](backend-completion-plan.md), and [Vercel monorepo configuration](https://vercel.com/docs/monorepos).

## Start the staging backend

Use a clean checkout with Docker Compose 2.24.4 or newer. Replace the example frontend URL and account fields. The initializer creates database passwords and signing keys without printing their values. It leaves Vault credentials empty because this stack only runs simulations. Run the owner command in an interactive terminal so the password prompt can hide both entries.

```sh
python3 -m infrastructure.configure_staging --web-origin https://staging.example.com

docker compose -p synapse-staging -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.vercel.yml \
  up --build -d --wait

docker compose -p synapse-staging -f docker-compose.yml -f docker-compose.prod.yml -f docker-compose.vercel.yml \
  run --rm --no-deps api python -m infrastructure.provision_workspace \
  --workspace 'Pilot Workspace' --owner 'Pilot Owner' --email 'owner@example.com'
```

Put TLS ingress on the same host and forward `/api/*` to `127.0.0.1:8000`, keeping the path intact. Keep port 8000, PostgreSQL, and Redis off the public network. Confirm that `/api/health` works through HTTPS at the API hostname before setting `API_INTERNAL_URL` on Vercel. In the hosted workspace, the pilot owner can sign in, invite individual members, and load fictional data from Integrations.

## Zero-cost pilot option

Oracle's Always Free Linux Ampere A1 VM can host the Compose stack if there is capacity in the account's home region. Start with one `VM.Standard.A1.Flex` instance, 2 OCPUs and 8 GB of RAM, within the published Always Free allowance. Verify the Always Free eligibility of the instance and its boot storage before creating them. Use an ARM64 Linux image and your public SSH key. Oracle may reclaim idle free instances, so keep an independent backup. The base images used by the stack publish ARM64 images, but the hosted ARM64 deployment still needs a cold boot and a pilot approval smoke test. See [Oracle's current allowances and limitations](https://docs.oracle.com/en-us/iaas/Content/FreeTier/freetier_topic-Always_Free_Resources.htm).

For a personal, noncommercial pilot, the existing Vercel Hobby frontend can forward to the VM's HTTPS API. For use outside the Hobby terms, serve both the frontend and API on the same VM using the production Compose override and a TLS ingress. A domain purchase is optional for a pilot: Let's Encrypt supports certificates for eligible public IP addresses, with automatic renewal and a proxy reload required. See [Vercel Hobby terms](https://vercel.com/docs/plans/hobby) and [Let's Encrypt IP certificate setup](https://letsencrypt.org/2026/03/11/shorter-certs-certbot).
