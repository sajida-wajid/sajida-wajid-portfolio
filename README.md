# Sajida Wajid Portfolio — Source Code

This is the complete source code of the **Sajida Wajid (Swift Code Studio)**
portfolio website: Home, About, Services, Portfolio (with project detail
view), Resume, Work Experience and Contact — black / hot-pink theme, 3-second
logo loader, scroll animations, portfolio filter menu (4 projects in front +
View All), all images, logo, favicon and the Download CV file.

It is a **Next.js** app with a **PostgreSQL database (Neon, free tier)**.
When a visitor sends the contact form:

1. the inquiry is **saved in your database** (read them at **`/admin`**),
2. you instantly get an **email** with the visitor's name, email, subject,
   budget, message and time — hit **Reply** and you answer the client
   directly (free via Resend, Step 3),
3. if you add your **WhatsApp number**, the site shows a floating
   "Chat on WhatsApp" button, a WhatsApp row in Contact Info, and a
   "Send on WhatsApp" button after the form (Step 4), and optionally you
   also receive a **WhatsApp alert** on your own phone for every inquiry
   (free via CallMeBot, Step 5).

> **About the link:** Free hosting gives you a free link like
> `your-name.vercel.app`. A custom **`.com`** domain is **not free** — you
> buy it from a domain registrar (about $10–15/year), then connect it in
> Vercel. Step 8 explains how. Everything else in this guide is free.

---

## What is inside

```
app/
  page.tsx                 the portfolio page (loads components/Portfolio.tsx)
  layout.tsx               SEO meta, Open Graph/Twitter, canonical, JSON-LD
  sitemap.ts / robots.ts   /sitemap.xml and /robots.txt (auto-generated)
  manifest.ts              web app manifest (installable shortcut + icons)
  globals.css              all styling, animations, hover effects, fonts
  admin/page.tsx           private inbox page  ->  yoursite.com/admin
  api/inquiries/route.ts   contact form API (save + email/WhatsApp alerts)
  api/admin/login/         admin login (httpOnly session cookie)
  api/admin/inquiries/     inbox API (session protected)
components/
  Portfolio.tsx            the whole website UI (all 7 sections)
  ProjectDetail.tsx        portfolio detail dialog (loads on demand)
  CoverTile.tsx            designed tile for the one cover-less project
lib/
  db.ts                    Neon PostgreSQL connection (DATABASE_URL)
  notify.ts                email (Resend) + WhatsApp alert (CallMeBot)
  admin-auth.ts            timing-safe password + signed session cookie
  rate-limit.ts            per-IP rate limiting for form + admin login
  site.ts                  site URL + WhatsApp number from env vars
database/
  schema.sql               creates the inquiries table + indexes (idempotent)
  seed-example.sql         optional example rows to test the inbox
scripts/
  setup-db.mjs             runs schema.sql for you:  npm run db:setup
public/
  images/                  ALL images (behance covers, portraits, logo, favicons)
  fonts/                   self-hosted fonts (Montserrat, Poppins, IBM Plex Mono)
  Sajida-Wajid-CV.pdf      the CV that the Download CV buttons serve
  favicon.ico
.env.example               every environment variable, explained
```

---

## Environment variables (the full list)

Set these in Vercel → Project Settings → Environment Variables
(and in `.env.local` when running on your own computer).
`.env.example` has the same list with comments.

| Variable | Required? | What it is |
|---|---|---|
| `DATABASE_URL` | **Yes** | Neon PostgreSQL connection string (pooled, Step 2) |
| `ADMIN_PASSWORD` | **Yes** | Password for your `/admin` inbox (long + strong) |
| `RESEND_API_KEY` | Recommended | Free Resend key — email alerts to your inbox (Step 3) |
| `CONTACT_TO_EMAIL` | Optional | Where alerts go (default `sajidawajid867@gmail.com`) |
| `CONTACT_FROM_EMAIL` | Optional | Sender (default `onboarding@resend.dev`) |
| `NEXT_PUBLIC_WHATSAPP_NUMBER` | Optional | Your WhatsApp number, digits only, e.g. `923001234567` (Step 4) |
| `CALLMEBOT_PHONE` + `CALLMEBOT_APIKEY` | Optional | WhatsApp alert on your phone (Step 5) |
| `NEXT_PUBLIC_SITE_URL` | Recommended | Your live address, for SEO canonical/sitemap (Step 7) |

