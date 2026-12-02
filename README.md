# metasplash

Stamp your name, copyright, and credits onto photos and MP3s right in your browser.

Lossless, local, and nothing gets uploaded. The friendly twin to [metaflush](https://github.com/pibulus/metaflush): metaflush wipes metadata, metasplash signs your work.

**[Try it live at metasplash.app](https://metasplash.app)**

![metasplash client-side EXIF and ID3 artwork signing tool](screenshots/hero.png)

## What it does
- **Photos (JPEG):** Writes Artist, Copyright, Caption, and Date into EXIF without re-encoding pixels.
- **Audio (MP3):** Writes Artist, Title, Album, Year, Copyright, URL, and Comment into ID3v2 tags.
- **Instant prefill:** Drop a file in, edit existing tags, and download the signed copy.

## Run it locally
```bash
git clone https://github.com/pibulus/metasplash.git
cd metasplash
npm install
npm run dev
```

Runs at `http://localhost:3006`. Built with SvelteKit, Svelte 5, `piexifjs`, and `browser-id3-writer`.

## License
[MIT](LICENSE). Built by [Pablo](https://madebypablo.app) in Melbourne and Bangkok.
