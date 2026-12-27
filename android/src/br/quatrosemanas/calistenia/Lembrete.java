package br.quatrosemanas.calistenia;

import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import java.util.TimeZone;

/** Mostra os lembretes que as telas pedirem. Só um alarme fica armado, para o próximo horário. */
public class Lembrete extends BroadcastReceiver {
    private static final String CANAL = "lembretes", TOCA = "br.quatrosemanas.calistenia.TOCA";

    private static SharedPreferences prefs(Context c) { return c.getSharedPreferences("lembretes", Context.MODE_PRIVATE); }

    static void poe(Context c, String lista) {
        prefs(c).edit().putString("lista", lista).putLong("ate", System.currentTimeMillis()).apply();
        arma(c);
    }

    static String lista(Context c) { return prefs(c).getString("lista", "[]"); }

    static void arma(Context c) {
        PendingIntent p = PendingIntent.getBroadcast(c, 1, new Intent(c, Lembrete.class).setAction(TOCA), PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE);
        AlarmManager a = (AlarmManager) c.getSystemService(Context.ALARM_SERVICE);
        a.cancel(p);
        long t = Agenda.proximo(Agenda.le(lista(c)), System.currentTimeMillis(), TimeZone.getDefault());
        if (t > 0) a.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, t, p);
    }

    @Override public void onReceive(Context c, Intent i) {
        if (i == null || !TOCA.equals(i.getAction())) return;
        long agora = System.currentTimeMillis();
        long desde = Math.max(prefs(c).getLong("ate", agora - 60000L), agora - 2 * 3600000L);   // celular desligado: não despeja lembrete velho
        for (Agenda.Item x : Agenda.vencidos(Agenda.le(lista(c)), desde, agora, TimeZone.getDefault())) mostra(c, x);
        prefs(c).edit().putLong("ate", agora).apply();
        arma(c);
    }

    private static void mostra(Context c, Agenda.Item x) {
        NotificationManager n = (NotificationManager) c.getSystemService(Context.NOTIFICATION_SERVICE);
        n.createNotificationChannel(new NotificationChannel(CANAL, "Lembretes", NotificationManager.IMPORTANCE_DEFAULT));
        Intent abre = new Intent(c, Principal.class).addFlags(Intent.FLAG_ACTIVITY_NEW_TASK | Intent.FLAG_ACTIVITY_SINGLE_TOP);
        try {
            n.notify("lembrete", x.id, new Notification.Builder(c, CANAL).setSmallIcon(R.drawable.ic_passos).setContentTitle(x.titulo).setContentText(x.texto)
                .setStyle(new Notification.BigTextStyle().bigText(x.texto)).setAutoCancel(true)
                .setContentIntent(PendingIntent.getActivity(c, 100 + x.id, abre, PendingIntent.FLAG_UPDATE_CURRENT | PendingIntent.FLAG_IMMUTABLE)).build());
        } catch (RuntimeException e) { /* sem permissão para avisar */ }
    }
}
