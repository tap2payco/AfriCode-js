# Ecosystem compatibility notes

This page records what the current repository provides. It is not a guarantee
that every third-party tool has been tested with every starter or deployment
target.

| Area                 | Repository support                               | Notes                                                                                                                              |
| -------------------- | ------------------------------------------------ | ---------------------------------------------------------------------------------------------------------------------------------- |
| Bun                  | Required runtime                                 | The framework server and SQLite helpers use Bun APIs.                                                                              |
| JavaScript           | Supported                                        | The package is authored as ESM JavaScript.                                                                                         |
| TypeScript consumers | Declarations are shipped                         | Check the package's `.d.ts` files and type tests for the installed version.                                                        |
| Web Components       | Included                                         | Components are registered from the package; consult `COMPONENT_SCHEMA.json`.                                                       |
| SQLite               | Bun SQLite helpers included                      | Not a general-purpose adapter for PostgreSQL, MySQL, or other engines.                                                             |
| React                | CLI starter and optional peer dependencies exist | This is not a promise of seamless React/Web Component interop or support for every React setup.                                    |
| Tailwind CSS         | CLI starter exists                               | Review the generated starter configuration; this is not a universal Shadow DOM styling adapter.                                    |
| 3D                   | CLI starter exists                               | Inspect its generated files and dependencies; do not infer general Three.js integration support.                                   |
| Vue, Vite, Next.js   | No first-party integration is documented here    | They are neither declared universally compatible nor categorically incompatible; integration requires project-specific validation. |
| Node.js runtime      | Not the framework runtime                        | Use Bun to run the AfriCode server and Bun-specific modules.                                                                       |

## Validation guidance

For a specific tool or starter:

1. Inspect the generated project and its dependencies.
2. Follow the tool's own setup requirements.
3. Run the generated app's tests, build, and server locally.
4. Verify deployment behavior on the intended host.

Do not treat the presence of a starter or optional peer dependency as a
compatibility certification, performance claim, or production-readiness
guarantee.
