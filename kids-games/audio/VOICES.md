# Voices

Spoken lines play a recorded clip when one exists. Device text-to-speech is only the fallback.

## Hebrew

Clips in `audio/*.mp3`, mapped by `audio/manifest.js`, were generated with **ElevenLabs** (`eleven_v3`) by `tools/make-voice.mjs`. That script needs `ELEVENLABS_API_KEY`. ElevenLabs grants commercial use of audio you generate on a paid plan. There is no free Hebrew neural voice whose training data is clearly licensed for a commercial app (the public Piper Hebrew voice, `he_IL-saspeech`, is research / non-commercial). New Hebrew lines that are not in the manifest fall back to the device voice until you run `make-voice.mjs`.

## English and Spanish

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
