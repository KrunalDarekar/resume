#!/usr/bin/env bash
set -euo pipefail

src="${1:-resumes/base/resume.tex}"
out_root="${2:-build}"

if [[ ! -f "$src" ]]; then
  echo "Source file not found: $src" >&2
  exit 1
fi

name="$(basename "$src" .tex)"
src_dir="$(cd "$(dirname "$src")" && pwd)"
bucket="$(basename "$src_dir")"
out_dir="$out_root/$bucket"
mkdir -p "$out_dir"

if command -v latexmk >/dev/null 2>&1; then
  latexmk -pdf -interaction=nonstopmode -halt-on-error -file-line-error \
    -outdir="$out_dir" "$src"
elif command -v tectonic >/dev/null 2>&1; then
  tectonic --outdir "$out_dir" "$src"
elif command -v pdflatex >/dev/null 2>&1; then
  pdflatex -interaction=nonstopmode -halt-on-error -file-line-error \
    -output-directory="$out_dir" "$src"
else
  echo "No LaTeX compiler found. Install latexmk, tectonic, or pdflatex." >&2
  exit 127
fi

if [[ -n "${PDF_NAME:-}" ]]; then
  cp "$out_dir/$name.pdf" "$out_dir/$PDF_NAME"
  echo "Named PDF written to $out_dir/$PDF_NAME"
fi

echo "PDF written to $out_dir/$name.pdf"
