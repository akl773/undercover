# Undercover

Pass-and-play party game: **Civilians**, **Undercover**, and **Mr. White**.

One phone is passed around. Each player sees their secret role/word, then the group describes and votes until someone wins.

## Run

```bash
npm install
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

```bash
npm run build    # static export → out/
npm start        # preview out/
npm run deploy   # build + Cloudflare Pages
```

## Rules

| Role | Word | Goal |
|------|------|------|
| **Civilian** | Shared word A | Eliminate all impostors |
| **Undercover** | Related word B | Survive until impostors ≥ civilians |
| **Mr. White** | None | Bluff; if eliminated, guess word A to solo-win |

1. Deal secrets (pass the phone).
2. Each living player gives a short clue — never the actual word.
3. Vote. Majority eliminates one player (ties = no elimination).
4. If Mr. White is out, they get one guess at the civilian word.
5. Repeat until win conditions hit.

**Wins**

- **Civilians**: no Undercover or Mr. White left
- **Impostors**: remaining civilians ≤ remaining impostors
- **Mr. White alone**: correct word guess when eliminated

3–12 players. English word pairs in `src/lib/game/words.ts`.

## Deploy

Static export to **Cloudflare Pages** (`wrangler.toml` → project `undercover`).

```bash
npm run deploy
```