Secrets (`DATABASE_URL`, `ADMIN_PASSWORD`, `RESEND_API_KEY`,
`CALLMEBOT_APIKEY`) must never be committed to GitHub or shared.
`NEXT_PUBLIC_*` values are public by design.

---

## Step 1 — Run it on your own computer (optional, for testing)

You need **Node.js 20.9 or newer** (from https://nodejs.org).

```bash
npm install
npm run dev
```

Open http://localhost:3000 — the site works right away. The contact form
needs the database (Step 2) before it can save messages.

## Step 2 — Create the free database (Neon PostgreSQL)

Neon is the best free option for this site: real PostgreSQL, a generous
free tier, and it works perfectly with Vercel's serverless hosting.

1. Go to **https://neon.tech** and sign up (free, GitHub/Google login works).
2. Create a new project (any name, e.g. `sajida-portfolio`). Free plan is enough.
3. On the project dashboard, copy the **Connection string**. Choose the
   **pooled** connection (its host contains `-pooler`) — pooling lets many
   visitors share database connections safely. It looks like:
   `postgresql://user:password@ep-xxxx-pooler.region.aws.neon.tech/dbname?sslmode=require`
   This is your **`DATABASE_URL`**. Keep `?sslmode=require` (encrypted
   connection) and keep the whole string secret.
4. Create the table — pick ONE way:
   - **Easy:** in Neon, open **SQL Editor**, paste everything from
     `database/schema.sql`, and click **Run**. (Safe to run again later —
     it never deletes inquiries.)
   - **Or from your computer:** copy `.env.example` to `.env.local`, paste
     your `DATABASE_URL` into it, choose an `ADMIN_PASSWORD`, then run
     `npm run db:setup`.
5. (Optional) Paste `database/seed-example.sql` in the Neon SQL Editor to add
   two example inquiries so you can see the inbox working. Delete them later
   from `/admin`.

## Step 3 — Email alerts with Resend (free) 📧

So you know **instantly, in your Gmail, who contacted you** — name, email,
subject, budget, message and time. Pressing **Reply** on that email writes
straight back to the client (their address is set as Reply-To).

1. Go to **https://resend.com** and sign up free (3,000 emails/month,
   100/day — far more than a portfolio needs).
   **Important:** sign up with **`sajidawajid867@gmail.com`**. Until you
   verify your own domain, Resend only delivers to your account email —
   which is exactly where these alerts go, so it works immediately.
2. In Resend, open **API Keys → Create API Key**, name it `portfolio`,
   and copy the key (starts with `re_`).
3. In Vercel env vars add:
   - `RESEND_API_KEY` = the key you copied
   - `CONTACT_TO_EMAIL` = `sajidawajid867@gmail.com`
   - `CONTACT_FROM_EMAIL` = `onboarding@resend.dev` (works right away)
4. Redeploy, send yourself a test message through the Contact form, and
   check your Gmail (also peek in Spam the first time and mark "Not spam").

**Later, with your own domain (optional):** in Resend → **Domains → Add
Domain**, add the DNS records Resend shows you at your registrar, wait for
"Verified", then set `CONTACT_FROM_EMAIL=hello@yourdomain.com`. Alerts then
come from your own domain — more professional and better deliverability.

If the key is missing or Resend is down, the form **still saves to the
database and shows success** — you just won't get that one email. Nothing
is ever lost; check `/admin`.

## Step 4 — Add your WhatsApp number 💬

1. In Vercel env vars add `NEXT_PUBLIC_WHATSAPP_NUMBER` with your number in
   international format, **digits only** — country code + number, no `+`,
   no spaces, no leading `0`. Example (Pakistan): `923001234567`.
