package com.aviorh.mygames;

import android.os.Bundle;

import com.getcapacitor.BridgeActivity;

public class MainActivity extends BridgeActivity {
    @Override
    public void onCreate(Bundle savedInstanceState) {
        // Local plugin: on-device word check for the talking game (no audio leaves the device).
        registerPlugin(OnDeviceSpeechPlugin.class);
        super.onCreate(savedInstanceState);
    }
}
