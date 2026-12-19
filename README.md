# Convex backend

This branch contains the Convex schema and `bubblegrams` save/list functions, plus snapshots of the Framer code components that call them. The existing site in `main` is kept separate.

## Convex

Install dependencies with `npm install`, then run `npx convex dev` to connect this source to a development deployment. Run `npx convex deploy` only when intentionally deploying changes to the configured production deployment.

Keep deployment selection and credentials in local environment/configuration files; `.env*` and `.convex/` are ignored by Git. No credentials or deployment-selection files are stored in this repository.

## Framer snapshots

`framer/SaveFigure.tsx` and `framer/SavedFigures.tsx` are reference snapshots, not the complete Framer project. Changes to these files do not update the live Framer site. `SaveFigure.tsx` also imports `./BubblegramStore.tsx`, which was not present in the supplied export folder, so this snapshot is not self-contained for Framer editing.