2. Redeploy. The site now shows:
   - a floating green **"Chat on WhatsApp"** button (bottom-left),
   - a **WhatsApp row** in Contact Info with your number,
   - a WhatsApp icon with the other social icons,
   - after a visitor submits the form, a **"Send on WhatsApp too"** button
     that opens WhatsApp with their inquiry already typed out.
3. Leave the variable empty and all WhatsApp buttons stay hidden — no
   broken links, ever.

Note: WhatsApp does not allow a website to silently message you — the
visitor taps the button and presses send in WhatsApp. For an automatic
alert to your phone with no visitor action, use Step 5 as well.

## Step 5 — WhatsApp auto-alert on your phone (optional, free)

CallMeBot is a free service that can WhatsApp **you** (only you, personal
use) when the form is submitted:

1. Open **https://www.callmebot.com/blog/free-api-whatsapp-messages/** and
   save the current bot number shown there in your phone contacts (name it
   `CallMeBot`). The number changes from time to time, so always take it
   from that page.
2. Send that contact this exact WhatsApp message:
   `I allow callmebot to send me messages`
3. Within a couple of minutes it replies: *"API Activated for your phone
   number. Your APIKEY is 123456"*. (No reply in 2 minutes? Wait 24 hours
   and try again — CallMeBot rate-limits activations.)
4. In Vercel env vars add:
   - `CALLMEBOT_PHONE` = your number, international format (e.g. `+923001234567`)
   - `CALLMEBOT_APIKEY` = the key from the reply
5. Redeploy and test the form — the alert should arrive on your WhatsApp.

Honest limits: CallMeBot is a free third-party beta service for personal
use; it can be slow or occasionally down, and it can only message your own
number. The email alert (Step 3) + database inbox remain the reliable
record. A fully official WhatsApp Business API (e.g. Twilio) is paid.

## Step 6 — Put the code on GitHub, deploy free on Vercel

1. Create a free account at **https://github.com** if you don't have one.
2. Create a new repository, e.g. `sajida-wajid-portfolio` (Private is fine).
3. Upload this whole folder to it. Easiest ways:
   - **GitHub Desktop** app: File → Add Local Repository → choose this folder → Publish.
   - **Or terminal:**
     ```bash
     git init
     git add .
     git commit -m "Sajida Wajid portfolio"
     git branch -M main
     git remote add origin https://github.com/YOUR-USERNAME/sajida-wajid-portfolio.git
     git push -u origin main
     ```
   The included `.gitignore` keeps `node_modules`, build files and your
   secret `.env.local` out of GitHub. Double-check `.env.local` is
   **not** in the repo.
4. Go to **https://vercel.com**, sign up with GitHub (free Hobby plan).
5. **Add New → Project** → choose the repository → **Import**.
6. Before deploying, open **Environment Variables** and add at least
   `DATABASE_URL` and `ADMIN_PASSWORD` (plus `RESEND_API_KEY`,
   `CONTACT_TO_EMAIL`, `NEXT_PUBLIC_WHATSAPP_NUMBER` from Steps 3–4).
7. Click **Deploy**. You get a free live link like
   **`https://sajida-wajid-portfolio.vercel.app`** 🎉
   Every push to GitHub redeploys automatically.

## Step 7 — Point SEO at your real address

1. After the first deploy, add `NEXT_PUBLIC_SITE_URL` in Vercel with your
   real link (e.g. `https://sajida-wajid-portfolio.vercel.app`) and redeploy.
   This powers the canonical link, Open Graph/Twitter share cards,
   `/sitemap.xml`, `/robots.txt` and the Person/WebSite structured data.
