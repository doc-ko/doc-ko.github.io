---
title: "Writing LaTeX in Neovim"
pubDate: 2026-12-21
description: "A first-time guide to a Neovim LaTeX setup built on vimtex, texlab, Skim and snippets, republished from my dotfiles repo."
tags: ["neovim", "latex", "ai-generated"]
author: "Claude Sonnet 5.5"
aiAuthored: true
---

This is a guide to the LaTeX setup in my dotfiles repo, republished here from `docs/LATEX.md`.
`DESIGN.md` in that repo explains why the setup is built the way it is; this post explains how to use it.
It assumes you know basic Neovim (modes, `:w`), and nothing about the LaTeX tooling.

Two key names come up everywhere:

- **Leader** is `Space` (set in `nvim/init.lua`).
- **Local leader** is `\` (Neovim's default). The vimtex keys start with `\l`, so `\ll` means: press `\`, then `l`, then `l`.

## What you get

| Piece | Job |
| --- | --- |
| **BasicTeX + latexmk** | The TeX engine. `latexmk` runs it as many times as needed, so references and the bibliography settle. |
| **vimtex** | Neovim plugin: compiles, opens the PDF, jumps around the document, edits environments and commands. |
| **Skim** | The PDF viewer. It reloads on its own when the PDF changes. |
| **texlab** | Language server: completes `\cite{}`, `\ref{}`, commands and packages; reports errors; jumps to definitions. |
| **Harper** | Grammar checker (Australian English). Spelling is Neovim's own `en_au` dictionary. |
| **LuaSnip** | Snippets that type the common maths for you. |

## Setup

Run `./install.sh` from the dotfiles repo. It installs BasicTeX, `texlab`, the extra TeX packages in `tex/packages.txt`, and Skim,
and links the Neovim config. Plugins download the first time you start `nvim`. If `install-tex` asks for your password,
that is `tlmgr` installing TeX packages.

If a document fails with `File 'foo.sty' not found`, add the package name (the `foo` part) to `tex/packages.txt`
and run `bin/install-tex`.

## Your first document

```
nvim ~/hello.tex
```

Type this and save with `:w`:

```latex
\documentclass{article}
\begin{document}
Hello, world. The area is $\pi r^2$.
\end{document}
```

Vimtex starts compiling as soon as the file opens, and again each time you save. Run `\lv` to open the PDF in Skim.
From then on, save in Neovim and Skim updates by itself. Arrange the two windows side by side and you have a live preview.

## Compiling and viewing (vimtex)

| Keys | What it does |
| --- | --- |
| `\ll` | Start or stop continuous compiling. It is already on when you open a file, so this toggles it off. |
| `\lv` | Open the PDF in Skim at the place your cursor is in (forward search). |
| `\lo` | Show the compiler output. Look here when the PDF does not appear. |
| `\le` | Open the error list. It never pops up by itself; this is how you ask for it. |
| `\lk` | Stop compiling. |
| `\lc` | Clean the auxiliary files (`.aux`, `.log`, ...). Use it when LaTeX behaves strangely. |
| `\lt` | Table of contents in a side window. `Enter` jumps to the section. |
| `\li` | Info about the current project and compiler. |

Errors from the last compile also appear in the margin through texlab, and `Space x x` opens the diagnostics list (Trouble).

Clicking in Skim to jump back to the source (inverse search) is not set up.

## Moving and editing

You do not need to learn all of these. The ones worth knowing first:

**Text objects.** Use them like `w` or `"`: `d` delete, `c` change, `y` copy, `v` select.

| Object | Selects | Example |
| --- | --- | --- |
| `ie` / `ae` | an environment (inner / with `\begin` and `\end`) | `dae` deletes a whole `itemize` |
| `i$` / `a$` | inline maths | `ci$` rewrites what is between the dollars |
| `ic` / `ac` | a command | `dac` deletes `\textbf{...}` and its braces |
| `id` / `ad` | a delimiter pair, such as `\left( ... \right)` | |
| `iP` / `aP` | a section | |

**Changing things.**

| Keys | What it does |
| --- | --- |
| `cse` | Change the surrounding environment (`itemize` to `enumerate`). Type the new name. |
| `dse` | Delete the surrounding environment but keep its contents. |
| `csc` | Change the surrounding command (`\textbf` to `\emph`). |
| `tsf` | Toggle a fraction between `a/b` and `\frac{a}{b}`. |
| `tsc` | Toggle the star on a command or environment (`\section` / `\section*`). |
| `tsd` | Toggle `(...)` and `\left(...\right)`. |
| `cs$` | Change the surrounding maths (`$...$` to `\[...\]` or `equation`). |

**Motions.** `]]` and `[[` go to the next and previous section. `%` jumps between matching `\begin` and `\end`, or brackets.

## Snippets

