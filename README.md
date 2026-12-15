# GlazeDojo

A place for potters to share glaze results and find their next combination.

- **Feed** sorted by Popular, Rising (votes discounted by age, like Reddit) or New, with a photo or an illustrated test pot for each post.
- **Filters and search** on clay body, glaze brand, specific glaze, color, cone, modifiers (crackle, flux, float, PC and more) and atmosphere. Each option shows how many glazes match, and the whole search lives in the URL so it can be shared.
- **Share a glaze**: layers (bottom coat first), clay, cone, modifiers, colors, notes and a photo. A post can be a finished piece or a test tile.
- **Glaze chat with Claude** that searches the library, links glazes in its replies, and can filter the feed for you.

## Run it

```bash
npm install
cp .env.example .env.local   # add ANTHROPIC_API_KEY for the chat
npm run dev                  # http://localhost:3000
```

Without Supabase settings the app runs on 20 built-in sample glazes kept in memory (posts and votes reset on restart). The sample potters, notes and vote counts are made up.

### Keep real data with Supabase

1. Create a Supabase project.
2. Run `supabase/migrations/0001_init.sql` in its SQL editor (or `supabase db push`). This creates the `glazes` and `votes` tables and a public `glaze-photos` storage bucket.
3. Put `NEXT_PUBLIC_SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` in `.env.local`.
4. Optionally load the sample glazes: `npm run seed`.

## How it's built

| Part | Where |
|---|---|
| Next.js 15 app router pages | `app/page.tsx`, `app/glaze/[id]/page.tsx` |
| Feed, filters, modals | `components/Feed.tsx` |
| Sorting, filtering, facet counts (unit tested) | `lib/ranking.ts` |
| Data store: Supabase or in-memory sample | `lib/store.ts` |
| Claude chat (Messages API tool runner, `claude-opus-5-5`) | `lib/chat.ts`, `app/api/chat/route.ts` |
| Upload validation | `lib/validate.ts`, `app/api/glazes/route.ts` |

The chat uses three tools that run against the app's own data: `search_glazes`, `get_glaze` and `show_in_feed`. Claude writes glaze ids as `[[g4]]` and the chat turns them into buttons. It runs at low effort to keep replies quick, with server-side refusal fallbacks turned on.

```bash
npm test          # ranking, filters and URL state
npm run typecheck
npm run build
```

## Not built yet

- Accounts. Votes use an anonymous cookie, and the poster's name is typed in.
- Comments, saving favourites, and editing or deleting posts.
- Paging. The feed loads up to 500 glazes and filters in the browser.
- Moderation of uploaded photos and text.
