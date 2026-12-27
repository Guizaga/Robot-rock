package br.quatrosemanas.calistenia;

import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;

/** Retoma a contagem de passos e os lembretes quando o celular reinicia, muda de hora ou o aplicativo é atualizado. */
public class Ligou extends BroadcastReceiver {
    @Override public void onReceive(Context c, Intent i) {
        Lembrete.arma(c);
        String a = i == null ? null : i.getAction();
        if ((Intent.ACTION_BOOT_COMPLETED.equals(a) || Intent.ACTION_MY_PACKAGE_REPLACED.equals(a)) && Passos.ligado(c)) Passos.comeca(c, true);
    }
}
