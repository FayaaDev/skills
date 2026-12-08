# Maintain the ManFath TikTok index

When the editor says **“index this TikTok”**, use the final export and follow the two steps below. The editing session can prepare the entry before upload. A public entry needs the original link after the video goes live.

## 1. At final export: prepare a private draft

- Use the exact edit being uploaded. Reuse a transcript or corrected captions if they match that cut. Otherwise transcribe the final MP4 locally. EditingStation's `tiktok transcribe` processes the project's selected timeline; use its output only if it matches the final cut. For a standalone final MP4, use the local transcription module below. The old `tiktok transcribe --single` flag is no longer supported.
- Draft a title and list the tools, models, or skills actually covered. For each, record the name, Arabic and English variants viewers are likely to use, and a short reason. Check uncertain names against the spoken audio or on-screen text. Mark each topic `explained` if the clip shows how it works, `mentioned` for a passing reference, or `title match only` if the title is the only evidence. Ignore generic hashtags.
- Keep the draft and full transcript under `~/.local/share/manfath-coverage/`. If the edit changes after review, recheck the draft and timestamps against the uploaded cut. Leave out timestamps you can't verify.

For a standalone MP4, set `CLIP` to its absolute path, `EDITING_STATION` to the local EditingStation checkout, and `WHISPER_MODEL` to a local multilingual Whisper model file. Then run:

```sh
mkdir -p "$HOME/.local/share/manfath-coverage"
draft=$(mktemp -d "$HOME/.local/share/manfath-coverage/draft.XXXXXXXX") &&
  ffmpeg -v error -nostdin -n -i "$CLIP" -vn -ar 16000 -ac 1 "$draft/speech.wav" &&
  uv run --project "$EDITING_STATION" python -m fayaaeditor.transcription.transcribe_chunks \
    "$CLIP" "$draft/speech.wav" "$WHISPER_MODEL" "$draft/words.json"
```

Read `segments[].words[]` in `words.json` for the recognized words and times.

## 2. After publication: review and regenerate

1. Open the original `https://www.tiktok.com/@manfathtech/video/<id>` link and confirm it shows the right cut. Keep the ID as a string. In the private `tiktok-catalog.json`, add or update the record keyed by that ID. Set `url`, `publishedAt` (UTC, like `2026-12-05T10:30:00.000Z`), and `caption` (the original caption, or `""` if absent). For evidence from the clip, set `transcript` to the corrected captions or transcript path and/or `timings` to the normalized `words.json` path. Use absolute paths for new entries.
2. Once the draft is reviewed, add its topic rows to the private `tiktok-reviewed.tsv`. Replace the rows for that ID when correcting an existing entry. The file uses pipes between fields and commas between aliases:

   ```text
   video-id|optional display title|Name,Arabic alias|brief evidence note|explained|00:12.340
   video-id||Another name,Arabic alias|brief evidence note|mentioned
   ```

   Set the display title on the first row only. Leave it blank to use the caption's text before the first hashtag. If a timestamp is included, use a word's `start_ms` from `words.json` on the posted cut, formatted as `MM:SS.mmm`. Omit the last field without a verified time. A title-only row does not need a transcript or timings.
3. From `ManFathTech/LandingPage/`, run `bun scripts/update-manfath-coverage.ts`. It writes `skills/manfath-coverage/assets/coverage-index.json` in the sibling `FayaaDev/skills` checkout. If the checkout is elsewhere, pass the path to its `skills/manfath-coverage/` directory as the final argument. Check for one entry with the original link and the expected evidence when you look up a reviewed alias.
4. Commit and push the reviewed index to `main` in `FayaaDev/skills` to publish it. Online lookups fetch the live index; no website deployment or reinstall is required. Viewers on older versions should run `npx skills update manfath-coverage` once to enable live lookups. Running the update again refreshes the bundled offline copy.

Monthly, compare the catalog with the live TikTok profile, check for missing posts and stale links, and refresh after reviewing any corrections. Keep raw captions, transcripts, working notes, and media out of the published assets.
