# `nx conformance:check` can't find `@nx/conformance` under pnpm's global virtual store

Minimal reproduction for an Nx bug. With pnpm's
[global virtual store](https://pnpm.io/settings#enableglobalvirtualstore)
enabled, `nx conformance` and `nx conformance:check` report that
`@nx/conformance` isn't installed, even though the workspace has it.

## Reproduce

Needs Node.js 24 and pnpm 11.

```sh
pnpm install
pnpm exec nx conformance:check
```

Actual:

```text
 NX   nx conformance:check requires the @nx/conformance plugin

Install it by running `nx add @nx/conformance`.
```

Expected:

```text
 NX   Conformance checks passed successfully

No violations found across 1 rule.
```

Set `enableGlobalVirtualStore: false` in `pnpm-workspace.yaml`, run
`pnpm install` again, and the check passes.

## Cause

`resolveConformanceCommandObject` in
[`packages/nx/src/command-line/conformance/command-object.ts`](https://github.com/nrwl/nx/blob/master/packages/nx/src/command-line/conformance/command-object.ts)
resolves the plugin from nx's own directory only:

```ts
require(resolveInstalledPackage("@nx/conformance", [__dirname]));
```

The global virtual store keeps nx in `~/Library/pnpm/store/…/node_modules/nx`
(or the platform's equivalent) and links it only to its own dependencies, so
that lookup never reaches the workspace's `node_modules`. Resolving from the
workspace first, as `resolveFromWorkspace` in the same `installation-directory`
module does, finds it:

```ts
require(resolveFromWorkspace("@nx/conformance"));
```
