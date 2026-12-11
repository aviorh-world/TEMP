# Voices

Spoken lines play a recorded clip when one exists. Device text-to-speech is only the fallback.

## Hebrew

Clips in `audio/*.mp3`, mapped by `audio/manifest.js`, were generated with **ElevenLabs** (`eleven_v3`) by `tools/make-voice.mjs`. That script needs `ELEVENLABS_API_KEY`. ElevenLabs grants commercial use of audio you generate on a paid plan. There is no free Hebrew neural voice whose training data is clearly licensed for a commercial app (the public Piper Hebrew voice, `he_IL-saspeech`, is research / non-commercial). New Hebrew lines that are not in the manifest fall back to the device voice until you run `make-voice.mjs`. In December 2026 the missing lines were added (249 clips, same voice `cgSgspJ2msm6clMCkdW9` and settings): the boy forms, the language / girl-or-boy / stage / letter pickers, story, snake, garden, socks and bakery lines, numbers 11–100, and the Hebrew letter example words. `make-voice.mjs` keeps every clip already in `manifest.js` and never deletes files. It records only lines that have no clip yet (`--force` records again, `--dry-run` only lists).

## English and Spanish

Clips in `audio/el/en/` and `audio/el/es/`, mapped by `audio/voices-el.js` (`window.VOICE_LANG_EL`). `Voice.clip()` in `js/core.js` plays the clip for the line, and the device voice when there is none.

| Language | Voice | Model |
| --- | --- | --- |
| English | Jessica – Playful, Bright, Warm (premade, `cgSgspJ2msm6clMCkdW9`, the same voice as the Hebrew clips) | `eleven_v3`, `language_code: en` |
| Spanish | Kate – Playful Latina Storyteller (Voice Library, `U9tZtg3uJtVgXPkvosWR`, neutral Latin American) | `eleven_v3`, `language_code: es` |

Settings: stability 0.5, similarity 0.8, style 0.3, speaker boost, `mp3_44100_64`. File name: first 14 hex of `sha1("<voice>|eleven_v3|<lang>|<line>")`. Recorded December 2026.

New lines: `tools/make-voice-lang.mjs` reads the English and Spanish strings from `js/i18n.js` and `js/letter-words.js` and records only the ones that have no clip yet. It never deletes a clip and adds to `voices-el.js` instead of rewriting it. It needs Node and curl, no browser.

```bash
node tools/make-voice-lang.mjs --dry-run                 # lists the missing lines
ELEVENLABS_API_KEY=... node tools/make-voice-lang.mjs     # records them
```

## License

Every clip in the app was generated with ElevenLabs on the owner's paid account. ElevenLabs' terms: audio made while on a paid plan may be used commercially, and that right stays after the plan ends. Audio made on the free plan may not be used commercially and must credit elevenlabs.io. `eleven_v3` has been generally available (not beta) since February 2, 2026. Keep the receipts for the months the clips were made. A Voice Library voice (Kate) can carry extra terms set by its owner, so check its page in the account. No other voice engine is shipped. The Piper English and Spanish fallback clips were removed in December 2026, because every one of their lines already had an ElevenLabs clip and they were never played.
