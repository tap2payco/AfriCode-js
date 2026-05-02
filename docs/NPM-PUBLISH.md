# AfriCode npm Publish Guide

## Purpose

This file documents the public npm publish workflow for AfriCode.
It is intended for maintainers preparing releases from the `public` branch.

## Preconditions

- `main` remains the protected stable branch.
- `develop` is the active integration branch.
- `public` is the branch used for open-source npm publishing.
- `docs/IDE-Guide.md` must be included in the package.
- `LICENSE` must be present and `LICENSE_COMMERCIAL` must not be published.

## Release Preparation

1. Ensure all desired changes are merged into `develop`.
2. Run `git checkout develop` and confirm the branch is clean.
3. Update version in `package.json` if needed.
4. Verify `docs/IDE-Guide.md` is present and accurate.
5. Verify `package.json` `files` includes `docs/IDE-Guide.md`.
6. Run package verification:
   ```bash
   npm pack --dry-run
   ```
7. Ensure tests pass for public code paths:
   ```bash
   bun test
   ```
8. Create or update the `public` branch from `develop`:
   ```bash
   git checkout public
   git merge --ff-only develop
   ```

## Publish Steps

1. Bump package version if releasing a new version.
2. Commit the version change to `public`.
3. Push `public` to origin:
   ```bash
   git push origin public
   ```
4. Publish to npm:
   ```bash
   npm publish --access public
   ```

## Post-Publish

- Tag the release in git:
  ```bash
  git tag -a v5.0.0 -m "Release AfriCode v5.0.0"
  git push origin v5.0.0
  ```
- Update `develop` if any hotfixes were applied directly on `public`.

## Notes

- Do not publish from `develop` or `main` directly.
- Keep `public` limited to open-source files and public-facing docs.
- Internal or commercial content stays in `develop` or `main` only.
