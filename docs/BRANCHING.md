# Branching and release flow

This repository is public-facing. Do not treat `main` as a private or
commercial-only branch.

## Branch roles

- **`main`** is the reviewed, stable repository baseline.
- **`develop`** is the integration branch for work in progress.
- **`public`** is the release-preparation branch used by the npm publishing
  guide. It should contain the reviewed package source and public
  documentation that are intended for the release.

Feature work should use a topic branch and be reviewed before it is merged to
the appropriate integration or stable branch. Keep `public` aligned with the
stable changes selected for a package release; do not use it as a place to
hide source or documentation from the repository.

## Safe update rules

- Fetch before updating local branches.
- Use `git pull --ff-only` to update a branch from its upstream.
- Merge with an ordinary `git merge` when the branch policy calls for a merge.
- Do not force-push, rewrite history, or delete branches as part of routine
  synchronization.
- If a merge conflicts, stop and resolve the conflict deliberately rather
  than choosing a side automatically.

## Package release

Publish from `public` only after it contains the reviewed release commit and
passes the checks in [NPM-PUBLISH.md](NPM-PUBLISH.md). The published package
must include its MIT license and the documentation referenced by its package
manifest.

## License

The repository and package use the MIT license in [`LICENSE`](../LICENSE).
Do not add conflicting license claims without maintainer and legal review.
