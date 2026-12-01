# Legal and accessibility review

Reviewed December 1, 2026, against `main` (commit 6f3c826) plus the open editorial redesign (PR 133).

**This is not legal advice.** It is a checklist written by an AI assistant from reading the code. The policy pages are templates that describe what the code does today. Before you rely on them, have a lawyer review them, ideally one who works with nonprofits or legal tech. Free options in Chicago include law school clinics and pro bono programs for small nonprofits. Nothing here guarantees the site cannot be sued.

## Summary

The site was already in good shape. An earlier pass (PR 77, October 2026) added the privacy, terms, cookie, refund, accessibility, and about pages, a consent step before the chat, and a "not legal advice" disclaimer in the footer. The redesign since then made a few of those pages inaccurate. This pass corrects them, cuts two small pieces of data the site did not need, and removes claims I could not support.

Three things need you, not code. They are at the top of the risk list below:

1. Full copies of other organizations' web pages are published in your public GitHub repository.
2. Anthropic's usage policy treats legal guidance as a high-risk use and, as I understand it, expects a qualified professional to review answers before people see them.
3. A few facts only you can confirm (Railway settings, the contact inbox, your business details).

## What I checked and what I found

| Item | Result |
|---|---|
| Privacy policy | Existed. Updated: it did not mention the "Find help near me" lookup, which sends area, topic, language, and an optional ZIP to the server. |
| Terms of use | Existed and matches the site. No change needed. |
| Cookie policy | Existed. Fixed the service worker cache name (the page said `rwr-v1`, the code uses `rwr-v2`). |
| Cookie consent banner | **Not needed today.** The site sets no cookies and loads no analytics, ads, social widgets, or third-party fonts. It only saves settings you choose (language, dark mode, state, read-aloud) in local storage, plus one session flag for the chat notice. US law has no general cookie consent rule. If you ever add analytics, ads, or embeds, add a consent banner first. |
| Refund policy | Existed. The site takes no payments, so a refund policy is not legally needed. I kept the page because it also warns people about scammers using the site's name, which is useful. |
| Form consent | Exists. The chat shows a notice and an "I agree" checkbox before any question is sent. Tested: it can be completed with a keyboard only. |
| Data collected | Minimal. No accounts, names, emails, or phone numbers. Questions are held in server memory up to one hour and not logged by default. |
| Analytics | No third-party analytics in the browser. The server keeps its own usage log with no question text, IP, or ZIP, unless certain settings are turned on (see "Confirm" below). |
| Third-party embeds | None. Fonts and icons are bundled with the site. No iframes, maps, videos, or social widgets. Links out to other organizations open their sites in a new tab. |
| Fake reviews or testimonials | None found anywhere on the site. |
| Unsupported claims | Removed three: "Most consultations are free", "Most consultations only last 30 minutes", and "CARPLS handles thousands of consumer cases each year", in all five languages where they appeared. Checked and kept: "130+ sources" (135 rows in `data/rights_sources.csv`), "44 organizations" (44 on the Resources page), and "We check these listings regularly" (a daily job does this). |
| Accessibility statement | Fixed two claims that the redesign made false: it mentioned a pause button for a moving banner that no longer exists, and it said "six languages" without saying the Polish version is only partly translated. |
| Business details | Present on the About page and in `frontend/src/lib/siteInfo.ts`: operator name, Chicago location, and email. Please confirm them (see below). |
| Image rights | No photos. The icons are Streamline Core (the SVG files say so) under CC BY 4.0, credited on the About page. Fonts are under the SIL Open Font License. Please confirm you made the logo, favicon, and social preview image yourself. |

## Accessibility testing

- Ran axe-core (WCAG 2.0, 2.1, and 2.2 A and AA rules, plus best practices) on all 14 pages in light and dark mode, on both `main` and the editorial redesign branch, and on the chat page after the consent step.
- Result: no color contrast, alt text, label, or keyboard violations. The one remaining best-practice note was a sidebar box (`<aside>`) nested inside the main content on the topic pages. I changed those four to plain sections. The same note on the home page goes away when the redesign merges.
- Keyboard: tabbed through the home, chat, resources, and deadline pages. Every link, button, and field was reachable, and each one showed a visible focus outline. No keyboard traps.
- All images and icons either have alt text or are marked decorative. Icon-only buttons (microphone, dark mode, read aloud) have spoken labels.
- Automated checks catch roughly a third to a half of real accessibility problems. A test with real screen reader users, especially older adults, would be the best next step.

## Code changes in this PR

- `frontend/src/pages/Privacy.tsx`: describe the "Find help near me" lookup, the server log setting, and what a shared link contains.
- `frontend/src/pages/Cookies.tsx`: correct cache name.
- `frontend/src/pages/Accessibility.tsx`: remove the banner claim, describe the languages accurately.
- `frontend/src/pages/Chat.tsx`: "Copy link" no longer puts your ZIP code in the shared link.
- `railway.toml`, `nixpacks.toml`: start the server with `--no-access-log`, so client IP addresses and request addresses (including ZIP codes) are not written to the Railway logs. The usage log and rate limiting are unaffected. If you ever need access logs to debug, turn them on briefly and remember the privacy policy says they are off.
- `frontend/src/lib/translations.tsx`, `frontend/src/pages/Money.tsx`: remove the unsupported claims above.
- Housing, Money, Repairs, Benefits pages: `<aside>` to `<section>` for the featured referral box.
- `data/raw/NOTICE.md` and `README.md`: state that the copied source files are not covered by the MIT License.
- `frontend/src/lib/siteInfo.ts`: "Last updated" date on the policy pages is now December 1, 2026.

