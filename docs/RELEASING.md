# Branches and releases in DumiFlex repositories

This file is for any agent that works in a DumiFlex repository. It says how branches, pull requests, versions, release notes and npm releases work, so every repository works the same way. Follow it when you change code, and copy from it when you set up a repository.

Each repository carries the same copy as `docs/RELEASING.md`, because an agent often sees only the repository it works in. A change to this text goes into all of them.

If a repository's own `CLAUDE.md` or `CONTRIBUTING.md` says something different, that file wins there. Tell the maintainer about the difference. Don't change a release workflow without being asked.

**Maintainer** means Dumi (GitHub `DumiFlex`).

## The short version

1. Branch off `dev`. Open a pull request into `dev`. Squash-merge it when its checks are green.
2. The pull request's title is a Conventional Commit, because it becomes the commit.
3. Write what users will notice under `## Unreleased` in `CHANGELOG.md`, in the same pull request.
4. Never change a version number, make a tag or run `npm publish` by hand. release-please and the workflow do that.
5. `dev` goes into `main` only when the maintainer says to release, and always with a **merge commit**.
6. A new npm version waits on npmjs.com until the maintainer approves it.
7. Never push to `dev` or `main`, and never delete them.

## Who does what

| Step | Who |
| --- | --- |
| Branch, pull request, notes, squash-merge into `dev` | Agent |
| Saying "release" | Maintainer |
| The `dev` to `main` pull request, and merging it after that word | Agent |
| Version, tag, GitHub release, syncing `main` back into `dev` | Workflow |
| Approving the npm version (needs 2FA) | Maintainer |
| Repository settings, branch rules, secrets, npm settings | Maintainer. Say exactly what to click, with the link |

"Release" means one release. It doesn't cover the next one.

## Branches

| Branch | What it holds | Who writes to it |
| --- | --- | --- |
| `main` | What is released. The default branch | Only pull requests from `dev`, and the release pull request |
| `dev` | Finished work that isn't released yet | Pull requests, squash-merged |
| `feat/…`, `fix/…`, `docs/…`, `refactor/…`, `test/…`, `chore/…` | One change, named after it: `fix/undo-paste` | The person or agent working on it |

