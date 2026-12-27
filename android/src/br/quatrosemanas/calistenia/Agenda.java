package br.quatrosemanas.calistenia;

import java.util.ArrayList;
import java.util.Calendar;
import java.util.List;
import java.util.TimeZone;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Contas dos lembretes: quando toca o próximo e quais já venceram. Não depende do Android. */
final class Agenda {
    static final class Item {
        final int id, hora, min;
        final boolean[] dias = new boolean[7];            // 0 é domingo
        final String titulo, texto;
        Item(JSONObject o) throws JSONException {
            id = o.getInt("id");
            hora = o.getInt("h");
            min = o.optInt("m");
            titulo = o.getString("titulo");
            texto = o.optString("texto", "");
            if (hora < 0 || hora > 23 || min < 0 || min > 59 || titulo.length() == 0) throw new JSONException("lembrete inválido");
            JSONArray d = o.optJSONArray("dias");
            for (int i = 0; i < 7; i++) dias[i] = d == null;
            for (int i = 0; d != null && i < d.length(); i++) if (d.optInt(i, -1) >= 0 && d.optInt(i) < 7) dias[d.optInt(i)] = true;
        }
    }

    private Agenda() { }

    static List<Item> le(String json) {
        List<Item> l = new ArrayList<Item>();
        try {
            JSONArray a = new JSONArray(json);
            for (int i = 0; i < a.length() && l.size() < 40; i++) try { l.add(new Item(a.getJSONObject(i))); } catch (JSONException e) { /* pula o que estiver errado */ }
        } catch (JSONException e) { /* sem lembretes */ }
        return l;
    }

    /** O horário do lembrete no dia que fica a n dias de t, ou 0 se ele não toca nesse dia da semana. */
    private static long em(Item x, long t, int n, TimeZone z) {
        Calendar c = Calendar.getInstance(z);
        c.setTimeInMillis(t);
        c.add(Calendar.DAY_OF_MONTH, n);
        c.set(Calendar.HOUR_OF_DAY, x.hora);
        c.set(Calendar.MINUTE, x.min);
        c.set(Calendar.SECOND, 0);
        c.set(Calendar.MILLISECOND, 0);
        return x.dias[c.get(Calendar.DAY_OF_WEEK) - 1] ? c.getTimeInMillis() : 0;
    }

    /** O próximo toque depois de agora, em milissegundos, ou 0 se não há nenhum. */
    static long proximo(List<Item> l, long agora, TimeZone z) {
        long r = 0;
        for (Item x : l) for (int n = 0; n < 8; n++) {
            long t = em(x, agora, n, z);
            if (t > agora) { if (r == 0 || t < r) r = t; break; }
        }
        return r;
    }

    /** Os que tocaram depois de "desde" e até "ate". */
    static List<Item> vencidos(List<Item> l, long desde, long ate, TimeZone z) {
        List<Item> r = new ArrayList<Item>();
        for (Item x : l) for (int n = -1; n < 1; n++) {
            long t = em(x, ate, n, z);
            if (t > desde && t <= ate) { r.add(x); break; }
        }
        return r;
    }
}
