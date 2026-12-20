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

## Application architecture
- Keep PDF processing in browser-safe helpers in src/lib/pdf-editor.ts and the client-only editor in src/components/pdf-editor.tsx; documents stay in the current session rather than being uploaded.
- Load PDF.js dynamically after hydration and use its package-matched worker, because its browser globals are not SSR-safe.
- Save to disk through the File System Access API helpers in src/lib/pdf-editor.ts and fall back to a named download when a picker is missing or blocked, because Safari, Firefox and embedded previews cannot write to files.
- Keep the web build unchanged and package the existing TanStack router as a static SPA with vite.desktop.config.ts for Tauri; bundle PDF/OCR resources because desktop use must not depend on a network.
- Desktop file access uses opaque tokens registered only by native file dialogs in src-tauri; never accept arbitrary paths from JavaScript because the editor must only write to user-selected files.
- Saved PDFs carry the writing and the untouched pages as two attachments, written and read only in src/lib/pdf-editor.ts, because reopening must restore editable writing while other viewers still show the flattened page.
- The page view is a native scroll container with a CSS-scaled page, not a pan/zoom library, because real scrollbars and cursor-anchored Ctrl+scroll zoom depend on scroll offsets.
