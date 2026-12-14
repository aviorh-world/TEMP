// Pin the audit to the locked plugin version. A source mismatch stops the build rather
// than silently reinstating the upstream fallback to a default device voice.
import { readFileSync, writeFileSync } from 'node:fs';
const root = new URL('../node_modules/@capacitor-community/text-to-speech/', import.meta.url);
const { version } = JSON.parse(readFileSync(new URL('package.json', root), 'utf8'));
if (version !== '6.1.0') throw new Error('Re-audit the local TTS patch for the updated plugin');
const java = 'android/src/main/java/com/getcapacitor/community/tts/';
function patch(name, changes) {
  const url = new URL(name, root);
  let text = readFileSync(url, 'utf8');
  for (const [from, to] of changes) {
    if (text.includes(to)) continue;
    if (text.split(from).length !== 2) throw new Error(`Local TTS patch does not match ${name}`);
    text = text.replace(from, to);
  }
  writeFileSync(url, text);
}
patch(java + 'TextToSpeechPlugin.java', [
  ['int voice = call.getInt("voice", -1);', 'String voice = call.getString("voiceURI", "");'],
]);
patch(java + 'TextToSpeech.java', [
  ['        int voice,\n        String callbackId,\n        SpeakResultCallback resultCallback\n', '        String voice,\n        String callbackId,\n        SpeakResultCallback resultCallback\n'],
  ['        int voice,\n        String callbackId,\n        SpeakResultCallback resultCallback,', '        String voice,\n        String callbackId,\n        SpeakResultCallback resultCallback,'],
  [`        requests.put(callbackId, resultCallback);

        Locale locale = Locale.forLanguageTag(lang);`, `        final Set<Voice> available = tts.getVoices();
        Voice selected = null;
        if (available != null) {
            for (Voice candidate : available) {
                if (candidate.getName().equals(voice) && !candidate.isNetworkConnectionRequired()
                    && candidate.getLocale().toLanguageTag().equalsIgnoreCase(lang)) {
                    selected = candidate;
                    break;
                }
            }
        }
        if (selected == null || tts.setVoice(selected) != android.speech.tts.TextToSpeech.SUCCESS) {
            resultCallback.onError();
            return;
        }
        Voice active = tts.getVoice();
        if (active == null || !active.getName().equals(voice) || active.isNetworkConnectionRequired()) {
            resultCallback.onError();
            return;
        }
        requests.put(callbackId, resultCallback);`],
  [`        tts.setLanguage(locale);
        tts.setSpeechRate(rate);
        tts.setPitch(pitch);

        if (voice >= 0) {
            ArrayList<Voice> supportedVoices = getSupportedVoicesOrdered();
            if (voice < supportedVoices.size()) {
                Voice newVoice = supportedVoices.get(voice);
                int resultCode = tts.setVoice(newVoice);
            }
        }
        tts.speak(text, queueStrategy, ttsParams, callbackId);`, `        tts.setSpeechRate(rate);
        tts.setPitch(pitch);
        if (tts.speak(text, queueStrategy, ttsParams, callbackId) != android.speech.tts.TextToSpeech.SUCCESS) {
            requests.remove(callbackId);
            resultCallback.onError();
        }`],
]);
const swift = 'ios/Sources/TextToSpeechPlugin/';
patch(swift + 'TextToSpeechPlugin.swift', [
  ['let voice = call.getInt("voice") ?? -1', 'let voice = call.getString("voiceURI") ?? ""'],
]);
patch(swift + 'TextToSpeech.swift', [
  ['_ voice: Int, _ queueStrategy:', '_ voice: String, _ queueStrategy:'],
  [`        self.calls.append(call)

        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = AVSpeechSynthesisVoice(language: lang)`, `        guard let selected = AVSpeechSynthesisVoice(identifier: voice), selected.language == lang else {
            call.reject("Requested voice is not available")
            return
        }
        self.calls.append(call)

        let utterance = AVSpeechUtterance(string: text)
        utterance.voice = selected`],
  [`        // Find the voice associated with the voice parameter if a voice specified.
        // If the specified voice is not available we will fall back to default voice rather than raising an error.
        if voice >= 0 {
            let allVoices = AVSpeechSynthesisVoice.speechVoices()
            if voice < allVoices.count {
                utterance.voice = allVoices[voice]
            }
        }

        synthesizer.speak(utterance)`, '        // Only speak with the explicitly resolved voice.\n        synthesizer.speak(utterance)'],
]);
