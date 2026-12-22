#!/bin/sh
set -eu

version=${1:-}

fail() {
  printf '%s\n' "$1" >&2
  exit 1
}

printf '%s\n' "$version" | grep -Eq '^(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)\.(0|[1-9][0-9]*)$' ||
  fail "Usage: make release V=X.Y.Z"

[ "$(git branch --show-current)" = dev ] || fail "Start the release on dev."
[ -z "$(git status --porcelain)" ] || fail "Review and commit or set aside all pending changes before releasing."
git fetch origin --tags

git merge-base --is-ancestor origin/main main ||
  fail "Sync local main with origin/main before releasing."
git merge-base --is-ancestor main dev ||
  fail "Merge main into dev and resolve conflicts before releasing."
git merge-base --is-ancestor origin/dev dev ||
  fail "Sync dev with origin/dev before releasing."

tag="v$version"
if git show-ref --verify --quiet "refs/tags/$tag"; then
  fail "Tag $tag already exists."
fi

npm_command=${2:-npm}
"$npm_command" version "$version" --allow-same-version --no-git-tag-version --ignore-scripts
if ! git diff --quiet -- package.json package-lock.json; then
  git commit --only -m "chore(release): bump version to $version" -- package.json package-lock.json
fi

git switch main
if ! git merge --ff-only dev; then
  git switch dev
  fail "Could not fast-forward main to dev. Merge main into dev before releasing."
fi

if ! make check NPM="$npm_command" || ! "$npm_command" run test:alfred; then
  git switch dev
  fail "Release checks failed. Local commits are available for review."
fi

git switch dev
git tag -a "$tag" main -m "Release $tag"
git push --atomic origin refs/heads/dev refs/heads/main "refs/tags/$tag"
printf 'Released %s.\n' "$tag"
