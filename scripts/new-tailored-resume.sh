#!/usr/bin/env bash
set -euo pipefail

slug="${1:-}"
if [[ -z "$slug" ]]; then
  echo "Usage: ./scripts/new-tailored-resume.sh company-role" >&2
  exit 1
fi

target_dir="resumes/tailored/$slug"
target_tex="$target_dir/resume.tex"
target_jd="jd/$slug.md"

mkdir -p "$target_dir" jd

if [[ -e "$target_tex" ]]; then
  echo "Resume already exists: $target_tex" >&2
  exit 1
fi

cp resumes/base/resume.tex "$target_tex"

if [[ ! -e "$target_jd" ]]; then
  printf "# %s\n\nPaste the job description here.\n" "$slug" > "$target_jd"
fi

echo "Created $target_tex"
echo "Created/kept $target_jd"

