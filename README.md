# SignBridge Clinic

**A two-way communication desk for Deaf patients and hearing staff** — sign to
caption, type to signing avatar, with a repair loop that never silently guesses
in a medical setting.

Built solo by **BosBa0** (Indonesia) for the Sign-Speak **IRIS 5 Hackathon**.

▶ **Live demo (no login):** [cheynax.github.io/signbridge-clinic](https://cheynax.github.io/signbridge-clinic/)

**Try it in 1 minute:** open the demo, pick a clinic scenario, sign or tap a phrase on the patient side and watch the caption appear for staff; then type a reply on the staff side and see the signing avatar answer. When the system is unsure, it asks instead of guessing — that repair loop is the point.

## The problem

At a clinic or public-service counter, a Deaf patient and hearing staff often
share no language and no interpreter is on hand. Writing notes back and forth
is slow, and a misread symptom or drug allergy is dangerous. Most sign-AI demos
show one direction and hide their uncertainty. At a care desk, hidden
uncertainty is exactly what hurts people.

## What it does

1. **Patient signs → staff reads.** Camera or clip signing is recognised by
   Sign-Speak **IRIS 5** (`iris.5.view`) and shown as large captions with a
   confidence meter.
2. **Repair loop (the core idea).** Below 70% confidence the app refuses to
   guess: it asks the patient to confirm from large clarification cards
   (pain / allergy / medicine / interpreter) or sign again. Only confirmed
   exchanges enter the visit record.
3. **Staff types → avatar signs back.** Replies are produced by the Sign-Speak
   **Avatar API** (`slg.3.md`) and always paired with large text, plus one-tap
   common clinic phrases.
4. **Emergency one-tap cards** — chest pain, trouble breathing, drug allergy,
   pregnancy, interpreter request — work with no API, no network, no login.
5. **Visit summary** — download or print the confirmed exchanges for the
   patient's record.

SignBridge Clinic is a communication aid, **not a replacement for a certified
sign-language interpreter** — stated in the UI, with a one-tap card to request
one.

## Proven live, not mocked

A full round-trip was run against the real Sign-Speak API on 22 Dec 2026:

- Text *"I have had a fever since yesterday."* → signing-avatar video
  (`slg.3.md`, 2.3s)
- That video → recognised back by **IRIS 5** (`iris.5.view`) → text returned
  **exactly**, confidence **0.9296**, segment 0.3–2.133s

The public live link runs in **demo mode** (guided 4-turn clinic visit,
including a deliberate low-confidence turn that fires the repair loop) so it
works for every judge with no login and no key in the browser. Live mode is
the same page served by `server.mjs`, which holds the API key server-side.

## Run it

Demo only — open `index.html`, or serve the folder with any static host.

Live mode (Node 18+, zero dependencies):

```bash
SIGN_SPEAK_API_KEY=<your key> node server.mjs
# http://localhost:8787  (PORT env optional)
```

| Endpoint | In | Out | Upstream |
|---|---|---|---|
| `POST /api/recognize` | video bytes + `X-Mime-Type` header | `{ text, confidence }` | `POST api.sign-speak.com/v1/sign/translations`, model `iris.5.view` |
| `POST /api/produce` | `{ text }` | `{ videoUrl, durationSec }` | `POST api.sign-speak.com/v1/sign/generations`, model `slg.3.md` |
| `GET /api/health` | — | `{ ok, liveKey, mode }` | — |

Translation/generation are background jobs upstream (202 + poll); the proxy
polls to completion and returns one clean response to the browser.

## Security & honesty notes

- The secret key exists **only** in the server process environment. It is
  never in this repo, never in the frontend, never logged, and upstream error
  detail is never forwarded to the browser.
- Clip size and reply length are capped server-side.
- In demo mode nothing leaves the page. In live mode a clip is sent only when
  the user presses camera/upload.
- Low-confidence recognitions are labelled, paused, and kept out of the visit
  record until the patient confirms the meaning.

## Accessibility

Large captions, high contrast, 48px+ tap targets, full keyboard path, visible
focus, `aria-live` captions, larger-text toggle, reduced-motion respect,
printable summary. One screen, two directions, no account.

## Status

Hackathon build window 24–30 Dec 2026; submission target 30 Dec 2026
(deadline 31 Dec 2026 23:59 ET). Demo video and final submission are tracked
in `docs/DEMO-SCRIPT.md`.

---

**More from Bos Bao (BosBa0)** — indie builder from Kediri, Indonesia:
[GitHub profile](https://github.com/CheynaX) ·
[SignBridge Clinic](https://github.com/CheynaX/signbridge-clinic) ·
[SIAGA](https://github.com/CheynaX/siaga-agentic-web) ·
[OrbitGuard](https://github.com/CheynaX/orbitguard-stellar) ·
[Sweep or Sleep](https://github.com/CheynaX/sweep-or-sleep) ·
[Firecrawl Early Radar](https://github.com/CheynaX/firecrawl-early-radar) ·
[SafeSwap Check](https://github.com/CheynaX/safeswap-check) ·
[dev.to @bosba0](https://dev.to/bosba0)
