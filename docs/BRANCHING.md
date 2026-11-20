# AfriCode Branching and Release Flow

## Branch Roles

### `main`

- The stable baseline for the framework.
- This branch is kept protected and is not used for daily feature work.
- It may contain internal or commercial-only content, including the dual-license artifacts.
- Do not push development work directly to `main`.

### `develop`

- The active integration branch for new features, QA, and testing.
- All feature branches should be created from `develop`.
- Once a feature is validated, merge it back into `develop`.
- This branch can contain both the public docs and internal artifacts needed for development.

### `public`

- The public release branch for npm distribution and open-source users.
- This branch should include only public-facing content:
  - `LICENSE` (MIT)
  - `docs/IDE-Guide.md`
  - public CLI and runtime files
- Exclude internal-only documents.
- This branch is the source used for npm publishing.

## License Respect

- `LICENSE` is MIT and is included in every published package.
- The project is single-licensed. Do not reintroduce a second licence file or a
  dual-licence statement: two licence claims in one repository make the terms
  legally ambiguous, which is what this consolidation removed.

## Merge Flow

### Feature development

1. Create feature branches from `develop`: `feature/xyz`
2. Open a pull request into `develop`
3. Run tests and review changes
4. Merge into `develop`

### Public release

1. When `develop` is stable, open a pull request from `develop` to `public`
2. Ensure `public` only contains allowed public files
3. Publish from the `public` branch

### Updating `main`

- `main` should remain mostly untouched.
- For stable core releases or internal updates, create a PR from `develop` into `main` only after review.
- Do not merge `public` directly into `main` without checking license and secret-doc constraints.

### Hotfixes

1. Fix bug in `develop`
2. Cherry-pick or merge the fix into `public` if it affects the public package
3. If needed, also merge into `main`

## Package publishing checklist

- [ ] Confirm `public` branch is up to date with stable `develop`
- [ ] Verify `docs/IDE-Guide.md` is present and accurate
- [ ] Confirm `package.json` `files` includes `docs/IDE-Guide.md`
- [ ] Ensure `LICENSE` (MIT) is present in `public`
- [ ] Run `bun test` on `public`
- [ ] Tag the release on `public` (for example `v5.0.0-public`)
- [ ] Publish npm package from `public`

## Notes

- `public` is the branch that end users and npm consumers should reference.
- `develop` is the branch for active engineering and cross-license integration.
- `main` is the guarded core branch and can remain untouched until a major internal release.
