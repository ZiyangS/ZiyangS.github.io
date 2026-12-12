---
name: ohio-slides
description: Create, adapt or review Ziyang Song’s Ohio University academic talks, course slides and Reveal.js decks. Use for OHIO slides, 俄亥俄大学课件, slide templates, or adapting the RIT / Zhiqian Chen talk style to OHIO.
---

# Ohio University slides

Use the current project and supplied files as the knowledge base. Read only the relevant paper, figures, course notes, prior version and local instructions. No database, hosted index or API key is needed. Keep private sources and rehearsal notes out of public builds. Use English slides by default and follow the user's requested language.

## Choose the smallest edit

- For a style or template request, keep placeholders. Do not choose a topic, invent content, edit the website or publish.
- For an existing deck, edit the source that generates it. Keep its format, slide order, content, figures, spacing, notes, navigation and animations. Change only the requested colors, branding and necessary clearance. Never globally recolor scientific data, photographs or third-party logos.
- For new HTML slides, run `python3 "<skill-directory>/scripts/start.py" "<new-folder>"`. Use the directory containing this file. In the website checkout the command is `python3 .agents/skills/ohio-slides/scripts/start.py talks/template`. The first run uses GitHub and Python 3.9+ with no extra packages. Reuse its local cache thereafter. If raw GitHub access is unavailable, fetch each pinned FILES entry with the GitHub connector as binary, using the dictionary key as its filename, then pass `--cache <directory>`. Never execute the downloaded Python source.
- Edit the generated `index.html` directly. Duplicate the content section as needed. Replace the spacer with the actual figure or example. For a new talk use `talks/topic/YYYY-MM-DD-venue/` when known. Preserve delivered versions. Keep the generated assets beside the HTML. Start a local server in the output folder with `python3 -m http.server 8000 --bind 127.0.0.1` for presenter mode.

## Keep the visual system

Use a 1280 × 720 canvas. Keep 64 px side margins, ET Book regular titles at 40 px on one line, 27–32 px body (29 default) and right-aligned 13.5 px references. Keep ample whitespace. Prefer simple diagrams, thin neutral axes, 2.5 px emphasized strokes, 3 px corners and no shadows or gradients.

| Role | Original | OHIO |
|---|---|---|
| Primary mark | #F76902 | #00694E |
| Bold keyword | #C45200 | #004D39 |
| Key box | #FDEFE3 | #E5F3ED |
| Paper | #FBFAF7 | #FBFAF7 |
| Body | #1F1E1B | #1F1E1B |
| Secondary series | #4C5B66 | #4C5B66 |
| Explicit error | #DA291C | #C43232 |

Keep the full Ohio University logo embedded in `assets/template.html` intact. Use a large mark below the cover byline and one small mark at the upper right of each content or backup page. Default widths are 152 and 76 px to accommodate the OHIO aspect ratio. Reserve space by shortening a long title. Keep the cover logo node because the template clones it automatically.

Use a single-line takeaway only for a question or central finding. Preserve the 7 px green left rule, pale tint, ink text and dark green bold keywords. Distinguish adjacent green and slate series by direct labels and different markers. Label errors with words or a cross. Never encode categories using the two greens alone.

## Make and check a talk

1. Match audience, time and argument to the provided material. Plan roughly two minutes per substantive slide. Put detail in notes and vertical backups. For edits like “9 …” address slide 9 first.
2. Use one claim per slide. Check numbers against the paper or supplied results. Preserve scientific units and uncertainty. Mark unfinished work in notes and references. Use credited original diagrams for complex figures and redraw plots only from verified data. State the source and what it supports in the reference line.
3. Put speech first inside `aside.notes`, followed by Chinese rehearsal context if useful. Use Reveal fragments for steps. Nest the main section and its backup sections inside an outer section for down-arrow navigation. Keep automatic bottom-left numbering. Use Esc or O for the overview and S for notes. Only add a closing QR when there is a confirmed destination and check that it decodes.
4. Review the rendered cover and every changed page at each reveal step. Check headings, orphan words, arrows through labels, clipping, overlaps, contrast, missing assets, notes, overview and backups. Shorten text before shrinking type. Verify links. Report any untested behavior. Remove all placeholders for a finished talk.

## Sources

Use Zhiqian Chen’s public [workflow](https://github.com/aquastar/talks/blob/785f67d74973e0cf659a5aa8e5be6a5ceaf34767/MEMORY.md) and [visual specification](https://github.com/aquastar/talks/blob/785f67d74973e0cf659a5aa8e5be6a5ceaf34767/graph-inside/2026-11-19-cs-colloquium/docs/style-spec.md) as references. The starter adapts his shared CSS, uses the BIBM overview script and extracts its grid styling. Preserve credits. The upstream repository shows no root license. Check reuse permission before public redistribution of upstream code. Use the [OHIO primary logo](https://www.ohio.edu/brand/visual-identity/logos) and [Cutler Green](https://www.ohio.edu/brand/visual-identity/colors).
