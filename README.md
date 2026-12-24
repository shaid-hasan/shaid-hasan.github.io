# Shaid Hasan · Homepage

Edit the files in [content](content/) directly on GitHub or locally. Commit and push to the Pages branch. No build step is needed. Preview with `python3 -m http.server 8000 --bind 127.0.0.1` and open http://127.0.0.1:8000/. Opening index.html directly will prevent the browser from loading Markdown.

- [Profile](content/profile.md) — first image, linked icons, bullet list of interests, then the statement. Put a new portrait in images/ and change the filename. Only the original profile.png has a custom zoom.
- [About](content/about.md) — use one # heading for your name and blank lines between paragraphs.
- [News](content/news.md) — add a ## date heading and text above the first item. Entries appear in file order.
- [Navigation](content/navigation.md) — one Markdown link per tab. Replace documents/CV.pdf to update both CV links.
- [Selected publications](content/selected-publications.md) — copy the block below. Each ## starts a card. Move the entire block to reorder. Omit any links you do not have.

```md
## My paper title
Image: robot.jpg

Authors: **Shaid Hasan**, Coauthor Name

Venue: Conference name and year

[Paper](documents/papers/robot.pdf)
[Video](https://example.org/video)
[Code](https://example.org/code)

---
```

Place robot.jpg in images/publications/. Replace the entire demo.png#… value with the filename. The three temporary thumbnails display regions of the supplied mockup. Use a wide image around 1.9:1. Other paths are relative to the repository root. Use filenames without spaces. Write a literal contribution star as `\*`.

The remaining tabs use sections of archive.html from the previous design until dedicated pages are built. Its publication list is separate. The homepage loads trusted repository Markdown using the bundled [Marked](vendor/LICENSE.md) library and requires JavaScript.
