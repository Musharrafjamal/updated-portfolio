# Musharraf Jamal's portfolio

An editorial portfolio built with the existing Next.js 14, React 18, and Tailwind 3 stack. The redesign is published from `main`. The previous portfolio is preserved on the local and remote branch `codex/backup-main-2026-10-01` (commit `59ad014`).

## Local preview

```sh
npm ci
npm run dev
```

Open http://localhost:3030. For a production preview, run `npm run build` followed by `npm start` (also port 3030).

## Design and motion

The page combines Manrope with Instrument Serif, warm ivory surfaces, ink typography, and a lime accent. Four animated keycaps link to Work, About, Contact, and the résumé. The résumé key opens `public/resume.pdf`. The footer uses the same keyboard controls for social profiles. Lenis smooths wheel scrolling while retaining native touch scrolling.

Tapping Work fans out the project prints as the gallery scrolls into place. About expands the lime asterisk and Contact folds the page into the sealed envelope. Back to top lifts the footer’s perforated paper and brings the hero keys back in sequence. The longer jumps happen while the page is covered. Keyboard navigation and reduced motion skip these effects. A new gesture or Escape interrupts a transition.

On phones the work history tickets slide into place with turning portraits. Each turn runs independently of scrolling and resets only when its ticket is fully below the viewport. Each ticket expands to show highlights and tools. On larger screens the badge follows the active role. The contact envelope opens as its center reaches 65% of the viewport height, with an immediate reveal for keyboard focus or reduced motion.

The Work section and `/projects` share a gallery of five overlapping prints. Select a side print, drag horizontally, swipe or use the arrow keys to change projects. Vertical scrolling stays free.

The center print, title and View project button reveal project notes and a product or repository link within the gallery. Select the print again, use Back to gallery or press Escape to return. Revizer plays muted when selected and visible. The same player stays in place through the reveal. Reduced motion skips the transitions and waits for manual playback.

## Sharing

The homepage and `/projects` use the same Open Graph and Twitter large-image card from `lib/site.ts`. The banner at `public/musharraf-jamal-social-v7.jpg` is a 1200×630 JPEG (192 KiB). The original hero portrait extends past the edge of a tilted photo print beside a red brush signature. Its versioned URL avoids reusing the old image cache. After deployment, platforms may still cache the page metadata until they crawl it again.

The Vercel project `portfolio` serves `musharrafjamal.com` from its Production environment. `www.musharrafjamal.com` permanently redirects to the root address with HTTP 308. Cloudflare manages DNS with automatic TTL and DNS-only CNAME records for `@` and `www`, both targeting `1979cc5bbdd0f08c.vercel-dns-017.com`. Cloudflare flattens the root CNAME; Vercel manages HTTPS certificates. The robots file and sitemap use the same root domain.

## Where to edit

- `components/portfolio/Portfolio.tsx` assembles the homepage sections.
- `components/portfolio/ProjectGallery.tsx`, `useProjectFan.ts` and `project-gallery.css` control the gallery and inline project notes.
- `components/portfolio/KeyboardHero.tsx` and `SiteFooter.tsx` share the pressable links in `NavigationKey.tsx` and `keycap.css`.
- `components/portfolio/ExperienceSection.tsx` and `experience.css` define the responsive work history.
- `components/portfolio/ProjectFilm.tsx`: Revizer playback and visibility behavior.
- `app/layout.tsx`: domain, page metadata and social previews.
- `lib/site.ts`, `app/robots.ts`, and `app/sitemap.ts`: shared site identity and crawl URLs.
- `components/portfolio/portfolio-data.ts`: curated project presentation.
- `components/portfolio/TechStack.tsx`: tool groups and brand marks.
- `components/work/data.ts`: project facts, roles, technology, and destination URLs.
- `components/portfolio/usePortfolioMotion.ts`: GSAP/Lenis behavior and cleanup.
- `components/portfolio/sectionNavigation.ts` and `section-navigation.css` handle the hero and footer transitions.
- `app/globals.css`: responsive page design and interaction states.
- `components/portfolio/ContactSection.tsx` and `contact.css`: contact experience.

