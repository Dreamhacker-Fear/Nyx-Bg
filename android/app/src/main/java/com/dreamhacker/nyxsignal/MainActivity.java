package com.dreamhacker.nyxsignal;
import android.app.Activity;
import android.app.WallpaperManager;
import android.content.ComponentName;
import android.content.Intent;
import android.os.Bundle;
import android.view.Gravity;
import android.view.ViewGroup;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.widget.Button;
import android.widget.LinearLayout;
import android.widget.TextView;
public class MainActivity extends Activity {
 @Override public void onCreate(Bundle state) {
  super.onCreate(state);
  getWindow().setStatusBarColor(0xFF000000); getWindow().setNavigationBarColor(0xFF000000);
  LinearLayout root=new LinearLayout(this); root.setOrientation(LinearLayout.VERTICAL); root.setBackgroundColor(0xFF000000);
  WebView preview=new WebView(this); preview.setBackgroundColor(0xFF000000); WebSettings s=preview.getSettings(); s.setJavaScriptEnabled(true); s.setDomStorageEnabled(true); preview.loadUrl("file:///android_asset/index.html");
  root.addView(preview,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,0,1));
  TextView title=new TextView(this); title.setText("NYX SIGNAL  ·  LIVE WALLPAPER"); title.setTextColor(0xFFE9EEF2); title.setGravity(Gravity.CENTER); title.setPadding(16,18,16,8); root.addView(title);
  Button apply=new Button(this); apply.setText("Set wallpaper");
  apply.setOnClickListener(v->{Intent i=new Intent(WallpaperManager.ACTION_CHANGE_LIVE_WALLPAPER); i.putExtra(WallpaperManager.EXTRA_LIVE_WALLPAPER_COMPONENT,new ComponentName(this,NyxWallpaperService.class)); startActivity(i);});
  root.addView(apply,new LinearLayout.LayoutParams(ViewGroup.LayoutParams.MATCH_PARENT,ViewGroup.LayoutParams.WRAP_CONTENT)); setContentView(root);
 }
}
