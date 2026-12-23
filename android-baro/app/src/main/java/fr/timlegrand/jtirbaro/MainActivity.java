package fr.timlegrand.jtirbaro;

import android.app.Activity;
import android.content.Intent;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.net.Uri;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.view.Gravity;
import android.widget.TextView;
import java.util.ArrayList;
import java.util.Collections;
import java.util.Locale;

/* Lit le baromètre du téléphone (pression station, hPa) pendant ~1,5 s, prend la médiane,
   puis renvoie la valeur à l'assistant de tir : <ret>#baro=1001.3 (ou #baro=none). */
public class MainActivity extends Activity implements SensorEventListener {
  private static final String DEF_RET = "https://timlegrand90-create.github.io/journal-tir/terrain.html";
  private SensorManager sm; private final ArrayList<Float> p = new ArrayList<>(), t = new ArrayList<>();
  private final Handler h = new Handler(Looper.getMainLooper()); private TextView tv; private boolean done;
  private String ret;

  @Override protected void onCreate(Bundle b) {
    super.onCreate(b);
    tv = new TextView(this); tv.setTextSize(24); tv.setGravity(Gravity.CENTER); tv.setPadding(40, 40, 40, 40);
    tv.setText("Lecture du baromètre…"); setContentView(tv);
    start(getIntent());
  }
  @Override protected void onNewIntent(Intent i) { super.onNewIntent(i); setIntent(i); start(i); }

  private void start(Intent i) {
    done = false; p.clear(); t.clear();
    Uri d = i != null ? i.getData() : null;
    ret = d != null ? d.getQueryParameter("ret") : null;
    if (ret != null && !(ret.startsWith("https://timlegrand90-create.github.io/") || ret.startsWith("http://localhost"))) ret = DEF_RET; // ne renvoie que vers l'appli de tir
    sm = (SensorManager) getSystemService(SENSOR_SERVICE);
    Sensor sp = sm.getDefaultSensor(Sensor.TYPE_PRESSURE), st = sm.getDefaultSensor(Sensor.TYPE_AMBIENT_TEMPERATURE);
    if (sp == null) { finish(null, null); return; }
    sm.registerListener(this, sp, SensorManager.SENSOR_DELAY_UI);
    if (st != null) sm.registerListener(this, st, SensorManager.SENSOR_DELAY_UI);
    h.postDelayed(() -> finish(med(p), med(t)), 1500);
    h.postDelayed(() -> { if (!done) finish(med(p), med(t)); }, 4000);
  }
  private static Float med(ArrayList<Float> a) { if (a.isEmpty()) return null; ArrayList<Float> c = new ArrayList<>(a); Collections.sort(c); return c.get(c.size() / 2); }

  @Override public void onSensorChanged(SensorEvent e) {
    if (e.sensor.getType() == Sensor.TYPE_PRESSURE) p.add(e.values[0]); else t.add(e.values[0]);
    if (ret == null && !p.isEmpty()) tv.setText(String.format(Locale.FRANCE, "Pression station\n%.1f hPa\n\n(Ouvre « Tout capter » dans l'assistant de tir : la valeur y arrive toute seule.)", med(p)));
  }
  @Override public void onAccuracyChanged(Sensor s, int a) {}

  private void finish(Float hp, Float tc) {
    if (done) return;
    if (ret == null) { // lancée depuis l'icône : affichage en direct seulement
      if (hp == null) tv.setText("Pas de baromètre sur ce téléphone.");
      return;
    }
    done = true; sm.unregisterListener(this);
    String frag = "baro=" + (hp == null ? "none" : String.format(Locale.US, "%.1f", hp)) + (tc == null ? "" : String.format(Locale.US, "&tamb=%.1f", tc));
    Intent v = new Intent(Intent.ACTION_VIEW, Uri.parse(ret + "#" + frag));
    v.addCategory(Intent.CATEGORY_BROWSABLE);
    try { startActivity(v); } catch (Exception ex) { tv.setText("Impossible de rouvrir l'assistant de tir."); return; }
    finishAndRemoveTask();
  }
  @Override protected void onPause() { super.onPause(); if (ret == null && sm != null) sm.unregisterListener(this); }
  @Override protected void onResume() { super.onResume(); if (ret == null && sm != null) { Sensor sp = sm.getDefaultSensor(Sensor.TYPE_PRESSURE); if (sp != null) sm.registerListener(this, sp, SensorManager.SENSOR_DELAY_UI); } }
}
