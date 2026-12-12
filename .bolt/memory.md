# Project memory

## Product intent & audience

- Vite + React project ("daihatsu-games"); user language: Indonesian.
- User's goal this session: connect Bolt workspace to existing GitHub repo `daihatsu-games`.

## Brand personality & voice

- (No inferred brand context yet.)

## Visual design & UX direction

- (No inferred visual/UX context yet.)

## Decisions, constraints & rationale

- App currently fails to load due to missing Supabase env vars ("Missing Supabase env vars"); Supabase connection required at runtime — env credentials must come from secure env config, never hardcoded or stored in memory.
- GitHub integration requires user to authorize StackBlitz and install GitHub App selecting the `daihatsu-games` repo; repo must be non-empty with push access.

## Open questions & assumptions

- Is the Bolt project intended to match the GitHub repo content, or should the repo be imported fresh?
- Where will Supabase env vars be provided (Bolt env settings / deployment platform)?