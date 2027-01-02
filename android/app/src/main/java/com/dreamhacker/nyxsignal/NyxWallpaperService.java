package com.dreamhacker.nyxsignal;

import android.app.Presentation;
import android.content.Context;
import android.hardware.display.DisplayManager;
import android.hardware.display.VirtualDisplay;
import android.service.wallpaper.WallpaperService;
import android.view.MotionEvent;
import android.view.SurfaceHolder;
import android.view.View;
import android.view.WindowManager;
import android.webkit.WebView;
import android.webkit.WebViewClient;

// The WebView lives on a private virtual display whose output is the wallpaper
// surface, so it renders hardware accelerated at the screen's own frame rate.
public class NyxWallpaperService extends WallpaperService {
    @Override
    public Engine onCreateEngine() {
        return new NyxEngine();
    }

    private final class NyxEngine extends Engine {
        private VirtualDisplay display;
        private Presentation presentation;
        private WebView web;

        @Override
        public void onCreate(SurfaceHolder holder) {
            super.onCreate(holder);
            setTouchEventsEnabled(true);
        }

        @Override
        public void onSurfaceChanged(SurfaceHolder holder, int format, int width, int height) {
            super.onSurfaceChanged(holder, format, width, height);
            release();
            DisplayManager manager = (DisplayManager) getSystemService(Context.DISPLAY_SERVICE);
            display = manager.createVirtualDisplay("nyx", width, height,
                    getResources().getDisplayMetrics().densityDpi, holder.getSurface(),
                    DisplayManager.VIRTUAL_DISPLAY_FLAG_OWN_CONTENT_ONLY
                            | DisplayManager.VIRTUAL_DISPLAY_FLAG_PRESENTATION);
            presentation = new Presentation(NyxWallpaperService.this, display.getDisplay());
            presentation.getWindow().addFlags(WindowManager.LayoutParams.FLAG_HARDWARE_ACCELERATED);
            web = new WebView(presentation.getContext());
            web.setBackgroundColor(0xFF000000);
            web.getSettings().setJavaScriptEnabled(true);
            web.getSettings().setDomStorageEnabled(true);
            web.getSettings().setMediaPlaybackRequiresUserGesture(false);
            web.getSettings().setAllowFileAccessFromFileURLs(true);
            // without a client the WebView hands "go to depth.html" to Android and stays on Signal
            web.setWebViewClient(new WebViewClient());
            web.loadUrl("file:///android_asset/index.html#wallpaper");
            presentation.setContentView(web);
            presentation.show();
            apply(isVisible());
        }

        @Override
        public void onTouchEvent(MotionEvent event) {
            if (web != null) {
                MotionEvent copy = MotionEvent.obtain(event);
                web.dispatchTouchEvent(copy);
                copy.recycle();
            }
        }

        @Override
        public void onVisibilityChanged(boolean visible) {
            apply(visible);
        }

        // stop animating while the wallpaper is hidden, to save battery
        private void apply(boolean visible) {
            if (web == null) return;
            web.setVisibility(visible ? View.VISIBLE : View.INVISIBLE);
            if (visible) web.onResume();
            else web.onPause();
        }

        @Override
        public void onSurfaceDestroyed(SurfaceHolder holder) {
            release();
            super.onSurfaceDestroyed(holder);
        }

        @Override
        public void onDestroy() {
            release();
            super.onDestroy();
        }

        private void release() {
            if (presentation != null) presentation.dismiss();
            if (web != null) web.destroy();
            if (display != null) display.release();
            presentation = null;
            web = null;
            display = null;
        }
    }
}
