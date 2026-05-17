# Krunal Resume System

Local resume workspace for compiling LaTeX resumes and keeping JD-tailored versions organized.

## Quick Start

```sh
make
```

That compiles `resumes/base/resume.tex` into `build/base/resume.pdf`.

If `make` says no LaTeX compiler is installed, install one of these:

- MacTeX / BasicTeX, which provides `latexmk` and `pdflatex`
- Tectonic, a smaller self-contained compiler

The compile script automatically tries `latexmk`, then `tectonic`, then `pdflatex`.

## Folder Layout

- `resumes/base/resume.tex`: canonical up-to-date resume.
- `resumes/tailored/<role-or-company>/resume.tex`: JD-specific resume variants.
- `jd/<role-or-company>.md`: pasted job descriptions.
- `build/`: generated PDFs and compiler artifacts.
- `data/resume-map.json`: map of JD files to tailored resume files and notes.

## Common Commands

```sh
make compile
make clean
make resume SRC=resumes/tailored/company-role/resume.tex
make dashboard
```

For application-ready tailored PDFs, use `Krunal Darekar - Company.pdf`:

```sh
PDF_NAME="Krunal Darekar - NICE.pdf" make resume SRC=resumes/tailored/nice-node-aws-cx/resume.tex
```

Create a new tailored resume folder from the base resume:

```sh
./scripts/new-tailored-resume.sh company-role
```

Then paste the JD into `jd/company-role.md` and ask Codex:

> Tailor my resume for `jd/company-role.md`. Keep it truthful, preserve one-page LaTeX formatting, update `resumes/tailored/company-role/resume.tex`, compile it, and update `data/resume-map.json`.

All LLM judgment stays in Codex chat. This repo just stores the source, JD, mapping, and PDFs.

## Application Dashboard

Run:

```sh
make dashboard
```

Then open `http://localhost:4173`.

The dashboard reads `data/resume-map.json`, shows tailored resumes and JDs, stores application/follow-up links, and can reveal resume files in Finder on macOS.