2. (Optional) Add the site to **Google Search Console**
   (https://search.google.com/search-console) and submit
   `your-link.vercel.app/sitemap.xml` so Google indexes you faster.
3. When you connect a custom domain (Step 8), update
   `NEXT_PUBLIC_SITE_URL` to the domain and redeploy.

## Step 8 — Connect your own `.com` domain (paid, optional)

Free hosting cannot give a free `.com`. To get e.g. `sajidawajid.com`:

1. Buy the domain from a registrar — e.g. Cloudflare Registrar, Namecheap,
   or Porkbun (roughly $10–15 per year; the domain is yours while you renew it).
2. In Vercel: your project → **Settings → Domains → Add** → type your domain.
3. Vercel shows you DNS records (usually an **A record** for `@` and a
   **CNAME** for `www`). Add those exact records in your registrar's DNS page.
4. Wait a few minutes to a few hours — Vercel then shows the domain as valid
   and gives you free HTTPS automatically. Your site now opens on your `.com`.
5. Update `NEXT_PUBLIC_SITE_URL` to `https://yourdomain.com`, redeploy, and
   optionally verify the domain in Resend (Step 3) for a branded sender.

## Step 9 — Check everything works

1. Open your link — loader, hero, animations, portfolio filter, View All,
   project detail, Download CV, WhatsApp button should all work.
2. Send a test message through the **Contact** form.
3. Check: **Gmail** got the alert email, **`/admin`** shows the inquiry
   (log in with `ADMIN_PASSWORD`), and **WhatsApp** got the alert if you
   set up Step 5. Mark the test read or delete it.

---

## Speed, SEO and security (already built in)

**Speed**
- `next/image` everywhere: right-sized **AVIF/WebP** variants per device,
  lazy loading below the fold, only the hero portrait is preloaded.
- Self-hosted fonts with `font-display: swap`; the two above-the-fold
  faces are preloaded, no external font requests.
- The portfolio detail dialog is a separate JS chunk, downloaded only
  when a project is opened; icons are tree-shaken.
- Compression on; fonts cached immutably for a year, images cached a day
  with stale-while-revalidate; notifications send **after** the form
  response, so visitors never wait on email.

**SEO**
- Full title/description/keywords, canonical URL, Open Graph + Twitter
  large-image cards, `robots.txt`, `sitemap.xml`, web app manifest,
  Person + WebSite + ProfilePage JSON-LD, semantic headings, alt text on
  every image. `/admin` and `/api/*` are `noindex`.

**Security**
- Headers on every response: Content-Security-Policy, HSTS,
  `X-Content-Type-Options`, `Referrer-Policy`, `Permissions-Policy`,
  frame protection (`frame-ancestors 'none'` + `X-Frame-Options: DENY`),
  `Cross-Origin-Opener-Policy`; `X-Powered-By` removed.
- Contact form: same-origin check, body-size cap, strict server
  validation + sanitisation, honeypot + too-fast-submit + link-stuffing
  spam traps, per-IP rate limit, durable DB limits (3 per email/hour,
  30 total/hour), duplicate blocking, parameterised SQL only
  (no SQL injection), email header-injection guards, HTML-escaped email.
- `/admin`: timing-safe password check, login rate limit
  (5 failed tries / 15 min), httpOnly + Secure + SameSite=Strict signed
  session cookie (password never stored in the browser), no-store and
  noindex on all admin/API responses.
- No secrets in code — everything sensitive lives in environment variables.

## Changing things later

- **Text / projects / sections:** edit `components/Portfolio.tsx`
  (project list is the `WORK` array near the top).
- **Images:** replace files inside `public/images/` keeping the same names,
  or add new files there and update the path in `components/Portfolio.tsx`.
- **CV file:** replace `public/Sajida-Wajid-CV.pdf`.
- **Colors / animations:** `app/globals.css` (hot pink is `--accent: #ff0f5e`).
- **Admin password / WhatsApp number / email settings:** change the env var
  in Vercel → Settings → Environment Variables, then redeploy.
- After any change: commit + push to GitHub and Vercel updates the live site.

## Commands

```bash
npm run dev        # run locally at http://localhost:3000
npm run build      # production build (Vercel runs this for you)
npm run start      # run the production build locally
npm run typecheck  # TypeScript check
npm run db:setup   # create the database table from database/schema.sql
```
