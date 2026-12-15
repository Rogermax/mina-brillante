package com.minabrillante.app;
import android.app.Activity;
import android.content.SharedPreferences;
import android.webkit.WebResourceError;
import android.webkit.WebResourceRequest;
import android.content.Intent;
import android.graphics.Bitmap;
import android.graphics.BitmapFactory;
import android.graphics.Canvas;
import android.graphics.Color;
import android.net.Uri;
import android.os.Bundle;
import android.provider.MediaStore;
import android.util.Base64;
import android.view.Window;
import android.webkit.JavascriptInterface;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileOutputStream;
import java.io.InputStream;
import java.io.OutputStream;
import java.net.HttpURLConnection;
import java.net.URL;
import java.util.Scanner;
import java.util.concurrent.CountDownLatch;
import org.json.JSONObject;

public class MainActivity extends Activity {
  // Desde 2.6 la app carga el juego desde la web: se actualiza sola sin reinstalar.
  static final String URL_JUEGO="https://rogermax.github.io/mina-brillante/";
  private WebView w; private SharedPreferences prefs;
  @Override protected void onCreate(Bundle b){
    super.onCreate(b);
    requestWindowFeature(Window.FEATURE_NO_TITLE);
    w=new WebView(this);
    w.setBackgroundColor(Color.parseColor("#2a0f55"));
    WebSettings s=w.getSettings();
    s.setJavaScriptEnabled(true);
    s.setDomStorageEnabled(true);
    s.setDatabaseEnabled(true);
    s.setAllowFileAccess(true);
    s.setMediaPlaybackRequiresUserGesture(false);
    s.setTextZoom(100);
    prefs=getSharedPreferences("mina",MODE_PRIVATE);
    w.setWebViewClient(new WebViewClient(){
      @Override public boolean shouldOverrideUrlLoading(WebView v,WebResourceRequest r){
        String u=r.getUrl().toString();
        if(u.startsWith(URL_JUEGO)||u.startsWith("file:///android_asset/"))return false;
        try{startActivity(new Intent(Intent.ACTION_VIEW,r.getUrl()));}catch(Exception e){}
        return true;
      }
      @Override public void onReceivedError(WebView v,WebResourceRequest r,WebResourceError e){
        if(r.isForMainFrame()) v.loadUrl("file:///android_asset/offline.html");
      }
    });
    w.setWebChromeClient(new WebChromeClient());
    w.addJavascriptInterface(new Bridge(),"Android");
    setContentView(w);
    if(b!=null) w.restoreState(b);
    else if(!prefs.getBoolean("migrado",false)) w.loadUrl("file:///android_asset/migrate.html");
    else w.loadUrl(URL_JUEGO);
    new Thread(new Runnable(){public void run(){retryPending();}}).start();
  }
  @Override protected void onSaveInstanceState(Bundle o){super.onSaveInstanceState(o);w.saveState(o);}
  @Override protected void onPause(){super.onPause();w.evaluateJavascript("document.dispatchEvent(new Event('visibilitychange'))",null);w.onPause();}
  @Override protected void onResume(){super.onResume();w.onResume();}
  private void goBack(){super.onBackPressed();}
  @Override public void onBackPressed(){
    w.evaluateJavascript("(function(){var f=document.querySelector('.fbov');if(f){f.remove();return 1}var o=document.getElementById('ov');if(o&&!o.hidden){var x=document.getElementById('x');if(x){x.click();return 1}}return 0})()",
      new ValueCallback<String>(){public void onReceiveValue(String v){ if(!"1".equals(v)) goBack(); }});
  }
  private void js(final String code){runOnUiThread(new Runnable(){public void run(){w.evaluateJavascript(code,null);}});}

