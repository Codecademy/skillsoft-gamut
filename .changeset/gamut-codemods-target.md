---
'@skillsoft/gamut-codemods': minor
'@skillsoft/gamut-agent-tools': patch
---

- Adds `--target=<version>` to the codemod. It pins the new `@skillsoft/*` packages to a range such as `^0.0.1`, or to a pkg.pr.new preview with `commit:<sha>`. A real run that adds them refuses to write without it, so the version is always chosen on purpose.
- The `gamut-migration` skill asks which version to migrate to, and passes `--target` on the preview and the run.
