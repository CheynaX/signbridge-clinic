# Demo video script — SignBridge Clinic (≤3 min, English)

Record the live link (demo mode) plus, if the live server is up, one real
camera turn. Keep the interpreter disclaimer on screen at the end.

| Time | Screen | Narration |
|---|---|---|
| 0:00 | Header + both panels | "At a clinic counter, a Deaf patient and hearing staff often share no language. Note-writing is slow — and a misread allergy is dangerous. This is SignBridge Clinic." |
| 0:20 | Play guided demo, turn 1–2 | "The patient signs. IRIS 5 recognises it and staff read large captions with a confidence meter. We proved this pipeline live: text to avatar and back through IRIS 5, exact text, 92.96 percent confidence." |
| 0:55 | Turn 3: low confidence, repair loop pauses | "Here confidence drops to 61 percent. Most apps would guess. SignBridge refuses — in medicine, a silent guess can hurt. It asks the patient to confirm: pain, allergy, medicine, or an interpreter." (Tap the allergy card.) "Only the confirmed meaning enters the record." |
| 1:30 | Staff panel: tap phrase, Sign this reply | "Staff reply by typing or one tap. The Avatar API signs it back, always paired with large text." |
| 1:55 | Emergency card tap | "Emergency cards work with no API and no network: chest pain, breathing trouble, drug allergy, pregnancy, interpreter." |
| 2:15 | Visit summary download | "Every confirmed exchange becomes a downloadable visit summary for the patient's record." |
| 2:35 | Footer disclaimer | "SignBridge is a communication aid, not a replacement for a certified interpreter — and it says so, with a one-tap way to request one. The key never touches the browser; demo mode needs no login. Thank you." |

Submission fields are drafted from the README: problem, API integration
(IRIS 5 recognition + Avatar production, repair loop on confidence),
technical verification = this repo + live link.
