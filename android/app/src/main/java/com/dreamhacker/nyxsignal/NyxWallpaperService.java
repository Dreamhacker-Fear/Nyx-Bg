package com.dreamhacker.nyxsignal;
import android.service.wallpaper.WallpaperService;
import android.view.SurfaceHolder;
import android.view.MotionEvent;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.graphics.Bitmap;
import android.graphics.Canvas;
import android.os.Handler;
import android.os.Looper;
public class NyxWallpaperService extends WallpaperService {
 @Override public Engine onCreateEngine(){return new NyxEngine();}
 private final class NyxEngine extends Engine {
  private final Handler handler=new Handler(Looper.getMainLooper()); private WebView web; private Bitmap frame; private boolean visible; private int width=1,height=1;
  private final Runnable render=new Runnable(){public void run(){if(!visible)return;drawFrame();handler.postDelayed(this,33);}};
  NyxEngine(){setTouchEventsEnabled(true);web=new WebView(NyxWallpaperService.this);WebSettings s=web.getSettings();s.setJavaScriptEnabled(true);s.setDomStorageEnabled(false);web.setBackgroundColor(0xFF000000);web.loadUrl("file:///android_asset/index.html");}
  @Override public void onSurfaceChanged(SurfaceHolder holder,int format,int w,int h){super.onSurfaceChanged(holder,format,w,h);width=Math.max(1,w);height=Math.max(1,h);web.measure(android.view.View.MeasureSpec.makeMeasureSpec(width,android.view.View.MeasureSpec.EXACTLY),android.view.View.MeasureSpec.makeMeasureSpec(height,android.view.View.MeasureSpec.EXACTLY));web.layout(0,0,width,height);if(frame!=null)frame.recycle();frame=Bitmap.createBitmap(width,height,Bitmap.Config.ARGB_8888);drawFrame();}
  @Override public void onTouchEvent(MotionEvent event){if(web!=null){MotionEvent copy=MotionEvent.obtain(event);try{web.dispatchTouchEvent(copy);}finally{copy.recycle();}}super.onTouchEvent(event);}
  @Override public void onVisibilityChanged(boolean v){visible=v;handler.removeCallbacks(render);if(visible)handler.post(render);}
  @Override public void onDestroy(){visible=false;handler.removeCallbacks(render);if(web!=null){web.stopLoading();web.destroy();web=null;}if(frame!=null){frame.recycle();frame=null;}super.onDestroy();}
  private void drawFrame(){if(web==null||frame==null)return;try{web.measure(android.view.View.MeasureSpec.makeMeasureSpec(width,android.view.View.MeasureSpec.EXACTLY),android.view.View.MeasureSpec.makeMeasureSpec(height,android.view.View.MeasureSpec.EXACTLY));web.layout(0,0,width,height);web.draw(new Canvas(frame));SurfaceHolder h=getSurfaceHolder();Canvas c=h.lockCanvas();if(c!=null){c.drawBitmap(frame,0,0,null);h.unlockCanvasAndPost(c);}}catch(RuntimeException ignored){}}
 }
}