# Chords

Public URL: https://vkonton.github.io/chords/

The songbook is served by the existing GitHub Pages/Jekyll setup. `/dimotika/` redirects here and preserves song/key parameters. The interface is English; song titles and lyrics remain Greek. Reading, transposing and playing recordings require no account.

The September 2026 research supplies 31 traditional lyric texts (including one score-based rehearsal arrangement), 7 instrumental entries, 4 external lyric links (Γιάντα covers only half of its medley), and 9 entries still requiring reliable text or version identification, alongside the existing Rachoula chart. Six Kithara chart bodies were inspected and compared with other sources. Γιάννη uses the identified helmiaut score arrangement; Σηλυβριανός uses an explicitly labelled vocal variant. Neither is presented as an exact transcription of the linked recording. See [the Kithara follow-up](research/KITHARA-FOLLOWUP.md) for agreements, discrepancies and remaining gaps.

Permanent saves use a private GitHub App and a small Cloudflare Worker. The website stays on GitHub Pages. Only the owner, `vkonton`, can save. The GitHub App must be installed on `vkonton/vkonton.github.io` with Contents write permission. There is no manual GitHub editor or clipboard save step.

- `charts/*.txt` holds 52 traditional songs and 30 rebetika. Put chords in brackets, as in `[Dm]πάνω`. Use a blank line between verses, `## Κουπλέ` for a heading and `[Dm] [Gm] [Dm]` for a line of chords. Use `{key: unknown}` until a source key is selected.
- `collections.mjs` combines `songs.mjs` (Παραδοσιακά) and `rembetika.mjs` (Ρεμπέτικα). A song ID selects the collection and stays fixed when a song moves in the list.
- `song-ids.mjs`: explicit list of song IDs accepted by the editor and save service.
- `research/`: song-by-song evidence, unresolved variants and unverified Kithara candidates.
- `music.mjs`, `songbook.mjs`: transposition and rendering.
- `chart.mjs`: notation validation and latest-file loading.
- `editor.mjs`, `auth.mjs`: draft recovery, preview, login and direct saving.
- `auth-config.mjs`: public authentication-service URL; no secrets.
- `audio/pano-se-psili-rachoula.m4a`: the user's original 48-second AAC recording. Transposing the displayed chords does not change its pitch.
- `audio/mantili-kalamatiano.wav`: the user's 2:11 Studio mix, exported at 110 BPM as stereo 48 kHz, 24-bit lossless WAV with the current track mutes, volumes, and automation. The website plays the exported file without tempo or gain changes.
- `../_chords-auth/`: service code and deployment instructions (excluded from the Pages site by Jekyll's underscore convention).

For **Πάνω σε ψηλή ραχούλα**, the chord progression was corrected by the user: hold Dm through the first two lines, then Dm–E–Dm on each of the next two lines. The same pattern is applied to the following verses. Chord-to-syllable placement is an editorial alignment, not a timed transcription. These provenance notes are kept here rather than on the performance page:

- Traditional [lyrics](https://el.wikisource.org/wiki/Πάνω_σε_ψηλή_ραχούλα).
- The earlier chart extrapolated from a [publisher's public sample](https://www.nakas.gr/el/proionta/partitoures-online/gia-ola-ta-organa/dimotika-tragoudia/filippos-nakas-pano-se-psili-rachoula_570432/) and unrelated modal research. Its opening changes and D-major/C cadences were incorrect for the user's arrangement and have been removed. The current chart follows the user's correction, not those sources.

Song links use `?song=song-02` through the catalogue, with Rachoula keeping `?song=pano-se-psili-rachoula`; add `&key=E` for a chart with a known source key. Lyrics-only links omit the key. Encode a sharp as `%23` in URLs. Key changes are local to the browser, and do not change the audio recording or Google Sheet. The Google Sheet is a set list linking to the songbook; it is not a live source of chart data.

## Ρεμπέτικα

[Open the first chart](https://vkonton.github.io/chords/?song=rembetika-01). The opening line uses the same chord-over-syllable layout as Παραδοσιακά. The section progressions below it are simplified guides. **Full lyrics** loads the credited source below the chart in a sandboxed frame. The text in that frame stays on the source site.

In **Edit**, you can replace the guide with your own complete sheet. Select its source key. If the chords are on separate lines above the words, **Align chords** converts their column positions to bracket notation. Check the preview, especially where a chord falls inside a word. **Use on this device** keeps a reading copy in this browser without publishing it. **View public chart** returns to the site version. Shared links always use the public text. Use **Save** for material you have permission to publish.

Opening a song from the list or with **Next** and **Previous** selects its set key, even after a previous transposition. An explicit `&key=` in a shared link still takes priority. The reset button restores the set key. Τι σου ’κανα και πίνεις opens in B minor and also has shortcuts for A minor and D minor. The traditional collection keeps its previous per-song preferences.

Each entry links to Kithara.to. The first six Kithara charts were accessible for comparison. The other charts use the additional sources in **Sources & version notes**. The version of Το βουνό needs confirmation. Ατσιγγάνα and Εφουμέρναμ’ ένα βράδυ have provisional, automatically estimated changes.

## Editing and saving

1. Select **Παραδοσιακά** or **Ρεμπέτικα**, open **Songbook** and pick a title. Click **Edit** to revise the lyrics and chords. Select the **Source key** to enable transposition.
2. Click **Preview** to check the chart in the selected display key.
3. Click **Sign in with GitHub** once per session. Your draft and selected key survive the redirect.
4. Click **Save**. The service checks the latest file and commits your exact edited text to `master`. GitHub Pages publishes it shortly afterward. No second commit screen is needed.

Drafts stay in local browser storage, including drafts from the old `/dimotika/` page. Closing the editor does not publish a draft. A successful save clears it. **Load latest version** asks before discarding an edited draft. If a newer remote version conflicts, the service preserves the draft and refuses to overwrite it. If a save times out, it reads GitHub to check whether the commit succeeded before offering a retry.

The browser holds only an encrypted session credential in tab storage, for at most eight hours. GitHub tokens and the app secret are not exposed to browser JavaScript. **Sign out** revokes the GitHub token. The app uses no third-party scripts or analytics.

Preview: `python3 -m http.server 8000`, then `http://localhost:8000/chords/`.
Run `node --test chords/*.test.mjs _chords-auth/worker.test.mjs`. The auth service also has a Cloudflare runtime test described in its README.
