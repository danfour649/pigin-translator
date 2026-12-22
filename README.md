# Pigin

Pigin translates English into Nigerian Pidgin (Naijá) and Yorùbá at the same time. Type or dictate the English once, then play either result. The site itself can be read in English, Naijá or Yorùbá.

Translation runs on the server. Microphone audio never goes to Pigin. Listening and speaking use the browser Web Speech API.

## Stack

- Next.js App Router, TypeScript, Tailwind CSS
- [Vercel AI SDK](https://ai-sdk.dev) for translation
- Web Speech API for speech-to-text and text-to-speech

## Design

The page is laid out as the Nigerian flag. English goes in the white band, and Naijá and Yorùbá come back in the green bands on either side. On a phone the bands stack, English first.

- **Eagle** (`lib/eagle.ts`, `components/brand.tsx`): an original drawing that takes its stance from the Super Eagles crest, with arched wings and the head turned to the right. It stands on a dùndún, the talking drum, where the crest has a football. It is not the crest, which belongs to the Nigeria Football Federation. `app/icon.svg`, `app/apple-icon.png` and the home screen icons in `public/` use the head and shoulders alone, which hold up at small sizes.
- **Cloth** (`public/adire.svg`): an adire-inspired repeat, used as a CSS mask through the `.adire` class so it takes any colour.
- **Type**: Ojuju for display and Radio Canada for text. Both stack a dot below and a tone mark on one letter (ẹ́, ọ̀). Many fonts do not, so check a line of Yorùbá before changing either.
- **Colour**: tokens for both themes are at the top of `app/globals.css`. `lib/theme.test.ts` checks that words stay readable on every surface.
- **Dark mode** (`lib/theme.ts`): the green bands stay, a step deeper, and the white of the page turns to a green close to black, with white words. It follows the visitor's device until they press the switch in the header. The choice is kept in their browser.

The layout responds to its container rather than the window, so `/embed` adapts to the width of the frame it is placed in. A site that embeds it needs `allow="microphone"` on the frame for visitors to speak their English. Side by side, the bands share two grid rows (`.flag-rows` in `app/globals.css`), which keeps Translate on the first screen whatever opens under a translation.

## Site language

The menu in the header sets the language the site is read in. It does not change what is translated.

- **Text** is in `lib/i18n`: `en.ts`, `pcm.ts` (Naijá) and `yo.ts` (Yorùbá), in the same order. A line missing from one of them fails the build. `lib/i18n.test.ts` catches the rest, such as help text that calls a button by its old name.
- **Review**: a machine wrote the Naijá and Yorùbá, and only some of the Yorùbá terms were checked against published text. Have a fluent speaker read both files.
- **Addresses**: each page is built once per language, at `/`, `/pcm` and `/yo`, and the same for `/embed`. A choice is kept in a `pigin-lang` cookie, and `/` opens in that language from then on (`next.config.ts`). An address with no page says so in all three (`app/global-not-found.tsx`).
- **Switching** changes the text in place, so what the visitor has typed, translated and recorded stays. A message kept in state is a function of the text (`Notice` in `lib/i18n/en.ts`), so it changes too.

What the AI Gateway itself says about a failure, and the note about a missing credential, stay in English.

## Run locally

Requires Node.js 20 or newer.

```bash
npm install
cp .env.example .env.local
npm run dev
```

Open [http://localhost:3000](http://localhost:3000).

Set an AI Gateway credential in `.env.local`: `AI_GATEWAY_API_KEY` or `VERCEL_OIDC_TOKEN`. On Vercel the deployment’s OIDC token is enough.

The page has a model selector. Both Naijá and Yorùbá use the model you pick, and Pigin calls only that model. If the gateway rejects it, the page shows that failure and does not try a different model.

- **GPT-6 Astra** (`openai/gpt-6-astra`) — flagship, paid, and the default. It spends AI Gateway credits.
- **GPT-6.1 Sol** (`openai/gpt-6.1-sol`) — newer, faster, cheaper. Paid; it spends AI Gateway credits.
- **GPT-5.4** (`openai/gpt-5.4`) — paid. It spends AI Gateway credits.
- **Gemini 2.5 Flash Lite** (`google/gemini-2.5-flash-lite`) — free.
- **Gemini 3.1 Flash Lite** (`google/gemini-3.1-flash-lite`)

Do not prefix any of these with `NEXT_PUBLIC_`. They are read only in the server route `app/api/translate/route.ts`.

### AI Gateway without a long-lived key

This is the setup to use on Vercel, and it also works locally:

```bash
npm i -g vercel
vercel link
vercel env pull .env.local
npm run dev
```

`vercel env pull` writes a short-lived `VERCEL_OIDC_TOKEN` (about 12 hours). Pull again when it expires, or run `vercel dev`, which refreshes it. Enable [AI Gateway](https://vercel.com/docs/ai-gateway) for the linked project first.

You can instead create an AI Gateway API key in the Vercel dashboard and set `AI_GATEWAY_API_KEY`. A gateway key takes precedence over OIDC.

Gateway requests use the model selected on the page. The default is `openai/gpt-6-astra`.

## Deploy on Vercel

```bash
vercel
```

Or import the GitHub repository in the Vercel dashboard.

Preferred production setup: enable AI Gateway for the project and **do not** put an API key in the repository or in the Vercel env dashboard. Deployments receive an OIDC token automatically, and Pigin uses it because `VERCEL=1`.

If the project does not use AI Gateway, set one of `AI_GATEWAY_API_KEY`, `OPENAI_API_KEY`, or `ANTHROPIC_API_KEY` in the project’s environment variables. Leave them out of git.

Vercel Web Analytics is on. It records page views of the home page only (visitors, countries, and referrers), and a change of site language counts as one. Translation text, speech, bookmarks, and corrections are not sent.

## Browser speech

| Browser | Listen (English) | Speak |
| --- | --- | --- |
| Chrome, Edge | Yes. Recognition is provided by the browser and may use that vendor’s cloud service. Pigin’s server does not receive the audio. | Yes |
| Safari (macOS) | Often unavailable | Yes |
| Firefox | Partial or unavailable, depending on version | Yes, with the installed OS voices |
| iOS browsers | Usually unavailable | Limited |

The microphone listens for English (`en-US`), which is the source language.

When Azure Speech is not configured, playback asks the OS for a matching voice:

- **Naijá** prefers `en-NG` or a voice whose name mentions Nigeria. There is no standard Naijá voice, so a general English voice is the usual fallback. The words are still Naijá; the accent may not be.
- **Yorùbá** prefers a `yo` voice. Almost no desktop browser ships one. Without it, Pigin still speaks, shows a warning, and the tones will be wrong.

Voices load asynchronously. The first Speak click waits briefly for the browser’s voice list.

## Optional cloud voices

Speak can use a cloud voice per language. The browser plays the MP3 from an audio element on the page, and sets the audio session to `playback` so an iPhone still speaks when the ringer is silent. The card names that voice only after playback has started. Keys stay on the server and must not use a `NEXT_PUBLIC_` prefix.

| Language | Provider | Voice | Env |
| --- | --- | --- | --- |
| Naijá | Azure Speech | `en-NG-EzinneNeural` | `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` |
| Yorùbá | [Spitch](https://docs.spitch.app/features/speech) | `sade` | `SPITCH_API_KEY` |

`en-NG-EzinneNeural` is the current female English (Nigeria) neural voice in [Azure’s language and voice list](https://learn.microsoft.com/en-us/azure/ai-services/speech-service/language-support). Yorùbá does not call Azure. Spitch’s Yoruba voices are `sade` and `funmi` (feminine) and `segun` and `femi` (masculine); Pigin uses `sade`. If that language’s provider is unset or returns an error, Speak uses the browser voice and the existing warning. If the MP3 arrives but playback does not start, Speak says so and does not switch to the browser voice. The recording can still be downloaded.

### Configure Azure

1. In the Azure portal, create a Speech resource. The F0 free tier is enough for this app: about 500,000 neural characters per month.
2. On the resource’s Keys and Endpoint page, copy **Key 1** and the **region** (for example `eastus`).
3. Locally, put them in `.env.local`:

```bash
AZURE_SPEECH_KEY=your-speech-key
AZURE_SPEECH_REGION=eastus
```

4. On Vercel, open the project → Settings → Environment Variables. Add `AZURE_SPEECH_KEY` and `AZURE_SPEECH_REGION` for Production (and Preview, if you want it there). Redeploy. Do not mark them as exposed to the browser.

### Configure Spitch

Yorùbá Speak calls `POST https://api.spitch.app/v1/speech` with `language` `yo`, `voice` `sade`, and `format` `mp3`. Set `SPITCH_API_KEY` in `.env.local` or as a sensitive Vercel env for Production, Preview, and Development. Do not expose it to the browser.

`GET /api/speak` returns `{ "configured": true }` or `false`, which providers are set (`providers.naija` is `azure` or `null`, `providers.yoruba` is `spitch` or `null`), and the voice names. It does not return either key. `POST /api/speak` with `{ "text", "language" }` returns `audio/mpeg` when that language’s provider is configured and the request is allowed. `language` is `naija` or `yoruba`, and `text` has the same 4000-character cap as translation.

When that cloud voice plays, the page keeps the same MP3. Download saves `pigin-naija.mp3` or `pigin-yoruba.mp3`. On a phone that can share files, Share opens the system share sheet so the MP3 can be attached in WhatsApp or Messages. Pigin does not send the message itself. If Speak falls back to the browser voice, there is no audio file and no download.

`POST /api/speak` only calls Spitch or Azure for this site, and only inside a small budget. The site check uses the `Origin` header, or `Referer` when `Origin` is absent. Allowed hosts are `pigin.ca`, `www.pigin.ca`, `pigin-translator.vercel.app`, the deployment’s `VERCEL_URL`, `VERCEL_BRANCH_URL`, and `VERCEL_PROJECT_PRODUCTION_URL`, plus `localhost` / `127.0.0.1` / `::1` when `VERCEL` is unset. That header check is not a lock: a non-browser client can forge it. A request with no `Origin` or `Referer`, or from any other host, gets `403` and does not call Spitch or Azure.

Each allowed request is then added to a list in Vercel Runtime Cache (process memory off Vercel) before either provider is called. A read from that cache can be two seconds old, and a burst of requests runs on many servers at once, so the route merges several copies and checks that its own entry was kept. Spitch text counts against the same character budget as Azure. The cache is per region and can evict entries, so the numbers are a cap, not a perfect ledger. One visitor, taken from `x-real-ip` or otherwise `x-forwarded-for`, may make 30 requests per 10 minutes, 60 requests per 24 hours, and 16,000 characters per 24 hours. Everyone sharing that region and deployment environment may make 160 requests and 30,000 characters per 24 hours. Past either cap the route returns `429` and does not call either provider. It also returns `429` when its own entry never shows up, so that a broken cache cannot spend money. After a `403`, a `429` or a provider error, Speak falls back to the browser voice, and the page says so when the limit was the reason. Word by word needs the cloud voice and makes one request per word, so it stops with a message instead.

## Scripts

```bash
npm run dev    # local dev server
npm run build  # production build
npm run start  # serve the production build
npm run lint   # eslint
```

## API

`POST /api/translate`

```json
{ "text": "Good morning", "language": "naija", "model": "openai/gpt-5.4" }
```

`language` is `naija` or `yoruba`. `model` is one of `openai/gpt-6-astra`, `openai/gpt-6.1-sol`, `openai/gpt-5.4`, `google/gemini-2.5-flash-lite`, or `google/gemini-3.1-flash-lite`. If `model` is omitted, `openai/gpt-6-astra` is used. `text` is required and capped at 4000 characters. The page sends two of these requests, one for each language, and shows each translation as soon as it arrives. A gateway rejection is returned as `error` and shown in that language’s band, with a button to try that language again. When the model is what failed, `reason` (`rejected`, `failed` or `empty`), `model` and `detail` say the same in parts, so the page can word it in the language of the site.

One visitor may make 120 of these requests and send 60,000 characters per 24 hours, which on the page is 60 translations. Past either cap the route returns `429` with the `reason` `limited`, without calling the model, and the page says so in the same place. Requests are counted the way the ones for speech are, on a separate list, so people who share an internet address share the limit. There is one difference: when a request’s own entry never shows up, it is allowed, so that a broken cache does not stop the translator.

Bookmarks and corrections are stored in the browser’s `localStorage`. They stay after a refresh, and saving one sends nothing. Where the browser blocks storage, the rest of the page still works, Save is switched off, and the list says why. Opening one puts its text back in the bands, corrected if there is a correction. From there Speak sends it to the voice provider, and Try again sends the English to the translation model when a language was missing.

```json
{
  "translation": "Gud mọnin",
  "language": "naija",
  "provider": "ai-gateway",
  "model": "openai/gpt-5.4"
}
```

`provider` is `ai-gateway`, `openai`, or `anthropic`.

`GET /api/translate` reports whether a credential is configured. It does not echo secrets.

`POST /api/speak` returns `audio/mpeg` when that language’s cloud voice is configured and the request is within the site and rate limits above, `403` or `429` when it is not, and `503` when that language has no cloud voice. Yorùbá audio is Spitch; Naijá audio is Azure. `GET /api/speak` reports which providers are configured without returning either key.

## Provider safety filter

On 2026-10-04 (Halifax), production `openai/gpt-5.4` on pigin-translator.vercel.app was tested with the same sexually explicit English statement. Four calls each went to `POST /api/translate` for Naijá and for Yorùbá. Every call returned HTTP 200.

Naijá refused 3 of 4 times. Those refusals were Nigerian Pidgin variants of “I can’t help translate sexually explicit content” and suggested rewriting the line as romantic or respectful. Yorùbá refused 0 of 4 times and returned a translation each time.

A non-sexual control, “come downstairs so we can have breakfast,” translated in both languages.

The split is OpenAI’s safety filter. It catches the English-shaped Pidgin call and misses the Yorùbá call. It is not a bug in the Naijá route.

## Plan for the Yorùbá generator

[Plan: improving the English-to-Yorùbá generator](docs/yoruba-translation-plan.md) records the open sources, the license limits, what not to scrape, and the fine-tune work that is still undone. It does not change the app.