## Please confirm (only you can check these)

1. **Railway settings.** In the Railway dashboard, make sure `ANALYTICS_LOG_QUESTIONS`, `QUESTION_GAP_LOG`, and `ANALYTICS_HASH_IP` are not set (or are `0`). The privacy policy promises question text and IP addresses are not logged. If any of these is on, either turn it off or the policy must be updated.
2. **Contact inbox.** The policies promise replies at hello@rightswithinreach.org. Make sure that address receives mail and that you check it.
3. **Business details.** The site says it is operated by La'Tahvia Williams in Chicago, Illinois. Is that still right, and is there an LLC, nonprofit, or fiscal sponsor? A street address is not required for a free site, so I did not add one.
4. **Not a lawyer.** The terms say the operator is not an attorney. Please confirm.
5. **Logo and images.** Confirm you created the logo, favicon, and social image, or have the right to use them.

## Legal risks to know about (Illinois and US)

Ordered from most to least important, in my judgment. Each one is a risk to discuss with a lawyer, not a conclusion.

### 1. Copies of other organizations' pages in your public repository (copyright)

`data/raw/` holds about 240 files, including full copies of Illinois Legal Aid Online articles and other publishers' pages, in a public GitHub repo. Using them privately to power search and quoting short passages with links is much easier to defend than publishing complete copies for anyone to download. I added a notice saying these files are not under your MIT License, but a notice does not grant you permission to republish them.

Options, from simplest: make the repository private (the site and Railway build keep working), or ask Illinois Legal Aid Online and other publishers for written permission, or stop committing the raw files and fetch them at build time instead. Deleting the folder now would not remove copies from the git history. This is a decision for you, so I did not change it.

### 2. Anthropic's usage policy for legal guidance

As I understand Anthropic's Usage Policy, legal guidance is a "high-risk use case." For consumer-facing tools in those areas it asks for a qualified professional to review AI output before it reaches people, and for clear disclosure that AI is involved. The site discloses AI well, but no lawyer reviews answers before they appear, and the terms say so. Please read the current policy at anthropic.com/legal/aup and decide how to handle this, for example by asking Anthropic directly, adding a review process, or partnering with a legal aid organization or law school clinic. Breaking the policy could get your API access suspended.

### 3. Unauthorized practice of law (Illinois)

Illinois prohibits practicing law without a license (Attorney Act, 705 ILCS 205/1). General legal information is allowed. The risk is an AI chat that applies the law to someone's specific facts and tells them what to do. The site already does most of what reduces this risk: clear "information, not advice" notices, a consent step, refusing out-of-scope topics like criminal, immigration, and family law, and sending people to legal aid. To lower it further, keep answers general ("tenants in Illinois generally have the right to...") instead of personal ("you should..."), and test the eval set for advice-like wording. A partnership with a legal aid organization or law school would also help.

### 4. Wrong answers and reliance

If someone relies on a wrong answer and loses housing or benefits, they could try to sue. The terms disclaim warranties, cap liability at $50, and tell people to confirm with a lawyer. Courts do not always enforce these limits, especially against consumers who never clicked "I agree." The chat consent checkbox helps for the chat. Consider operating through an LLC or a nonprofit fiscal sponsor so you are not personally on the hook, and ask about general liability or errors and omissions insurance. Note that Section 230 may not protect content your own AI writes; courts have not settled that.

### 5. Accessibility lawsuits (ADA Title III)

Website accessibility suits are common, including in Illinois federal courts. Whether a free, noncommercial site run by an individual is covered is unclear. The work done here (WCAG 2.1 AA target, testing, and an accessibility statement with a contact) is the best protection. Keep re-testing after each redesign.

### 6. Privacy laws

- **California (CalOPPA):** requires a conspicuously linked privacy policy if you collect personal information from California residents. The site offers California and has one. Covered.
- **CCPA and other state privacy laws (including Texas and New York):** generally apply to for-profit businesses above revenue or data-volume thresholds. A free, noncommercial project is very likely not covered. Re-check if you start a company, take money, or grow a lot.
- **Illinois:** As far as I know Illinois has no comprehensive consumer privacy law. Its biometric law (BIPA) does not apply because voice input is handled by the browser and the site never receives audio. Keep it that way. Illinois' data breach law (PIPA, 815 ILCS 530) would apply if you held personal information and it leaked; holding almost none is the best defense. Please have a lawyer check for any new Illinois privacy laws passed in 2026.
- **Children (COPPA):** the site is not aimed at children under 13 and collects no names or contact details. Low risk.

### 7. Implied endorsement and trademarks

The site names real organizations and the University of Chicago. The footer and About page already say the site is not affiliated with or endorsed by them. Keep that wording. Some featured-box descriptions make specific claims about other organizations (for example that Habitat for Humanity is "the official administrator" of a program, or that ILAO "will connect you" with an attorney). I could not verify these without browsing their sites. Please spot-check them, or soften them to "can help" wording.

### 8. Shared links and sensitive topics

A shared answer link contains the question text. People sometimes type private details despite the warning. The privacy policy discloses this, and ZIP codes are now left out. If you want to go further, the share link could carry only the topic and not the question.

## Things that are fine as they are

- No cookie banner is required (see the table above).
- No refund policy is legally required, since nothing is sold.
- The governing law and venue (Illinois, Cook County) fit where you are.
- The terms, privacy, and cookie pages are linked from every page footer and from the chat consent step.
