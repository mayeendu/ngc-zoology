# Accounts and services set-up

The site needs a few online services. Open each account in the **department's name**, using a shared department email address (not a personal one), so access doesn't depend on any one person. Store passwords in a shared password manager, and give at least two people access.

**Department account email:** ______________________ (e.g. a dedicated address created for the website)

## Services needed

| # | Service | What it does | Suggested option (from the spec) | Starting tier | Needed by | Account holder | Done |
|---|---------|--------------|----------------------------------|---------------|-----------|----------------|------|
| 1 | Domain and DNS | The site address | Subdomain of the college domain (decision 7) | — | Phase 2 launch | College IT / | ☐ |
| 2 | Code repository | Stores the code and runs automated checks | GitHub (repository `ngc-zoology`) | Free | Phase 1, week 1 | | ☐ |
| 3 | Web hosting | Serves the Next.js website through a global CDN | Vercel or a similar platform with preview deployments | Free/hobby to start | Phase 1 | | ☐ |
| 4 | API hosting | Runs the Express API near Asia | A managed container host with a Singapore or Mumbai region | Low-cost | Phase 1 | | ☐ |
| 5 | Database | Stores all content and accounts; powers search | MongoDB Atlas (with Atlas Search), Asia region | Free tier to start | Phase 1 | | ☐ |
| 6 | File storage + CDN | Stores photos and documents | Cloudflare R2 or another S3-compatible service | Free/low-cost | Phase 2 | | ☐ |
| 7 | Transactional email | Verification, password reset, digests | Any transactional email provider | Free tier to start | Phase 1 (auth) | | ☐ |
| 8 | Google sign-in | "Sign in with Google" | Google Cloud OAuth client | Free | Phase 1 | | ☐ |
| 9 | Error tracking | Reports crashes and errors | Sentry | Free tier | Phase 1 | | ☐ |
| 10 | Uptime monitoring | Alerts when the site or API is down | Any uptime checker | Free tier | Phase 2 launch | | ☐ |
| 11 | Analytics | Anonymous visit counts, no cookies | A privacy-friendly, cookie-free analytics tool | Free/low-cost | Phase 2 launch | | ☐ |

## Things to know before opening accounts

- **Free tiers have limits.** The Atlas free tier limits storage and the number of search indexes. Plan to move to a small paid tier before student sign-ups open in Phase 3 (decision 8). Check current prices when opening each account; they change.
- **Region matters for speed.** Put the database and API in the same Asia region (e.g. Singapore or Mumbai) to meet the target response time from Dhaka.
- **Email needs DNS records.** Sending verification emails from the department's domain needs a few DNS records (SPF, DKIM). The person who controls DNS (decision 7) will need to add them.
- **Google sign-in needs the final domain.** The OAuth client is set up for the staging address first and the production domain later.
- **Payment method.** Some providers ask for a card even on free tiers. Decide who provides it (decision 8). Don't share card details with developers. The account holder enters them directly.

## Access list

| Service | Owner (department) | Admin access | Developer access |
|---------|--------------------|--------------|------------------|
| Domain/DNS | | | Request records only |
| GitHub | | | Maintainer |
| Web hosting | | | Member |
| API hosting | | | Member |
| Database | | | Project member |
| File storage | | | Member |
| Email provider | | | Member |
| Google Cloud | | | Editor on the OAuth project |
| Sentry | | | Member |

When the project is handed over, the department keeps ownership of every account. Developer access can be removed without disrupting the site.
