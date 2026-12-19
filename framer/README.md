# Framer code files (snapshot)

These two files are copies of code components from the Framer project behind
bubblegramfactory.com. They are the site's side of the Convex connection.

| File | Where it is used in Framer | What it does |
|---|---|---|
| SaveFigure.tsx | Save bar at the top of the Bubblegram Builder page (/builder) | Sends the current figure to the Convex `bubblegrams:save` function, and loads a figure handed over from the Saved Figures page |
| SavedFigures.tsx | Saved Figures page (/saved) | Lists figures from `bubblegrams:list` and opens one in the Builder |

Exported from Framer on December 19, 2026. The live copies are in the Framer
project under Assets, in the Convex Code folder. Edits made in Framer do not
appear here until the files are exported again, and editing these copies does
not change the site.

Notes:

- The `deploymentUrl` default in each file is the development database. On the
  site, each component's "Convex URL" setting is set to the production
  database, https://content-spider-931.convex.cloud.
- SaveFigure.tsx imports `./BubblegramStore.tsx`, which is another Framer code
  file and is not included here.
- These files are not part of the Convex deployment. `npx convex deploy` only
  uses the `convex` folder.
