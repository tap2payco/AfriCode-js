# npm publish guide

Publish `@africode/core` from the `public` release branch, as described in
[BRANCHING.md](BRANCHING.md). Do not publish unreviewed work or publish
directly from an arbitrary feature branch.

## Prepare the release

1. Merge the reviewed release changes into `public`.
2. Check out `public`, update it without rewriting history, and verify that the
   worktree is clean:

   ```sh
   git switch public
   git pull --ff-only origin public
   git status --short
   ```

3. Confirm the package version and inspect the release diff.
4. Run the package checks:

   ```sh
   bun install --frozen-lockfile
   bun test
   bun run build
   npm pack --dry-run
   ```

5. Inspect the dry-run package contents. Confirm `LICENSE`, `README.md`, and
   the paths allowed by `package.json` are included, and that private files,
   databases, and generated artifacts are excluded.
6. Confirm npm authentication with `npm whoami`.

## Publish

Only if a new version is intended and the worktree is clean, update the version
using the repository's release convention (for example, `npm version patch`).
Review the version commit and tag before pushing. Then publish the scoped
package:

```sh
npm publish --access public
git push origin public --follow-tags
```

Never force-push or rewrite the release branch. If a publish or push fails,
stop and inspect the exact state before retrying; do not assume the registry
or remote is unchanged.

## After publishing

- Verify the version and package contents on npm.
- Confirm the release tag points to the intended commit.
- Record any release notes and update the next version's work accordingly.
- If a hotfix is made on `public`, merge it back to the maintained branches
  through the normal review process.

Publishing a package does not change GitHub repository visibility. See
[BRANCHING.md](BRANCHING.md) for branch roles.
