package br.quatrosemanas.calistenia;

import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.app.Service;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.content.pm.PackageManager;
import android.hardware.Sensor;
import android.hardware.SensorEvent;
import android.hardware.SensorEventListener;
import android.hardware.SensorManager;
import android.os.Build;
import android.os.IBinder;
import android.os.SystemClock;
import java.text.NumberFormat;
import java.util.Calendar;
import java.util.Locale;

/** Conta passos o dia todo com o sensor do celular, mesmo com a tela apagada. */
public class Passos extends Service implements SensorEventListener {
    static final String PERMISSAO = "android.permission.ACTIVITY_RECOGNITION";
    private static final String CANAL = "passos";
    private static final int AVISO = 7;
    private static Conta conta;

    private SensorManager sensores;
    private boolean ouvindo;
    private long salvo, avisado;

    /* ---- estado, compartilhado com a tela ---- */
    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("passos", Context.MODE_PRIVATE); }

    static synchronized Conta conta(Context c) {
        if (conta == null) conta = Conta.le(prefs(c).getString("conta", ""));
        return conta;
    }

    static synchronized void grava(Context c) { prefs(c).edit().putString("conta", conta(c).grava()).apply(); }

    static boolean temSensor(Context c) {
        SensorManager m = (SensorManager) c.getSystemService(Context.SENSOR_SERVICE);
        return m != null && m.getDefaultSensor(Sensor.TYPE_STEP_COUNTER) != null;
    }

    static boolean permitido(Context c) {
        return Build.VERSION.SDK_INT < 29 || c.checkSelfPermission(PERMISSAO) == PackageManager.PERMISSION_GRANTED;
    }

    static boolean ligado(Context c) { return prefs(c).getBoolean("ligado", false) && permitido(c); }

    static synchronized String estado(Context c) {
        return "{\"sensor\":" + temSensor(c) + ",\"ligado\":" + ligado(c) + ",\"permitido\":" + permitido(c)
            + ",\"cont\":" + conta(c).cont + ",\"dias\":" + conta(c).json() + "}";
    }

    static void comeca(Context c, boolean fora) {
        Intent i = new Intent(c, Passos.class);
        try {
            if (fora) c.startForegroundService(i);
            else c.startService(i);
        } catch (Throwable t) { /* o Android não deixou agora; a contagem volta quando o aplicativo abrir */ }
    }

    static void liga(Context c) {
        synchronized (Passos.class) { if (!prefs(c).getBoolean("ligado", false)) conta(c).ult = -1; }
        prefs(c).edit().putBoolean("ligado", true).apply();
        grava(c);
        comeca(c, false);
    }

    static void desliga(Context c) {
        prefs(c).edit().putBoolean("ligado", false).apply();
        c.stopService(new Intent(c, Passos.class));
    }

    static void zera(Context c) {
        desliga(c);
        synchronized (Passos.class) { conta = new Conta(); }
        grava(c);
    }

    static String dia(long ms) {
        Calendar k = Calendar.getInstance();
        k.setTimeInMillis(ms);
        return String.format(Locale.US, "%04d-%02d-%02d", k.get(Calendar.YEAR), k.get(Calendar.MONTH) + 1, k.get(Calendar.DAY_OF_MONTH));
    }

    /* ---- serviço ---- */
    @Override public IBinder onBind(Intent i) { return null; }

    @Override public int onStartCommand(Intent i, int f, int id) {
        try { startForeground(AVISO, aviso()); } catch (Throwable t) { stopSelf(); return START_NOT_STICKY; }
        if (!ouvindo) {
            sensores = (SensorManager) getSystemService(SENSOR_SERVICE);
            Sensor s = sensores == null ? null : sensores.getDefaultSensor(Sensor.TYPE_STEP_COUNTER);
            ouvindo = s != null && permitido(this) && sensores.registerListener(this, s, SensorManager.SENSOR_DELAY_NORMAL);
            if (!ouvindo) { stopForeground(true); stopSelf(); return START_NOT_STICKY; }
        }
        return START_STICKY;
    }

    @Override public void onSensorChanged(SensorEvent e) {
        long agora = System.currentTimeMillis();
        long ms = agora - (SystemClock.elapsedRealtimeNanos() - e.timestamp) / 1000000L;
        if (ms > agora || ms < agora - 86400000L) ms = agora;
        long n;
        synchronized (Passos.class) { n = conta(this).soma((long) e.values[0], dia(ms)); }
        long t = SystemClock.elapsedRealtime();
        if (salvo == 0 || t - salvo > 10000) { salvo = t; grava(this); }
        if (n > 0 && t - avisado > 20000) {
            avisado = t;
            try { ((NotificationManager) getSystemService(NOTIFICATION_SERVICE)).notify(AVISO, aviso()); } catch (RuntimeException x) { /* só o texto fica para trás */ }
        }
    }

    @Override public void onAccuracyChanged(Sensor s, int a) { }

    @Override public void onDestroy() {
        if (sensores != null) sensores.unregisterListener(this);
        ouvindo = false;
        grava(this);
        super.onDestroy();
    }

    private Notification aviso() {
        NotificationManager nm = (NotificationManager) getSystemService(NOTIFICATION_SERVICE);
        NotificationChannel canal = new NotificationChannel(CANAL, "Contador de passos", NotificationManager.IMPORTANCE_LOW);
        canal.setShowBadge(false);
        nm.createNotificationChannel(canal);
        Intent i = new Intent(this, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        long n;
        synchronized (Passos.class) { n = conta(this).doDia(dia(System.currentTimeMillis())); }
        return new Notification.Builder(this, CANAL).setSmallIcon(R.drawable.ic_passos)
            .setContentTitle(NumberFormat.getIntegerInstance(new Locale("pt", "BR")).format(n) + (n == 1 ? " passo hoje" : " passos hoje"))
            .setContentText("Contador ligado")
            .setContentIntent(PendingIntent.getActivity(this, 0, i, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE))
            .setOngoing(true).setOnlyAlertOnce(true).setShowWhen(false)
            .build();
    }
}
