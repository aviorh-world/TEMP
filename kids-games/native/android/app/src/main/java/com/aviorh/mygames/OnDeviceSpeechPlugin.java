package com.aviorh.mygames;

import android.content.Intent;
import android.media.AudioFormat;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.os.ParcelFileDescriptor;
import android.speech.RecognitionListener;
import android.speech.RecognitionSupport;
import android.speech.RecognitionSupportCallback;
import android.speech.RecognizerIntent;
import android.speech.SpeechRecognizer;
import android.util.Base64;

import androidx.annotation.NonNull;
import androidx.annotation.RequiresApi;

import com.getcapacitor.JSArray;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

import java.io.FileOutputStream;
import java.io.IOException;
import java.util.ArrayList;
import java.util.List;
import java.util.Locale;

/**
 * Word check for the "talk with me" game, on the device only.
 * Uses SpeechRecognizer.createOnDeviceSpeechRecognizer (Android 13+), which never sends audio off the device,
 * and feeds it the child's finished recording through EXTRA_AUDIO_SOURCE, so the microphone is not opened twice.
 * If the device has no on-device recognizer, or the language pack is not installed, available() says false
 * and the game just plays the recording back without judging it.
 */
@CapacitorPlugin(name = "OnDeviceSpeech")
public class OnDeviceSpeechPlugin extends Plugin {
    private static final int MIN_SDK = 33;
    private static final long TIMEOUT_MS = 8000;
    private final Handler main = new Handler(Looper.getMainLooper());
    private SpeechRecognizer active;
    private ParcelFileDescriptor activeSource;

    @PluginMethod
    public void available(PluginCall call) {
        String lang = call.getString("lang", "en-US");
        if (Build.VERSION.SDK_INT < MIN_SDK) {
            answer(call, false, "android-too-old");
            return;
        }
        main.post(() -> checkSupport(call, lang));
    }

    @PluginMethod
    public void recognize(PluginCall call) {
        String b64 = call.getString("pcm");
        String lang = call.getString("lang", "en-US");
        Integer rate = call.getInt("sampleRate", 16000);
        if (Build.VERSION.SDK_INT < MIN_SDK) {
            result(call, null, "android-too-old");
            return;
        }
        if (b64 == null || b64.isEmpty()) {
            result(call, null, "no-audio");
            return;
        }
        final byte[] pcm;
        try {
            pcm = Base64.decode(b64, Base64.DEFAULT);
        } catch (IllegalArgumentException e) {
            result(call, null, "bad-audio");
            return;
        }
        main.post(() -> listen(call, lang, rate == null ? 16000 : rate, pcm));
    }

    @RequiresApi(api = MIN_SDK)
    private void checkSupport(PluginCall call, String lang) {
        try {
            if (!SpeechRecognizer.isOnDeviceRecognitionAvailable(getContext())) {
                answer(call, false, "no-on-device-recognizer");
                return;
            }
            final SpeechRecognizer probe = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
            Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
            intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
            final boolean[] done = { false };
            main.postDelayed(() -> {
                if (done[0]) return;
                done[0] = true;
                probe.destroy();
                answer(call, false, "timeout");
            }, 4000);
            probe.checkRecognitionSupport(intent, getContext().getMainExecutor(), new RecognitionSupportCallback() {
                @Override
                public void onSupportResult(@NonNull RecognitionSupport support) {
                    if (done[0]) return;
                    done[0] = true;
                    boolean ok = hasLanguage(support.getInstalledOnDeviceLanguages(), lang);
                    probe.destroy();
                    answer(call, ok, ok ? "" : "language-not-installed");
                }

                @Override
                public void onError(int error) {
                    if (done[0]) return;
                    done[0] = true;
                    probe.destroy();
                    answer(call, false, "error-" + error);
                }
            });
        } catch (Exception e) {
            answer(call, false, "exception");
        }
    }

