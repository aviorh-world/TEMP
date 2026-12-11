# Voices

Spoken lines play a recorded clip when one exists. Device text-to-speech is only the fallback.

## Hebrew

Clips in `audio/*.mp3`, mapped by `audio/manifest.js`, were generated with **ElevenLabs** (`eleven_v3`) by `tools/make-voice.mjs`. That script needs `ELEVENLABS_API_KEY`. ElevenLabs grants commercial use of audio you generate on a paid plan. There is no free Hebrew neural voice whose training data is clearly licensed for a commercial app (the public Piper Hebrew voice, `he_IL-saspeech`, is research / non-commercial). New Hebrew lines that are not in the manifest fall back to the device voice until you run `make-voice.mjs`. In December 2026 the missing lines were added (249 clips, same voice `cgSgspJ2msm6clMCkdW9` and settings): the boy forms, the language / girl-or-boy / stage / letter pickers, story, snake, garden, socks and bakery lines, numbers 11–100, and the Hebrew letter example words. `make-voice.mjs` keeps every clip already in `manifest.js` and never deletes files. It records only lines that have no clip yet (`--force` records again, `--dry-run` only lists).

## English and Spanish: ElevenLabs (preferred)

`audio/el/en/` and `audio/el/es/`, mapped by `audio/voices-el.js` (`window.VOICE_LANG_EL`). `Voice.clip()` in `js/core.js` checks this map first, then the Piper map below, then the device voice.

| Language | Voice | Model | Clips |
| --- | --- | --- | --- |
| English | Jessica – Playful, Bright, Warm (premade, `cgSgspJ2msm6clMCkdW9`, the same voice as the Hebrew clips) | `eleven_v3`, `language_code: en` | 709 (every line in `voices-lang.js`) |
| Spanish | Kate – Playful Latina Storyteller (Voice Library, `U9tZtg3uJtVgXPkvosWR`, neutral Latin American) | `eleven_v3`, `language_code: es` | 722 (every line in `voices-lang.js`) |

Settings: stability 0.5, similarity 0.8, style 0.3, speaker boost, `mp3_44100_64`. File name: first 14 hex of `sha1("<voice>|eleven_v3|<lang>|<line>")`. Recorded December 2026 on a paid ElevenLabs plan (commercial use allowed). A new English or Spanish line without an ElevenLabs clip still plays its Piper clip.

## English and Spanish: Piper (fallback)

Generated offline with **Piper TTS 1.8** (`tools/make-piper.py`). The engine is GPL-3.0-or-later. We do not ship the engine, only the wav/mp3 it writes.

| Language | Voice | Speaker | Dataset license | Notes |
| --- | --- | --- | --- | --- |
| English | `en_US-ljspeech-medium` | Linda Johnson (LJ Speech), one female speaker | Public domain ([LJ Speech](https://keithito.com/LJ-Speech-Dataset/)) | Trained from scratch. Card: Bryce Beattie. |
| Spanish | `es_ES-sharvard-medium` | Female speaker `F` (id 1) | CC BY 3.0 ([Sharvard](https://datashare.ed.ac.uk/handle/10283/574)) | Fine-tuned from `en_US-hifi_tts_92-medium` (Cori Samuel, [Hi-Fi TTS](https://www.openslr.org/109/), CC BY 4.0). |

Attribution for the app: English voice from the public-domain LJ Speech dataset. Spanish voice from the Sharvard corpus (CC BY 3.0) fine-tuned from Hi-Fi TTS reader 92, Cori Samuel (CC BY 4.0).

Piper’s own note: whether a trained model is a derivative of its recordings is legally unsettled. These two voices are on Piper’s commercial-use list because every dataset in the chain allows commercial use. This is not legal advice.

## Regenerate

```bash
pip install piper-tts   # 1.8 or newer, so the Spanish model loads
python3 tools/make-piper.py
```

The script downloads the two voice models into `tools/.voices/` (not committed), reads English and Spanish strings from `js/i18n.js` and `js/letter-words.js`, and writes `audio/en/`, `audio/es/`, and `audio/voices-lang.js`. It skips files that already exist. `--force` rebuilds them.
