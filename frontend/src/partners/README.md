# Partner portals

A partner portal is an agency's own branded version of Rights Within Reach at
`https://www.rightswithinreach.org/p/<slug>/`. Every page, link, and the chat work
inside it, with the partner's name, colors and topics.

## How it works

- `main.tsx` checks the address. If it starts with `/p/<slug>/` and the slug is in
  `PARTNERS`, the router runs with that prefix as its base, so existing links such
  as `/housing` become `/p/<slug>/housing` without any page changes.
- `PartnerContext.tsx` swaps the site's color variables (light mode: header,
  headings, buttons, links; dark mode: buttons only, so contrast stays safe).
- `context.ts` exposes `usePartner()`. It is used by the header and footer (name and
  "Powered by"), the home route (`PartnerHome`), and the chat's topic step.
- Nothing is stored in the browser. The partner comes only from the address.

## Add a partner (about 15 minutes)

1. Copy the `chicago-tenant-help` entry in `index.ts` and change:
   - `slug` (lowercase letters, numbers and dashes)
   - `name`, `tagline` (English required; other languages go through review)
   - `subjects` (any of `housing`, `money`, `repairs`, `benefits`)
   - `colors`: `chrome` and `accent` must have at least 4.5:1 contrast with
     `#FFFDF9`. Check at https://webaim.org/resources/contrastchecker/
   - `smsKeyword` (optional)
2. For the text line, add the same keyword (lowercase) to `PARTNERS` in
   `backend/api/sms_content.py` with the same `name` and `subjects`.
3. Run `npm run build` and `npm run lint`, then open `/p/<slug>/` locally.
4. Run the accessibility check on the new portal (see the project plan).
5. Deploy. Vercel's rewrite in `vercel.json` already sends `/p/...` to the app.

Only use a real organization's name or logo with its written permission.
