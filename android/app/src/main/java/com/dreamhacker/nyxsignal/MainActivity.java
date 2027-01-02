package com.dreamhacker.nyxsignal;

import android.app.Activity;
import android.app.WallpaperManager;
import android.content.ClipData;
import android.content.ComponentName;
import android.content.Intent;
import android.net.Uri;
import android.os.Bundle;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.FrameLayout;

public class MainActivity extends Activity {
    private static final int PICK_IMAGE = 1;
    private ValueCallback<Uri[]> pending;

    @Override
    public void onCreate(Bundle state) {
        super.onCreate(state);
        getWindow().setStatusBarColor(0xFF1B1B1D);
        getWindow().setNavigationBarColor(0xFF232326);
        WebView web = new WebView(this);
        web.setBackgroundColor(0xFF1B1B1D);
        WebSettings settings = web.getSettings();
        settings.setJavaScriptEnabled(true);
        settings.setDomStorageEnabled(true);
        settings.setMediaPlaybackRequiresUserGesture(false);
        // the colour brush reads frames of the built-in clips; only bundled pages are ever loaded here
        settings.setAllowFileAccessFromFileURLs(true);
        web.setWebViewClient(new WebViewClient()); // keep page changes inside the app
        web.addJavascriptInterface(new Bridge(), "NyxAndroid");
        web.setWebChromeClient(new WebChromeClient() {
            @Override
            public boolean onShowFileChooser(WebView view, ValueCallback<Uri[]> callback, FileChooserParams params) {
                if (pending != null) pending.onReceiveValue(null);
                pending = callback;
                Intent pick = params.createIntent();
                if (params.getMode() == FileChooserParams.MODE_OPEN_MULTIPLE) pick.putExtra(Intent.EXTRA_ALLOW_MULTIPLE, true);
                try {
                    startActivityForResult(pick, PICK_IMAGE);
                } catch (android.content.ActivityNotFoundException e) {
                    pending = null;
                    return false;
                }
                return true;
            }
        });
        web.loadUrl("file:///android_asset/app.html");
        // Android 15 draws apps under the system bars, so keep the page clear of them
        FrameLayout root = new FrameLayout(this);
        root.setBackgroundColor(0xFF1B1B1D);
        root.addView(web);
        root.setOnApplyWindowInsetsListener((view, insets) -> {
            view.setPadding(insets.getSystemWindowInsetLeft(), insets.getSystemWindowInsetTop(),
                    insets.getSystemWindowInsetRight(), insets.getSystemWindowInsetBottom());
            return insets.consumeSystemWindowInsets();
        });
        setContentView(root);
    }

    @Override
    protected void onActivityResult(int request, int result, Intent data) {
        if (request == PICK_IMAGE && pending != null) {
            // some galleries answer with a list (ClipData) even for one picture
            Uri[] picked = null;
            if (result == RESULT_OK && data != null) {
                ClipData list = data.getClipData();
                if (list != null && list.getItemCount() > 0) {
                    picked = new Uri[list.getItemCount()];
                    for (int i = 0; i < picked.length; i++) picked[i] = list.getItemAt(i).getUri();
                } else if (data.getData() != null) {
                    picked = new Uri[] { data.getData() };
                }
            }
            pending.onReceiveValue(picked);
            pending = null;
        }
    }

    private class Bridge {
        @JavascriptInterface
        public void setWallpaper() {
            Intent intent = new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER);
            intent.putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,
                    new ComponentName(MainActivity.this, NyxWallpaperService.class));
            startActivity(intent);
        }
    }
}
