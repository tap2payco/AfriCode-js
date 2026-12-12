# Legacy website sample

`website/` is an older AfriCode website sample. The current public static
marketing site is in [`marketing-site/`](../marketing-site/).

This sample contains a page at `src/pages/index.html`, styles at
`src/styles/main.css`, client code at `src/js/main.js`, and a local
`africode.config.js`. Its `package.json` delegates `dev`, `build`, and
`preview` to the repository-level AfriCode CLI using that configuration:

```sh
cd website
bun run dev
```

The available page and component behavior is determined by the sample files
and current package source. This sample is not the framework's canonical
documentation or a guarantee of production readiness.
