# Shaid Hasan · Homepage

Edit the files in [content](content/) directly on GitHub or locally. Commit and push to the Pages branch. No build step is needed. Preview with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Opening index.html directly will prevent the browser from loading Markdown.

- [Theme](theme.css) — edit the homepage font sizes, layout, colors, spacing and image settings. Save changes and refresh the local preview with Command-R. Keep the server running while editing. Stop it with Control-C.
- [Profile](content/profile.md) — first image, linked icons, bullet list of interests, then the statement. Put a new portrait in images/ and change the filename. The full photo fits inside a square. For edge-to-edge framing use a square source image.
- [About](content/about.md) — use one # heading for your name and blank lines between paragraphs.
- [News](content/news.md) — Use one # heading per year and a ## heading per date, followed by the news text. For example, under # 2026 change ## Oct 21? to ## Oct 12 when confirmed. The question mark flags a temporary day. Entries appear in file order.
- [Navigation](content/navigation.md) — one Markdown link per tab. Replace documents/CV.pdf to update both CV links.
- [Selected publications](content/selected-publications.md) — copy the block below. Each ## starts a card. Move the entire block to reorder. Omit unavailable links and optional Highlight lines. Use [Website](URL) for a project site.

```md
## My paper title
Image: robot.jpg

Authors: **Shaid Hasan**, Coauthor Name

Venue: Full conference name (abbreviation) and year

Highlight: Oral Presentation

[Paper](https://doi.org/your-doi)
[PDF](documents/papers/robot.pdf)
[Website](https://example.org/project)
[Video](https://example.org/video)
[Code](https://example.org/code)

BibTeX: robot.bib

---
```

Place robot.jpg in images/publications/. Replace the entire demo.png#… value with the filename. The three temporary thumbnails display regions of the supplied mockup. Use a wide image around 1.9:1. Other paths are relative to the repository root. Use filenames without spaces. Write a literal contribution star as `\*`.

## Other pages

- [Publications](content/publications.md) uses one # heading per category. This list is independent of the homepage. Add new cards in descending year order within each category. Reordering [Selected Publications](content/selected-publications.md) only changes the homepage. Update both blocks when changing shared details. Use Paper for the publisher, PDF for a shared file, and Website for the project. Store one citation per file in [content/bibtex](content/bibtex/) and reference the same filename in both cards. Omit the BibTeX line when no record is available. Leave Image: empty for a blank slot.
- [Projects](content/projects.md) uses a ## title, one or two Markdown images on separate lines, one paragraph and a final line of links. Image alt text appears as the caption. Use repository-relative paths.
- [Services](content/services.md) starts with academic service. Each bullet separates venue, years and optional recognition with vertical bars. Subsequent # groups contain cards.
- [Awards](content/awards.md) and service cards use a ## title, then the year on its own line, then details. Bold and links work on each line.
- [Navigation](content/navigation.md) controls the visible tab labels. Keep the hash destinations unchanged. The previous archive.html is no longer used by these tabs.

The site renders trusted Markdown with the bundled [Marked](vendor/LICENSE.md) library. JavaScript is required.
