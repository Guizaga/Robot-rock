package br.quatrosemanas.calistenia;

import java.util.ArrayList;
import java.util.Collections;
import java.util.Iterator;
import java.util.List;
import java.util.Map;
import java.util.TreeMap;
import java.util.regex.Pattern;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/** Uma versão das telas do aplicativo: número, novidades e a lista de arquivos, cada um com sua impressão digital (SHA-256). */
final class Versao {
    static final long MAX_ARQUIVO = 40L << 20, MAX_TOTAL = 300L << 20;
    private static final Pattern CAMINHO = Pattern.compile("[A-Za-z0-9_][A-Za-z0-9_.-]{0,60}(/[A-Za-z0-9_][A-Za-z0-9_.-]{0,60}){0,3}"),
        HASH = Pattern.compile("[0-9a-f]{64}"), REF = Pattern.compile("[A-Za-z0-9_.-]{1,60}");

    static final class Arquivo {
        final String hash;
        final long tam;
        Arquivo(String hash, long tam) { this.hash = hash; this.tam = tam; }
    }

    final String texto;                                   // como veio, para guardar igual
    final int numero, nativo;                             // nativo: do que a parte Android precisa ser capaz
    final String nome, data, ref, apk;                    // ref: ponto exato do repositório em que estão os arquivos
    final List<String> novidades, casas;                  // casas: outros endereços, se um dia o de sempre mudar
    final Map<String, Arquivo> arquivos;

    private Versao(String t) throws JSONException {
        JSONObject o = new JSONObject(t);
        texto = t;
        numero = o.getInt("numero");
        nativo = o.optInt("nativo", 1);
        nome = corta(o.optString("nome", String.valueOf(numero)), 20);
        data = corta(o.optString("data", ""), 20);
        String r = o.optString("ref", "");
        ref = REF.matcher(r).matches() ? r : "";
        String a = o.optString("apk", "");
        apk = a.startsWith("https://") && a.length() < 300 ? a : "";
        novidades = lista(o.optJSONArray("novidades"), 12, 240);
        List<String> c = new ArrayList<String>();
        for (String x : lista(o.optJSONArray("casas"), 5, 300)) if (x.startsWith("https://") && x.contains("{c}")) c.add(x);
        casas = Collections.unmodifiableList(c);
        TreeMap<String, Arquivo> m = new TreeMap<String, Arquivo>();
        JSONObject l = o.getJSONObject("arquivos");
        long total = 0;
        for (Iterator<String> i = l.keys(); i.hasNext(); ) {
            String k = i.next();
            JSONObject x = l.getJSONObject(k);
            String h = x.getString("h");
            long n = x.getLong("t");
            if (!CAMINHO.matcher(k).matches() || !HASH.matcher(h).matches() || n <= 0 || n > MAX_ARQUIVO) throw new JSONException("arquivo inválido: " + k);
            total += n;
            m.put(k, new Arquivo(h, n));
        }
        if (numero <= 0 || total > MAX_TOTAL || m.size() > 600 || !m.containsKey("index.html")) throw new JSONException("versão inválida");
        arquivos = Collections.unmodifiableMap(m);
    }

    /** Lê e confere; qualquer coisa fora do esperado vira erro. */
    static Versao le(String t) throws JSONException { return new Versao(t); }

    private static String corta(String s, int n) { return s.length() > n ? s.substring(0, n) : s; }

    private static List<String> lista(JSONArray a, int n, int tam) {
        List<String> r = new ArrayList<String>();
        for (int i = 0; a != null && i < a.length() && r.size() < n; i++) {
            String s = a.optString(i, "").trim();
            if (s.length() > 0) r.add(corta(s, tam));
        }
        return Collections.unmodifiableList(r);
    }

    JSONObject resumo() throws JSONException {
        return new JSONObject().put("numero", numero).put("nome", nome).put("data", data).put("novidades", new JSONArray(novidades));
    }
}