    @RequiresApi(api = MIN_SDK)
    private void listen(PluginCall call, String lang, int rate, byte[] pcm) {
        stopActive();
        final ParcelFileDescriptor[] pipe;
        try {
            pipe = ParcelFileDescriptor.createPipe();
        } catch (IOException e) {
            result(call, null, "pipe");
            return;
        }
        final SpeechRecognizer recognizer;
        try {
            recognizer = SpeechRecognizer.createOnDeviceSpeechRecognizer(getContext());
        } catch (Exception e) {
            closeQuietly(pipe[0]);
            closeQuietly(pipe[1]);
            result(call, null, "no-on-device-recognizer");
            return;
        }
        active = recognizer;
        activeSource = pipe[0];
        final boolean[] done = { false };
        final Runnable[] finish = new Runnable[1];
        final List<String> heard = new ArrayList<>();
        final String[] failure = { null };
        finish[0] = () -> {
            if (done[0]) return;
            done[0] = true;
            if (active == recognizer) {
                active = null;
                activeSource = null;
            }
            try {
                recognizer.destroy();
            } catch (Exception ignored) {
            }
            closeQuietly(pipe[0]);
            result(call, heard, failure[0]);
        };
        recognizer.setRecognitionListener(new RecognitionListener() {
            @Override public void onReadyForSpeech(Bundle params) {}
            @Override public void onBeginningOfSpeech() {}
            @Override public void onRmsChanged(float rmsdB) {}
            @Override public void onBufferReceived(byte[] buffer) {}
            @Override public void onEndOfSpeech() {}
            @Override public void onPartialResults(Bundle partialResults) {}
            @Override public void onEvent(int eventType, Bundle params) {}

            @Override
            public void onError(int error) {
                failure[0] = "error-" + error;
                finish[0].run();
            }

            @Override
            public void onResults(Bundle results) {
                ArrayList<String> list = results == null ? null : results.getStringArrayList(SpeechRecognizer.RESULTS_RECOGNITION);
                if (list != null) heard.addAll(list);
                finish[0].run();
            }
        });
        Intent intent = new Intent(RecognizerIntent.ACTION_RECOGNIZE_SPEECH);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE_MODEL, RecognizerIntent.LANGUAGE_MODEL_FREE_FORM);
        intent.putExtra(RecognizerIntent.EXTRA_LANGUAGE, lang);
        intent.putExtra(RecognizerIntent.EXTRA_MAX_RESULTS, 5);
        intent.putExtra(RecognizerIntent.EXTRA_PREFER_OFFLINE, true);
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE, pipe[0]);
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_CHANNEL_COUNT, 1);
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_ENCODING, AudioFormat.ENCODING_PCM_16BIT);
        intent.putExtra(RecognizerIntent.EXTRA_AUDIO_SOURCE_SAMPLING_RATE, rate);
        try {
            recognizer.startListening(intent);
        } catch (Exception e) {
            failure[0] = "start";
            closeQuietly(pipe[1]);
            finish[0].run();
            return;
        }
        // The recording goes in through the pipe; closing it marks the end of the audio.
        final ParcelFileDescriptor writeEnd = pipe[1];
        new Thread(() -> {
            try (FileOutputStream out = new ParcelFileDescriptor.AutoCloseOutputStream(writeEnd)) {
                out.write(pcm);
                out.flush();
            } catch (IOException ignored) {
            }
        }, "on-device-speech-audio").start();
        main.postDelayed(() -> {
            if (failure[0] == null) failure[0] = "timeout";
            finish[0].run();
        }, TIMEOUT_MS);
    }

    private void stopActive() {
        if (active != null) {
            try {
                active.destroy();
            } catch (Exception ignored) {
            }
            active = null;
        }
        if (activeSource != null) {
            closeQuietly(activeSource);
            activeSource = null;
        }
    }

    private static boolean hasLanguage(List<String> langs, String wanted) {
        if (langs == null || wanted == null) return false;
        String want = Locale.forLanguageTag(wanted).getLanguage();
        for (String tag : langs) {
            if (tag == null) continue;
            if (tag.equalsIgnoreCase(wanted)) return true;
            if (Locale.forLanguageTag(tag.replace('_', '-')).getLanguage().equals(want)) return true;
        }
        return false;
    }

    private static void closeQuietly(ParcelFileDescriptor fd) {
        if (fd == null) return;
        try {
            fd.close();
        } catch (IOException ignored) {
        }
    }

    private static void answer(PluginCall call, boolean ok, String reason) {
        JSObject ret = new JSObject();
        ret.put("available", ok);
        ret.put("reason", reason);
        call.resolve(ret);
    }

    private static void result(PluginCall call, List<String> heard, String error) {
        JSObject ret = new JSObject();
        JSArray list = new JSArray();
        if (heard != null) for (String s : heard) list.put(s);
        ret.put("results", list);
        if (error != null) ret.put("error", error);
        call.resolve(ret);
    }

    @Override
    protected void handleOnDestroy() {
        main.post(this::stopActive);
        super.handleOnDestroy();
    }
}
