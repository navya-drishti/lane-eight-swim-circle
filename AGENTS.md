<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.

## What Lovable manages

Rules outside this block are the project's own. Change the pieces below in
Lovable, not by hand. With the [Lovable MCP](https://mcp.lovable.dev)
connected, `send_message` asks Lovable to do it; otherwise ask the user to
use the editor.

- **Database.** Do not add or edit `supabase/migrations/` or `drizzle/`.
  Ask Lovable to change the schema.
- **Generated files.** Do not edit a file whose header says it is automatically
  generated.
- **AI gateway.** Keep model calls on Lovable's gateway, and keep
  `LOVABLE_API_KEY` out of browser code.
- **Connectors.** Lovable provides native connectors. `list_connectors` shows
  which are enabled; `get_connector_setup_url` only returns the dashboard link. When a
  connector is enabled, calls go through the connector gateway and need
  `LOVABLE_API_KEY`. When Lovable does not provide one, users can bring their
  own key and store it in Secrets.
- **Secrets.** Lovable manages them. Do not put secret values in the repo.
<!-- LOVABLE:END -->

## Project rules

- three.js / @react-three/fiber code lives only in `src/components/site/ParticleField.tsx`, loaded with `React.lazy` from `ParticleBackdrop.tsx` after a client-side check. Why: the page is server-rendered and mobile / reduced-motion visitors must never download or run the 3D scene.
- Scroll progress reaches the 3D scene through the plain object in `src/components/site/field-state.ts`, written by GSAP ScrollTrigger and read in `useFrame`. Why: React state at 60fps re-renders the page.
- Sections that particles should settle around mark their cards with `data-field-card`. Why: the field reads live card positions from the DOM each frame.
- Lenis drives scrolling and is ticked from the GSAP ticker (`use-scroll-scene.ts`); both are skipped for reduced motion. Why: one clock keeps ScrollTrigger and smooth scroll in sync.
- Entrance animations above the fold use the CSS classes in `src/styles.css` (`hero-rise`, `hero-fade`), not JS. Why: no flash of hidden content before hydration.