- Always branch off `dev`, also for an urgent fix. A fix made on `main` is missing from `dev` until somebody notices.
- Don't use names with random ids, and don't use `dev/…` (git can't have it beside a branch called `dev`).
- Merged branches are deleted by GitHub.

### Which merge button

| Pull request | Merge with | Why |
| --- | --- | --- |
| Work into `dev` | Squash | One change is one commit, and its title decides the version |
| `dev` into `main` | Merge commit | A squash makes the two branches drift apart, and the next release conflicts |
| Release pull request into `main` | Merge commit, by itself | |
| `main` back into `dev` | Merge commit, by itself | Same as `dev` into `main` |

## Commits and pull request titles

Use [Conventional Commits](https://www.conventionalcommits.org): `feat(chat): show a picture before it is sent`.

| Type | Next version |
| --- | --- |
| `feat` | Middle number: 1.4.2 → 1.5.0 |
| `fix`, `perf`, `refactor`, `revert` | Last number: 1.4.2 → 1.4.3 |
| Any type with `!`, such as `feat!:` | First number: 1.4.2 → 2.0.0. Below 1.0 it raises the middle one: 0.4.2 → 0.5.0 |
| `docs`, `test`, `build`, `ci`, `chore`, `style` | No release by itself |

- Pick the type by what users get. A change they never see is not a `feat`.
- For a version of your own, put `Release-As: 1.0.0` on its own line at the end of the squash commit's message. Going to 1.0.0 is the maintainer's decision.
- Commit as `DumiFlex <94956983+DumiFlex@users.noreply.github.com>`.
- **No attribution anywhere on GitHub**: no "Generated with", no `Co-Authored-By` for an AI, no session links, in commits, pull requests, comments or releases. Some tools add such a line by themselves, so read the text back after posting and remove it.

## Release notes

Notes are written by hand, for the people who use the thing. A list of commits is not release notes.

- They go in `CHANGELOG.md` under `## Unreleased`, at the top, in the pull request that makes the change.
- One short bullet per change. Say what is different for the user: "Undo no longer writes over a file you pasted in the meantime", not "refactor paste store".
- Leave out what users can't notice.
- Keep the `## Unreleased` heading, even when nothing is under it.
- After a release the workflow moves the notes under `## 1.5.0 — 2026-12-25`. Don't do that by hand.

**If `## Unreleased` is empty, the release waits.** The release pull request then gets a comment that says so.

## Making a release

Only after the maintainer said so.

1. Check that `dev` is green, that `## Unreleased` holds what is new, and that the thing was tried in the real app, not only in tests.
2. Open a pull request from `dev` into `main`, titled `chore: release dev to main`. Merge it with a merge commit once its checks are green.
3. The workflow opens the release pull request, `chore(main): release 1.5.0`. It merges itself when its checks are green.
4. The workflow then makes the tag `v1.5.0` and the GitHub release with your notes, and stages the package on npm.
5. Two pull requests into `dev` follow: `main` back into `dev`, and the notes moved under their version. Both merge themselves. If the second one stays open, notes were added since the release: read it, then merge it.
6. Ask the maintainer to approve the version on npmjs.com, package page, **Staged Packages**. Nobody can install it before that.
7. Check that it is out: `npm view <package> version`.

Don't say "released" while the npm version is still waiting for approval.

If only `docs`, `ci` or `chore` commits reach `main`, no release pull request appears. That is right, and it is how a README fix gets out alone.

## Setting up a repository

### 1. Files

| File | What it is |
| --- | --- |
| `.github/workflows/ci.yml` | The checks. One job is called `check` |
| `.github/workflows/pr-title.yml` | Checks the title. The job is called `pr-title` |
| `.github/workflows/release.yml` | The release, below |
| `.github/dependabot.yml`, `.github/workflows/dependabot-merge.yml` | Updates of packages and actions, see [Dependabot](#dependabot) |
| `release-please-config.json`, `.release-please-manifest.json` | Settings, below. At the top or in `.github/`; the workflow names the path |
| `scripts/release-notes.mjs` | Reads and moves the notes, below |
| `CHANGELOG.md` | Starts as `# Changelog` and `## Unreleased` |
| `docs/RELEASING.md` | This file |
| `CONTRIBUTING.md`, `CLAUDE.md` | How to build and test this repository, plus a link to `docs/RELEASING.md` |

`ci.yml` runs on every pull request and on pushes to `main` and `dev`. If the tests run on several systems, add a last job named `check` that needs them all, so the branch rules never have to change:

```yaml
  check:
    name: check
    if: always()
    needs: [test]
    runs-on: ubuntu-latest
    steps:
      - run: '[ "${{ needs.test.result }}" = "success" ]'
```

`pr-title.yml`:

```yaml
name: PR title

on:
  pull_request:
    types: [opened, edited, reopened, synchronize]

permissions:
  pull-requests: read

jobs:
  pr-title:
    name: pr-title
    runs-on: ubuntu-latest
    steps:
      - uses: amannn/action-semantic-pull-request@v6
        env:
          GITHUB_TOKEN: ${{ secrets.GITHUB_TOKEN }}
```

### 2. release-please

`.release-please-manifest.json` holds the last released version, or `0.0.0` for a new repository:

```json
{ ".": "0.0.0" }
```

`release-please-config.json`. `skip-changelog` is what keeps the hand-written notes:

```json
{
  "$schema": "https://raw.githubusercontent.com/googleapis/release-please/main/schemas/config.json",
  "release-type": "node",
  "include-component-in-tag": false,
  "bump-minor-pre-major": true,
  "skip-changelog": true,
  "exclude-paths": [".github", "scripts", "docs"],
  "changelog-sections": [
    { "type": "feat", "section": "Features" },
    { "type": "fix", "section": "Bug Fixes" },
    { "type": "perf", "section": "Performance" },
    { "type": "refactor", "section": "Refactoring" },
    { "type": "revert", "section": "Reverts" },
    { "type": "docs", "section": "Documentation", "hidden": true },
    { "type": "style", "section": "Styles", "hidden": true },
    { "type": "test", "section": "Tests", "hidden": true },
    { "type": "build", "section": "Build", "hidden": true },
    { "type": "ci", "section": "CI", "hidden": true },
    { "type": "chore", "section": "Chores", "hidden": true }
  ],
  "packages": {
    ".": { "package-name": "my-package", "initial-version": "0.1.0" }
  }
}
```

Without npm, use `"release-type": "simple"`, which keeps the version in `version.txt`. List other files that hold the version under `extra-files` in the package entry.

If the package is in a folder, name that folder in place of `"."` in both files, such as `"plugin"`. The outputs of the release step then start with it: `steps.release.outputs['plugin--release_created']`, and so on. Only commits that change something in the folder count.

If a file can't be raised that way (a lock file, built files), add a step after release-please that changes it on the release pull request's branch and pushes with `RELEASE_TOKEN`.

### 3. The release workflow

```yaml
name: Release

# Merging dev into main ships. release-please opens a release pull request that
# raises the version. It merges itself once CI is green and CHANGELOG.md has
# notes under "## Unreleased". Then: tag, GitHub release with those notes, the
# package staged on npm for a maintainer to approve, and two pull requests that
# bring the version and the filed notes back into dev.
#
# RELEASE_TOKEN is a personal access token. The built-in GITHUB_TOKEN can't do
# this: CI doesn't start by itself on pull requests it opens.
#
# npm trusts this workflow by its file name. Don't rename the file.

on:
  push:
    branches: [main]
  workflow_dispatch:

permissions:
  contents: read

concurrency:
  group: release
  cancel-in-progress: false

jobs:
  release:
    if: github.ref == 'refs/heads/main'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    outputs:
      created: ${{ steps.release.outputs.release_created }}
      tag: ${{ steps.release.outputs.tag_name }}
      version: ${{ steps.release.outputs.version }}
    steps:
      - id: release
        uses: googleapis/release-please-action@27f1e904f8f8f51ba798e71484ab92895a74d0dc # v5.0.4
        with:
          token: ${{ secrets.RELEASE_TOKEN }}
          config-file: release-please-config.json
          manifest-file: .release-please-manifest.json
      - uses: actions/checkout@v7

      - name: Let the release pull request merge itself once there are notes
        if: steps.release.outputs.prs_created == 'true'
        env:
          GH_TOKEN: ${{ secrets.RELEASE_TOKEN }}
          PR_JSON: ${{ steps.release.outputs.pr }}
        run: |
          number=$(printf '%s' "$PR_JSON" | jq -r '.number // empty' 2>/dev/null || true)
          [ -n "$number" ] || exit 0
          if [ -n "$(node scripts/release-notes.mjs body)" ]; then
            gh pr merge "$number" --auto --merge
            exit 0
          fi
          gh pr merge "$number" --disable-auto 2>/dev/null || true
          marker="<!-- release-needs-notes -->"
          if ! gh pr view "$number" --json comments --jq '.comments[].body' | grep -qF "$marker"; then
            gh pr comment "$number" --body "$marker
          This release waits for notes: \`## Unreleased\` in CHANGELOG.md is empty on main. Add them on dev and merge dev into main again."
          fi
          echo "::warning::No release notes, so pull request #$number waits."

      - name: Put the notes on the release
        if: steps.release.outputs.release_created == 'true'
        env:
          GH_TOKEN: ${{ secrets.RELEASE_TOKEN }}
          TAG: ${{ steps.release.outputs.tag_name }}
        run: |
          node scripts/release-notes.mjs body > "$RUNNER_TEMP/notes.md"
          gh release edit "$TAG" --notes-file "$RUNNER_TEMP/notes.md"
      - uses: actions/upload-artifact@v7
        if: steps.release.outputs.release_created == 'true'
        with:
          name: release-notes
          path: ${{ runner.temp }}/notes.md

  # Leave this job out when the repository has no npm package. "Run workflow" on
  # main tries again when staging failed.
  npm:
    needs: release
    if: needs.release.outputs.created == 'true' || github.event_name == 'workflow_dispatch'
    runs-on: ubuntu-latest
    timeout-minutes: 15
    permissions:
      contents: read
      id-token: write
    steps:
      - uses: actions/checkout@v7
        with:
          ref: ${{ needs.release.outputs.tag || github.sha }}
      # No registry-url: it writes an .npmrc that expects a token.
      - uses: actions/setup-node@v7
        with:
          node-version: 24
          package-manager-cache: false
      - run: npm install -g npm@^11.15.0
      - id: look
        name: Is this version on npm already?
        run: |
          name=$(node -p "require('./package.json').name")
          version=$(node -p "require('./package.json').version")
          echo "version=$version" >> "$GITHUB_OUTPUT"
          if ! npm view "$name" versions --json > versions.json 2> error.txt; then
            grep -q E404 error.txt || { cat error.txt; exit 1; }
            echo "::warning::$name isn't on npm yet. A maintainer puts the first version there by hand (docs/RELEASING.md, npm packages)."
          elif jq -e --arg v "$version" '[.] | flatten | index($v)' versions.json > /dev/null; then
            echo "$name@$version is on npm already." >> "$GITHUB_STEP_SUMMARY"
          else
            echo "new=true" >> "$GITHUB_OUTPUT"
          fi
          rm -f versions.json error.txt
      - if: steps.look.outputs.new == 'true'
        run: npm ci
      # The same checks as CI, on the commit that ships.
      - if: steps.look.outputs.new == 'true'
        run: npm run check
      # The package's changelog names the version. Nothing is committed here.
      - if: steps.look.outputs.new == 'true'
        run: node scripts/release-notes.mjs file "${{ steps.look.outputs.version }}"
      - if: steps.look.outputs.new == 'true'
        run: |
          npm stage publish --access public
          echo "Waiting for approval on npmjs.com, under Staged Packages." >> "$GITHUB_STEP_SUMMARY"

  sync-dev:
    needs: release
    if: needs.release.outputs.created == 'true'
    runs-on: ubuntu-latest
    timeout-minutes: 10
    env:
      GH_TOKEN: ${{ secrets.RELEASE_TOKEN }}
      GH_REPO: ${{ github.repository }}
      TAG: ${{ needs.release.outputs.tag }}
      VERSION: ${{ needs.release.outputs.version }}
    steps:
      - name: Bring main back into dev
        run: |
          if [ "$(gh api "repos/$GH_REPO/compare/dev...main" --jq .ahead_by)" = "0" ]; then exit 0; fi
          number=$(gh pr list --base dev --head main --state open --json number --jq '.[0].number // empty')
          if [ -z "$number" ]; then
            number=$(gh pr create --base dev --head main --title "chore: sync $TAG into dev" \
              --body "Brings the $TAG version back into dev. Keep it a merge commit, never a squash." | sed 's#.*/##')
          fi
          gh pr merge "$number" --auto --merge
      - uses: actions/checkout@v7
        with:
          ref: dev
          token: ${{ secrets.RELEASE_TOKEN }}
      - uses: actions/download-artifact@v8
        with:
          name: release-notes
          path: ${{ runner.temp }}/shipped
      - name: File the shipped notes under their version
        run: |
          kept=$(node scripts/release-notes.mjs file "$VERSION" "$RUNNER_TEMP/shipped/notes.md")
          if git diff --quiet; then exit 0; fi
          branch="chore/changelog-$TAG"
          git config user.name "github-actions[bot]"
          git config user.email "41898282+github-actions[bot]@users.noreply.github.com"
          git switch -c "$branch"
          git commit -am "chore: file the $TAG notes in the changelog"
          git push -u origin "$branch"
          number=$(gh pr create --base dev --head "$branch" --title "chore: file the $TAG notes in the changelog" \
            --body "Moves the notes that shipped in $TAG under their version. Lines that stay under Unreleased: $kept." | sed 's#.*/##')
          if [ "$kept" = "0" ]; then gh pr merge "$number" --auto --squash; fi
```

`npm run check` stands for everything CI runs. Use the repository's own package manager.

In every workflow that receives a token of ours, or has `id-token: write`, an action that isn't from GitHub itself (`actions/…`) is pinned to a full commit, with its version behind it as a comment. A tag like `@v5` can be moved to other code, which would then hold the token. Dependabot raises both the commit and the comment.

### 4. The notes script

`scripts/release-notes.mjs`:

```js
/* Reads and files the hand-written notes under "## Unreleased" in CHANGELOG.md.
     node scripts/release-notes.mjs body                     prints them
     node scripts/release-notes.mjs file 1.5.0 [notes.md]    moves them under "## 1.5.0 — date"
   With notes.md (what shipped), lines added since then stay under Unreleased.
   "file" prints how many lines stayed. */
import { readFileSync, writeFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';

const HEADING = '## Unreleased\n';
const lf = (text) => text.replace(/\r\n/g, '\n');

function split(changelog) {
  const at = `\n${changelog}`.indexOf(`\n${HEADING}`);
  if (at < 0) throw new Error('CHANGELOG.md has no "## Unreleased" heading.');
  const start = at + HEADING.length;
  const next = changelog.slice(start).search(/^## /m);
  const end = next < 0 ? changelog.length : start + next;
  return [changelog.slice(0, start), changelog.slice(start, end).trim(), changelog.slice(end)];
}

export const body = (changelog) => split(lf(changelog))[1];

/** The lines that did not ship. A "###" heading stays only when a line under it does. */
export function left(now, shipped) {
  const gone = new Map();
  for (const line of lf(shipped).split('\n')) gone.set(line, (gone.get(line) ?? 0) + 1);
  const out = [];
  let heading = null;
  for (const line of lf(now).split('\n')) {
    if (/^###/.test(line)) heading = line;
    else if (line.trim() && gone.get(line) > 0) gone.set(line, gone.get(line) - 1);
    else if (line.trim()) {
      if (heading) out.push(...(out.length ? ['', heading, ''] : [heading, '']));
      heading = null;
      out.push(line);
    }
  }
  return out;
}

export function file(changelog, version, date, shipped) {
  const [head, now, rest] = split(lf(changelog));
  const notes = lf(shipped ?? now).trim();
  if (!notes) throw new Error('There are no notes to file.');
  const stay = left(now, notes);
  const parts = [head.trimEnd(), stay.join('\n'), `## ${version} — ${date}`, notes, rest.trim()];
  return { text: `${parts.filter(Boolean).join('\n\n')}\n`, kept: stay.filter((l) => l && !/^###/.test(l)).length };
}

if (process.argv[1] === fileURLToPath(import.meta.url)) {
  const [what, version, shipped] = process.argv.slice(2);
  const changelog = readFileSync('CHANGELOG.md', 'utf8');
  if (what === 'body') console.log(body(changelog));
  else if (what === 'file' && version) {
    const date = new Date().toISOString().slice(0, 10);
    const done = file(changelog, version, date, shipped && readFileSync(shipped, 'utf8'));
    writeFileSync('CHANGELOG.md', done.text);
    console.log(done.kept);
  } else {
    console.error('Use: release-notes.mjs body | file <version> [notes.md]');
    process.exit(1);
  }
}
```

### 5. Settings the maintainer makes

Do these **before the first merge of `dev` into `main`**. Without the first branch rule, that merge deletes `dev`.

1. Settings, General: turn on **Allow auto-merge** and **Automatically delete head branches**. Leave merge commits and squash merging on.
2. Settings, Rules, Rulesets: three rulesets.

   | Ruleset | Applies to | Rules | Who may bypass |
   | --- | --- | --- | --- |
   | `keep long-lived branches` | `dev`, `main` | No deleting | Nobody. An exception here lets GitHub's automatic deletion through |
   | `dev` | `dev` | No deleting, no force push, pull request needed (0 approvals; squash or merge), checks `check` and `pr-title` | Repository admin |
   | `main` | Default branch | The same, but merge commits only, and only the check `check` | Repository admin |

3. Settings, Secrets, Actions: `RELEASE_TOKEN`, a fine-grained personal access token for this repository with **Contents**, **Pull requests** and **Workflows** set to read and write. Note its end date: releases stop when it runs out.

4. Settings, Advanced Security: turn on **Dependabot alerts**, leave **Dependabot security updates** off.

Cloud agents can't change rulesets or these settings. An agent on a computer where `gh` is signed in as the maintainer can, with `gh api repos/DumiFlex/<repo>/rulesets`, when the maintainer asks for it. Copy the rules of dsh-clean-paste, and save the old ones before changing any.

"Allow GitHub Actions to create and approve pull requests" is **not** needed, because the workflow uses `RELEASE_TOKEN`. If a repository asks for that setting, its workflow still uses the built-in token.

An admin can merge past red checks without a warning. Agents work with admin rights here, so look at the checks yourself before you merge.

## Dependabot

Dependabot opens pull requests into `dev` when a package or an action has a new version. The rules are the same everywhere:

| What | How often | Who merges |
| --- | --- | --- |
| Packages, minor and patch | Weekly, one pull request for all of them | Itself, once the required checks are green |
| Packages, a new major | Weekly, one pull request each (vitest and its parts together) | An agent, after reading what changed |
| Actions, all of them | Monthly, one pull request | An agent. GitHub's built-in token can't merge changes to workflows, and these actions hold our token |
| Docker images | Monthly | An agent |

A version has to be 7 days old before it is offered, so a hacked release is usually found before it gets here. Nothing here releases anything: the commits are `build(deps)` and `ci`, and `dev` still goes into `main` only when the maintainer says so.

**The files.** Each folder with a lock file gets an entry like this one in `.github/dependabot.yml` (`uv` instead of `npm` for Python):

```yaml
version: 2
updates:
  - package-ecosystem: npm
    directory: /
    target-branch: dev
    schedule:
      interval: weekly
      day: monday
    cooldown:
      default-days: 7
    commit-message:
      prefix: build
      include: scope
    groups:
      minor-and-patch:
        update-types: [minor, patch]
    ignore:
      # Follows the Node version we run on, raised together with it.
      - dependency-name: '@types/node'
        update-types: ['version-update:semver-major']

  - package-ecosystem: github-actions
    directory: /
    target-branch: dev
    schedule:
      interval: monthly
    cooldown:
      default-days: 7
    commit-message:
      prefix: ci
    groups:
      actions:
        patterns: ['*']
```

`.github/workflows/dependabot-merge.yml` (only where there is a package entry whose updates may merge themselves). It goes by the group name, so don't rename `minor-and-patch`:

```yaml
name: Dependabot merge

# Small updates (the group minor-and-patch in dependabot.yml) merge themselves
# into dev once the required checks are green. Everything else waits for somebody
# to read it. docs/RELEASING.md, Dependabot.

on:
  pull_request:
    types: [opened, reopened]
    branches: [dev]

permissions:
  contents: read

jobs:
  merge:
    if: github.event.pull_request.user.login == 'dependabot[bot]' && contains(github.head_ref, '/minor-and-patch-')
    runs-on: ubuntu-latest
    timeout-minutes: 5
    permissions:
      contents: write
      pull-requests: write
    steps:
      - run: gh pr merge "$PR" --auto --squash --body ""
        env:
          GH_TOKEN: ${{ github.token }}
          PR: ${{ github.event.pull_request.html_url }}
```

GitHub reads `dependabot.yml` from `main`. A change to it counts only after `dev` has gone into `main`.

**What an agent does.** Before a `dev` to `main` pull request, and when the maintainer asks, look at the open Dependabot pull requests:

1. Red checks: find out why. Fix it on that pull request if the fix is small.
2. Green major: read its release notes for what breaks, try the app, then squash-merge.
3. Not wanted: close it. Dependabot doesn't offer that version again. If we can't take the package's new majors for longer, add it to `ignore` with the reason in a comment, and remove it when the reason is gone.

Users don't notice most updates, so they need no release note. Write one when an update fixes or changes something people see.

**Security.** Dependabot alerts are on. Dependabot security updates are off, because GitHub opens those against `main` and past `dev`. For an alert, an agent raises the package on a `fix/` branch into `dev` right away, without the 7 days, and tells the maintainer if what users have installed is affected.

**Raised by hand:** `@dumiflex/wp-kit`, in both apps together. The packages in the root of pixel-mascots, because a new esbuild changes the built files that are committed. Its `desktop/` has an entry, but nothing there merges itself.

## npm packages

`package.json` needs `repository.url` with the exact GitHub address (npm compares it), `files` with only what users need, `license`, and `"publishConfig": { "access": "public" }`. Run `npm pack --dry-run` and read the list before the first release.

There is no npm token anywhere. npm trusts the workflow itself ([trusted publishing](https://docs.npmjs.com/trusted-publishers)), and the workflow may only stage ([staged publishing](https://docs.npmjs.com/staged-publishing)). It needs npm 11.15.0 or newer and `id-token: write`. Never write `npm publish` in a workflow.

**A new package** has to exist before npm can trust a workflow for it. The maintainer does this once:

1. Let the first release run. It makes the tag and the GitHub release, and its npm job only says that the package isn't there yet.
2. On that tag, on their own computer: `npm login`, install, build, then `npm stage publish --access public`. Approve it on npmjs.com.
3. Package settings, **Trusted publisher**: GitHub Actions, owner `DumiFlex`, the repository, workflow file `release.yml`, and only `npm stage publish` allowed. npm drops this again if nothing is published through it within 2 days, so do it right before the second release.
4. Package settings, **Publishing access**: require 2FA and disallow tokens.

A package that is already trusted under another file name (pixel-mascots with `npm.yml`, dsh-clean-paste with `publish.yml`) keeps that name. Renaming the file breaks its releases.

## Things that are not npm packages

Everything above stays the same. Only the job after the tag is different.

| Kind | What replaces the npm job |
| --- | --- |
| Server or website in a container | The `v*` tag makes `ci.yml` push the image as `:X.Y.Z` and `:X.Y`. The maintainer deploys it |
| ComfyUI extension | Add `"draft": true` and `"force-tag-creation": true` to the release-please settings. A job builds, attaches the zip and publishes the draft. A second workflow on `release: published` sends it to the Comfy Registry |
| Website on GitHub Pages | A workflow on `release: published` builds and deploys it |

If two repositories depend on each other, the one that is asked goes first: the server before the app that calls it, the component kit before the apps that install it.

### Differences that are meant to be there

- **ComfyUI-Wildcard-Pipeline** keeps its notes in `docs/release-notes/next.md`, because the app shows them. Its token is called `GH_TOKEN`. A push to `beta` makes a test release.
- **pixel-mascots** has its package in `plugin/`, and every push to `main` puts its website online. Its contributing guide has one more step before `dev` goes into `main`.
- **Wildcard-Pipeline-Community** and **ComfyUI-Wildcard-Pipeline** have several required checks instead of one `check`.

## When something is stuck

| What you see | Why | What to do |
| --- | --- | --- |
| The checks on the release pull request don't start, or wait for approval | It was opened with the built-in token | Use `RELEASE_TOKEN` |
| "GitHub Actions is not permitted to create or approve pull requests" | Same | Use `RELEASE_TOKEN`, don't change the setting |
| No release pull request after `dev` went into `main` | Only `docs`, `ci` or `chore` commits, or only changes in excluded folders | Nothing. Or use `Release-As` |
| The release pull request stays open | No notes, or a red check | Read its comment and its checks |
| `gh pr merge --auto` says "clean status" or that auto-merge isn't allowed | No required checks, or auto-merge is off | Finish the settings above |
| `dev` is gone | The ruleset without bypass is missing | Make `dev` again from `main`, then add the ruleset |
| `dev` into `main` conflicts | An earlier one was squashed, or a fix went straight to `main` | Merge `main` into `dev` with a merge commit, then try again |
| npm refuses the package | Wrong file name, repository address or an expired trust | Compare the trusted publisher settings with the workflow |
| The npm job failed, the tag exists | | Fix the cause, then "Run workflow" on `main`. Don't make a new tag |