  private String http(String method,String path,String json) throws Exception{
    HttpURLConnection c=(HttpURLConnection)new URL("https://api.github.com/repos/"+Config.REPO+path).openConnection();
    c.setRequestMethod(method);c.setConnectTimeout(15000);c.setReadTimeout(30000);
    c.setRequestProperty("Authorization","Bearer "+Config.TOKEN);
    c.setRequestProperty("Accept","application/vnd.github+json");
    c.setRequestProperty("Content-Type","application/json");
    c.setDoOutput(true);
    OutputStream os=c.getOutputStream();os.write(json.getBytes("UTF-8"));os.close();
    int code=c.getResponseCode();
    InputStream is=code<400?c.getInputStream():c.getErrorStream();
    String out="";if(is!=null){Scanner sc=new Scanner(is,"UTF-8").useDelimiter("\\A");if(sc.hasNext())out=sc.next();sc.close();}
    if(code>=400) throw new Exception("GitHub "+code);
    return out;
  }
  private String sendNow(String title,String body,String img) throws Exception{
    String extra="";
    if(img!=null&&img.length()>0){
      String name="capturas/"+System.currentTimeMillis()+".jpg";
      JSONObject p=new JSONObject();p.put("message","captura de feedback");p.put("content",img);
      http("PUT","/contents/"+name,p.toString());
      extra="\n\n![captura](https://github.com/"+Config.REPO+"/blob/main/"+name+"?raw=true)";
    }
    JSONObject is=new JSONObject();is.put("title",title);is.put("body",body+extra);
    org.json.JSONArray l=new org.json.JSONArray();l.put("feedback");is.put("labels",l);
    String r=http("POST","/issues",is.toString());
    return new JSONObject(r).optString("number","");
  }
  private void retryPending(){
    if(Config.TOKEN.length()==0)return;
    File d=new File(getFilesDir(),"pending");File[] fs=d.listFiles();if(fs==null)return;
    for(File f:fs){try{Scanner sc=new Scanner(f,"UTF-8").useDelimiter("\\A");JSONObject o=new JSONObject(sc.next());sc.close();
      sendNow(o.getString("t"),o.getString("b"),o.optString("i",""));f.delete();}catch(Exception e){}}
  }
  class Bridge{
    // Partida de la versión antigua (guardada en file://), para pasarla a la web.
    @JavascriptInterface public void saveLegacy(String v){
      prefs.edit().putString("legacy",v==null?"":v).putBoolean("migrado",true).apply();
      runOnUiThread(new Runnable(){public void run(){w.loadUrl(URL_JUEGO);}});
    }
    @JavascriptInterface public String legacySave(){return prefs.getString("legacy","");}
    @JavascriptInterface public void retry(){runOnUiThread(new Runnable(){public void run(){w.loadUrl(URL_JUEGO);}});}
    @JavascriptInterface public boolean hasToken(){return Config.TOKEN.length()>0;}
    @JavascriptInterface public String capture(){
      final String[] out={""};final CountDownLatch l=new CountDownLatch(1);
      runOnUiThread(new Runnable(){public void run(){try{
        Bitmap bm=Bitmap.createBitmap(w.getWidth(),w.getHeight(),Bitmap.Config.ARGB_8888);w.draw(new Canvas(bm));
        int tw=Math.min(720,bm.getWidth());Bitmap sm=Bitmap.createScaledBitmap(bm,tw,bm.getHeight()*tw/bm.getWidth(),true);
        ByteArrayOutputStream bo=new ByteArrayOutputStream();sm.compress(Bitmap.CompressFormat.JPEG,72,bo);
        out[0]=Base64.encodeToString(bo.toByteArray(),Base64.NO_WRAP);}catch(Exception e){}l.countDown();}});
      try{l.await();}catch(Exception e){}
      return out[0];
    }
    @JavascriptInterface public void sendIssue(final String title,final String body,final String img){
      new Thread(new Runnable(){public void run(){
        try{String n=sendNow(title,body,img);js("__fbDone(true,'Enviado #"+n+"')");}
        catch(Exception e){
          try{File d=new File(getFilesDir(),"pending");d.mkdirs();JSONObject o=new JSONObject();o.put("t",title);o.put("b",body);o.put("i",img);
            FileOutputStream fo=new FileOutputStream(new File(d,System.currentTimeMillis()+".json"));fo.write(o.toString().getBytes("UTF-8"));fo.close();
            js("__fbDone(true,'Sin conexión: se enviará al volver a abrir la app')");}
          catch(Exception e2){js("__fbDone(false,'No se pudo enviar')");}
        }}}).start();
    }
    @JavascriptInterface public void share(final String text,final String img){
      runOnUiThread(new Runnable(){public void run(){try{
        Intent i=new Intent(Intent.ACTION_SEND);i.putExtra(Intent.EXTRA_SUBJECT,"Mina Brillante · opinión");i.putExtra(Intent.EXTRA_TEXT,text);i.setType("text/plain");
        if(img!=null&&img.length()>0){byte[] by=Base64.decode(img,Base64.DEFAULT);Bitmap bm=BitmapFactory.decodeByteArray(by,0,by.length);
          String u=MediaStore.Images.Media.insertImage(getContentResolver(),bm,"mina-feedback","Mina Brillante");
          if(u!=null){i.putExtra(Intent.EXTRA_STREAM,Uri.parse(u));i.setType("image/jpeg");i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);}}
        startActivity(Intent.createChooser(i,"Enviar opinión"));}catch(Exception e){}}});
    }
  }
}