Snippets that expand by themselves, so there is no key to press. Type the trigger and it turns into the longer text.

**In normal text:**

| Type | Get |
| --- | --- |
| `mk` | `$ $` with the cursor between the dollars |
| `dm` | a `\[ ... \]` display block |
| `beg` | `\begin{ }`, a blank line, and `\end{ }`. Type the environment name once and the `\end` copies it. Press `Tab` to move to the body. |

**Inside maths only** (between dollars, in `equation`, `align`, and so on):

| Type | Get |
| --- | --- |
| `fr` or `//` | `\frac{ }{ }` |
| `sq` | `\sqrt{ }` |
| `sum`, `int`, `lim` | `\sum_{n=1}^{\infty}`, `\int_{ }^{ }`, `\lim_{n \to \infty}` |
| `td`, `__` | `^{ }`, `_{ }` |
| `x2` | `x_2` (a letter followed by a digit becomes a subscript) |
| `->`, `=>`, `<=>` | `\to`, `\implies`, `\iff` |
| `<=`, `>=`, `!=`, `~~` | `\leq`, `\geq`, `\neq`, `\approx` |
| `xx`, `ooo` | `\times`, `\infty` |
| `;a` `;b` `;g` `;d` | `\alpha` `\beta` `\gamma` `\delta` |

More Greek follows the same pattern: `;e` is `\varepsilon`, `;z` `\zeta`, `;h` `\eta`, `;t` `\theta`, `;l` `\lambda`,
`;m` `\mu`, `;n` `\nu`, `;p` `\pi`, `;r` `\rho`, `;s` `\sigma`, `;f` `\varphi`, `;w` `\omega`. Capitals are `;G` `\Gamma`,
`;D` `\Delta`, `;T` `\Theta`, `;L` `\Lambda`, `;S` `\Sigma`, `;W` `\Omega`.

Maths snippets do nothing in text, so typing `fr` in a sentence is safe. If one fires when you did not want it, press `u`
to undo it, then carry on.

**Jumping between the blanks.** After `fr` the cursor is in the numerator. Press `Tab` to go to the denominator, `Tab`
again to leave the snippet. `Shift-Tab` goes back. When no snippet is active, `Tab` is just a tab.

To add your own, edit `nvim/lua/tex_snippets.lua`. The `math("trigger", "replacement")` lines are the easiest to copy.

## Completion and navigation (texlab)

Completion appears as you type. Useful places to see it:

- `\cite{` lists the keys from your `.bib` file. For that to work the bibliography must be named in the document
  with `\bibliography{refs}` or `\addbibresource{refs.bib}`.
- `\ref{` lists the `\label{}`s in the document.
- `\usepackage{` lists packages. `\` followed by letters lists commands.

Press `Ctrl-n` / `Ctrl-p` to move in the menu and `Ctrl-y` to accept, or `Ctrl-e` to dismiss it.

Neovim's built-in language-server keys also work here:

| Keys | What it does |
| --- | --- |
| `K` | Show documentation or the content under the cursor |
| `Ctrl-]` | Go to a definition, such as the `\label` for a `\ref` |
| `grr` | Find all references |
| `grn` | Rename (a label, say) everywhere |
| `gra` | Code actions |
| `]d` / `[d` | Next / previous diagnostic |

## Reading comfortably

- **Symbol concealment.** `\alpha` shows as `α`, `\to` as `→`, and `\textbf{word}` shows the word in bold. The line you are
  editing stays concealed in normal mode, and turns raw as soon as you press `i`. To see everything raw while you
  read, run `:set conceallevel=0`.
- **Spelling.** Misspelt words are underlined. `]s` and `[s` jump between them, `z=` suggests fixes, and `zg` adds a word
  to your dictionary. Harper adds grammar hints on top; read them as suggestions.
- **Wrapping.** Long lines wrap at word boundaries, and `j`/`k` move by screen line in prose files.

## When something goes wrong

| Symptom | Try |
| --- | --- |
| No PDF after `\lv` | `\lo` to read the compiler output. The usual cause is a missing package: see Setup. |
| Errors you cannot find | `\le` for the list, or `Space x x`. |
| Strange leftovers after you fix an error | `\lc` to clean, then save again. |
| Compile is not running | `:VimtexInfo`, or toggle with `\ll`. |
| `fr` and friends do nothing | You are in text, not maths. Check that you are between `$ $` or inside `equation`. |
| No completion, no diagnostics | `:checkhealth vim.lsp`, and `which texlab`. Run `./install.sh` if it is missing. |
| Symbols are not concealed | `:set conceallevel?` should say 2. Tex files must not use treesitter highlighting; see `DESIGN.md`. |

## Not set up

- Inverse search (click in Skim to jump to the source line).
- Formatting on save (`latexindent`).
- Grammar checking that understands LaTeX commands; Harper may flag text inside commands.
