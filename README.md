# GlazeDojo

A place for potters to share glaze results and find their next combination.

- **Feed** sorted by Popular, Rising (votes discounted by age, like Reddit) or New, with a photo or an illustrated test pot for each post.
- **Filters and search** on clay body, glaze brand, specific glaze, color, cone, modifiers (crackle, flux, float, PC and more) and atmosphere. Each option shows how many glazes match, and the whole search lives in the URL so it can be shared.
- **Share a glaze**: a photo is required, and brand, glaze and clay body are picked from lists, plus layers and coats, cone, colors, modifiers and notes. Pieces that mix, marble or layer clays can list up to 4, and show up under each one in the filters. A post can be a finished piece or a test tile.
- **Accounts** with Google or email-link sign-in through Supabase. Browsing and the chat are open to everyone; posting, voting and reporting need an account. Your name in the header opens `/my-glazes`, with everything you've shared and its review status.
- **Edit and delete**: members can change everything on their own posts except the photo, and admins can do it on any post. Votes stay and the post is marked "edited". Adding an off-list glaze or clay sends a published post back to review.
- **Keeping quality high**: a new member's first 2 posts wait in a review queue, as do glazes or clay that aren't on the lists. Members can report a post, and 3 reports hide it until an admin looks. Admins work through it all at `/admin`.
- **Glaze chat with Claude** that searches the library, links glazes in its replies, and can filter the feed for you. Optional: without `ANTHROPIC_API_KEY` the chat is hidden everywhere.

## Run it

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY for the chat
npm run dev                  # http://localhost:3000
```

Without Supabase settings the app runs on 20 built-in sample glazes kept in memory (posts, votes and reports reset on restart), and sign-in is a demo form where you type any name and can tick "admin". Demo sign-in is off in production unless `ALLOW_DEMO_LOGIN=1`. The sample potters, notes and vote counts are made up.

## Go live: Supabase and Vercel

Both have free tiers that cover a small community.

**1. Supabase (database, photos, sign-in)**
1. Create a project at supabase.com.
2. Create the tables: `npx supabase link --project-ref YOUR-REF`, then `npx supabase db push` (preview first with `--dry-run`). Or paste the files in `supabase/migrations/` into the SQL editor, oldest first.
3. Put your keys in `.env.local` (see `.env.example`): the project URL, the **publishable** key (`sb_publishable_...`) as `NEXT_PUBLIC_SUPABASE_ANON_KEY`, and the **secret** key (`sb_secret_...`) as `SUPABASE_SERVICE_ROLE_KEY`. Both keys are under Project Settings > API Keys. Add your own email to `ADMIN_EMAILS`.
4. Sign-in settings live in `supabase/config.jsonc` (site URL, redirect URLs, Google). Email links work out of the box. For Google, create an OAuth client in Google Cloud and set `SUPABASE_AUTH_EXTERNAL_GOOGLE_CLIENT_ID` and `SUPABASE_AUTH_EXTERNAL_GOOGLE_SECRET` before `npx supabase config push`, or paste them into Authentication > Providers > Google. Add `https://YOUR-DOMAIN/auth/callback` to `additional_redirect_urls` (or Authentication > URL Configuration).
5. Optionally load the sample glazes: `npm run seed`, or run `supabase/seed.sql` in the SQL editor (`npm run seed:sql` rebuilds it).

**2. Vercel (hosting)**
1. Push this repo to GitHub, then import it at vercel.com/new.
2. Add the same environment variables as `.env.local`, including `ANTHROPIC_API_KEY`.
3. Deploy, then put the Vercel URL into Supabase's site URL and redirect URLs.

## How it's built

| Part | Where |
|---|---|
| Next.js 15 app router pages | `app/page.tsx`, `app/glaze/[id]/page.tsx` |
| Feed, filters, modals | `components/Feed.tsx` |
| Sorting, filtering, facet counts (unit tested) | `lib/ranking.ts` |
| Data store: Supabase or in-memory sample | `lib/store.ts` |
| Claude chat (Messages API tool runner, `claude-opus-5-5`) | `lib/chat.ts`, `app/api/chat/route.ts` |
| Upload validation, photo checks, shrinking large photos | `lib/validate.ts`, `lib/photo.ts`, `lib/shrinkPhoto.ts`, `app/api/glazes/route.ts` |
| Brand, glaze and clay lists | `lib/catalog.ts` |
| Review and report rules (unit tested) | `lib/moderation.ts` |
| Sign-in | `lib/auth.ts`, `app/login`, `app/auth/callback`, `middleware.ts` |
| Review queue | `app/admin/page.tsx`, `components/AdminQueue.tsx` |

The chat uses three tools that run against the app's own data: `search_glazes`, `get_glaze` and `show_in_feed`. Claude writes glaze ids as `[[g4]]` and the chat turns them into buttons. It runs at low effort to keep replies quick, with server-side refusal fallbacks turned on.

```bash
npm test          # ranking, filters, URL state, moderation and photo checks
npm run typecheck
npm run build
```

## Not built yet

- Automatic screening of uploads with Claude (check the photo shows fired pottery and the details make sense) before they reach the queue.
- Profiles, comments, and saving favourites.
- Rate limits on posting and a way for admins to ban an account.
- Paging. The feed loads up to 500 glazes and filters in the browser.
- Moderation of uploaded photos and text.
