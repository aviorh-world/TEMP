package com.aviorh.mygames;

import android.os.Bundle;
import android.webkit.WebView;

import androidx.activity.OnBackPressedCallback;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugin: on-device word check for the talking game (no audio leaves the device).
        registerPlugin(OnDeviceSpeechPlugin.class);
        super.onCreate(savedInstanceState);

        // Back closes an open dialog, or goes game -> stages -> menu (kgBack in js/app.js).
        // Only when there is nowhere to go back to does the app move to the background.
        getOnBackPressedDispatcher().addCallback(this, new OnBackPressedCallback(true) {
            @Override
            public void handleOnBackPressed() {
                WebView web = getBridge() == null ? null : getBridge().getWebView();
                if (web == null) {
                    moveTaskToBack(true);
                    return;
                }
                web.evaluateJavascript("(window.kgBack ? !!window.kgBack() : false)", handled -> {
                    if ("true".equals(handled)) return;
                    if (web.canGoBack()) web.goBack();
                    else moveTaskToBack(true);
                });
            }
        });
    }
}