The contact form validates input on the client and server and uses the existing Gmail SMTP action. It stays visible and retains your message if delivery fails.

## Contact email

Set the server-only `EMAIL_USER` and `EMAIL_PASS` variables in `.env.local` or your deployment environment. `.env.example` documents both keys. The local setup file has the public owner address filled in and leaves the password blank.

`EMAIL_PASS` must be a Google App Password for the account in `EMAIL_USER`. Eligible accounts require 2-Step Verification; follow [Google’s App Password instructions](https://support.google.com/accounts/answer/185833?hl=en). Enter the password privately in the local file or hosting provider’s secret settings. Restart the local Next.js server after changing `.env.local`; update/restart the deployment when changing hosted settings. Never put these credentials in a `NEXT_PUBLIC_` variable.

Without credentials, the form reports that email delivery is not connected and offers **Open email draft**, preserving the entered email and message in a draft addressed to `musharrafjamal08@gmail.com`. Opening a draft does not send it or show a success confirmation. The form only confirms success after SMTP accepts the message.

Input validation, configuration failures, delivery failures, and draft generation were verified with mocked transport. No external message was sent.

## Artwork

Five product covers are stored in `public/projects/`. The hero uses `public/images/musharraf-street.webp`. Work history pairs each role with a different photograph and renders the badges in 3D when WebGL is available.

The built-in image generation tool created the artwork. Prompts and source notes are preserved in:

- `output/imagegen/prompts.md`
- `output/imagegen/secondary-prompts.md`
- `output/imagegen/portrait-prompt.md`
- `output/imagegen/greenloom-v2-prompt.md` (cleaner replacement Greenloom cover)
- `output/imagegen/greenloom-v3-prompt.md` (current cube logo and audit-trail presentation)
- `output/imagegen/musharraf-jamal-social-prompt.md` (original personal identity banner)
- `output/imagegen/musharraf-jamal-social-v4-prompt.md` (dark photographic banner)
- `output/imagegen/musharraf-jamal-social-v5-prompt.md` (brush lettering poster)
- `output/imagegen/musharraf-jamal-social-v6-prompt.md` (portrait and olive wordmark)
- `output/imagegen/musharraf-jamal-social-v7-prompt.md` (current photo print and signature)

Project research corrected Greenloom's current payment-reconciliation positioning and visual identity from its [live website](https://greenloom.ai/en), Snaplock's documented PostgreSQL/MongoDB backup support, and Revizer's stack using the existing résumé.

## Performance and loading

- The hero portrait, gallery covers and mobile experience photos use responsive `next/image` sizes. Next negotiates AVIF/WebP and caches the generated variants. The desktop badge keeps the original portraits for its texture.
- The Revizer film has a 4.3 MB 1080p/60 fps desktop version and a 2.5 MB 720p/30 fps mobile version, both with stereo audio, H.264/AAC, and fast-start metadata. Versioned URLs have immutable cache headers and support HTTP range streaming. The original source remains for compatibility.
- The film loads on entering view or pressing Play. Phones and browsers reporting Data Saver or a 2G/3G connection use the mobile version. Playback pauses when the film leaves view or the page is hidden.
- Motion code loads separately from the initial page bundle. Touch devices use native scrolling. The tech stack moves its surfaces with direct transforms, and the mobile tool lists move as groups. A resize observer remeasures the page when its layout changes, so loading icons does not refresh every scroll animation.
- The form keeps its draft after network errors, detects offline submission, disables duplicate sends, and provides feedback after eight seconds of waiting. A network timeout never creates a false delivery confirmation.
- Original unused artwork and prior social banners remain available for compatibility and are not referenced by the current page.

## Checks

```sh
npx tsc --noEmit
npm run lint
npm run build
```

Browser verification covers desktop/mobile layouts, full-cover visibility and stationary hover, video autoplay/pause/resume, project modal and Escape behavior, mobile navigation/résumé, contact validation/focus and draft preservation, reduced-motion fallback, image loading, horizontal overflow, and console errors. Local screenshots are kept in the ignored `output/playwright/` folder.
