# THE LAST COLOR

[Milestone 04](docs/ROADMAP.md) is approved for parasite and infected creature encounters. Preserve both the default companion route and the ?hazards test course. Review before expanding scope.

## Working agreement

- Inspect the working directory and Git status before changes. If Git metadata is missing, report it and preserve the folder. Never initialize, delete or overwrite working code without approval.
- Read the [game design](docs/GDD.md) and relevant discipline notes before editing. Keep approved direction, observed behavior and proposals separate. Only the creative lead can approve changes to canon.
- Work in small, reviewable increments. Reuse working Phaser systems and prefer native APIs. Keep TypeScript strict. No engine migration without approval. Avoid unnecessary packages. No React, Next.js, backend or database.
- Check installed versions against package-lock.json. Use npm run dev for local checks and npm run build for acceptance. Use npm run preview only after a successful build. Report errors, warnings, skipped checks and any changes to dependencies.
- For gameplay changes, check controls, collisions, camera and repeated scene restarts in a browser. Record the steps and results. See [technical notes](docs/TECHNICAL_DESIGN.md) for known issues.
