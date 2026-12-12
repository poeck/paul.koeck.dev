# Portfolio content

## Publishing a write-up

Keep confidential work and its assets in the ignored `draft/` folder at the repository root. Files in `public/` are served directly. A visibility flag cannot protect content in Git history.

For an approved report, add the MDX file to `src/content/writeups/` and set `published: true`. The homepage shows the three most recent reports. The build checks the public files, report images, RSS, and Pagefind fragments against the published entries.

For a substantive revision, set `updated: 2026-06-15` to the actual revision date. A date after publication appears in the byline and article metadata. Leave it out for the first publication.

Give screenshots descriptive alt text. Unlinked images with alt text open in the viewer automatically. Add `data-no-zoom` to exclude an image.

To show the resolution time, add milestones to the optional timeline in frontmatter. Keep the dates quoted. Use `resolved` for a closed report or `fixed` for a confirmed fix. Disclosure approval is a separate event.

```yaml
timeline:
  - date: "2024-12-21"
    title: Report submitted
    milestone: reported
  - date: "2025-01-15"
    title: Report resolved
    milestone: resolved
  - date: "2025-02-10"
    title: Public disclosure approved
```

Place the timeline anywhere in the article using the existing component.

```mdx
import Timeline from "../../components/Timeline.astro";

## Timeline

<Timeline events={frontmatter.timeline} />
```

Inline event arrays still work. Only frontmatter milestones affect the header.

## Projects

Set `year` to the year you started working on the project. The default order uses `active` and `order`. The year sort applies to the secondary list and puts undated projects last. Leave out `url` for retired destinations. Share images are generated on build.

Run `pnpm --filter web check-links` to check the linked projects and inline destinations. The weekly GitHub workflow flags HTTP failures, domain changes, suspected holding pages and unexpected project titles for manual review. A passing response cannot establish domain ownership.
