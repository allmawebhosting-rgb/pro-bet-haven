<!-- LOVABLE:BEGIN -->
> [!IMPORTANT]
> This project is connected to [Lovable](https://lovable.dev). Avoid rewriting
> published git history — force pushing, or rebasing/amending/squashing commits
> that are already pushed — as it rewrites history on Lovable's side and the
> user will likely lose their project history.
>
> Commits you push to the connected branch sync back to Lovable and show up in
> the editor, so keep the branch in a working state.
<!-- LOVABLE:END -->

# Project rules
- Single-page app in src/routes/index.tsx; prize list, odds and Uganda phone validation live in src/lib/wheel.ts (tested in src/test/wheel.test.ts) so the rules stay in one place.
- No accounts or sign-in: visitor progress is kept in the browser (localStorage key `watchwin-2026`), because the brief forbids registration.
- Colors are tokens in src/styles.css (pine, berry, gold, snow); components use those tokens only.
