package br.quatrosemanas.calistenia;

import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.security.MessageDigest;
import java.security.NoSuchAlgorithmException;
import java.util.ArrayList;
import java.util.HashMap;
import java.util.HashSet;
import java.util.List;
import java.util.Map;
import java.util.Set;
import java.util.TreeMap;
import org.json.JSONArray;
import org.json.JSONException;
import org.json.JSONObject;

/**
 * Guarda as versões das telas e troca de uma para outra.
 * A de fábrica vem dentro do aplicativo e nunca some. As baixadas ficam em uma pasta própria, com cada arquivo salvo pelo nome da sua
 * impressão digital: o que não mudou não é baixado de novo, e uma versão só entra em uso com todos os arquivos conferidos.
 * Se a versão nova não abrir, a anterior volta. Não depende do Android.
 */
final class Loja {
    /** O que esta parte Android sabe fazer. Sobe quando a Ponte ganha funções que as telas passam a exigir. */
    static final int NATIVO = 2;
    static final long LIMITE_MOVEL = 8L << 20;            // acima disso, espera o Wi-Fi
    private static final int MAX_LISTA = 256 << 10;

    interface Fabrica { InputStream abre(String caminho) throws IOException; }

    interface Rede { InputStream abre(String endereco) throws IOException; }

    interface Aviso { void mudou(); }

    /** Um arquivo pronto para entregar à página. */
    static final class Achado {
        final InputStream dados;
        final long tam;
        Achado(InputStream dados, long tam) { this.dados = dados; this.tam = tam; }
    }

    private final File pasta, cofre;
    private final Fabrica fab;
    private final Rede rede;
    private final String[] casas;                         // {r}: ponto do repositório, {c}: caminho do arquivo
    private final Map<String, String> deFabrica = new HashMap<String, String>(); // impressão digital -> caminho dentro do aplicativo
    private Versao fabrica, ativa, pendente;
    private JSONObject est = new JSONObject();
    private String estado = "";                           // procurando, baixando, emDia, pronta, wifi, apk, semRede, erro, semEspaco
    private Versao exigeApk;
    private long total, feito;
    private boolean ocupada;

    Loja(File pasta, Fabrica fab, Rede rede, String[] casas) {
        this.pasta = pasta;
        this.cofre = new File(pasta, "f");
        this.fab = fab;
        this.rede = rede;
        this.casas = casas;
    }

    /* ---- abertura do aplicativo ---- */
    synchronized void carrega() throws IOException {
        try { fabrica = Versao.le(texto(fab.abre("versao.json"), MAX_LISTA)); } catch (JSONException e) { throw new IOException("lista de fábrica: " + e.getMessage()); }
        deFabrica.clear();
        for (Map.Entry<String, Versao.Arquivo> e : fabrica.arquivos.entrySet()) deFabrica.put(e.getValue().hash, e.getKey());
        cofre.mkdirs();
        try { est = new JSONObject(texto(new FileInputStream(new File(pasta, "estado.json")), MAX_LISTA)); } catch (Exception e) { est = new JSONObject(); }
        ativa = guardada(est.optInt("ativa"));
        pendente = guardada(est.optInt("pendente"));
        if (ativa == null) { ativa = fabrica; poe("ativa", 0); poe("confirmada", true); }
        if (pendente != null && (pendente.numero <= ativa.numero || ruim(pendente.numero))) pendente = null;
        if (pendente != null) entra(pendente);            // baixada da outra vez: começa a valer agora
        else if (!est.optBoolean("confirmada", true)) {   // da última vez ela não chegou a abrir
            int n = est.optInt("tentativas") + 1;
            if (n > 2) volta(); else poe("tentativas", n);
        }
        if (!est.has("vista")) poe("vista", 0);
        grava();
        limpa();
    }

    /** A versão guardada com esse número, se for mais nova que a de fábrica e estiver inteira. */
    private Versao guardada(int n) {
        if (n <= fabrica.numero) return null;
        try {
            Versao v = Versao.le(texto(new FileInputStream(new File(pasta, "v" + n + ".json")), MAX_LISTA));
            return v.numero == n && inteira(v) ? v : null;
        } catch (Exception e) { return null; }
    }

    private boolean inteira(Versao v) {
        for (Versao.Arquivo a : v.arquivos.values()) if (!deFabrica.containsKey(a.hash) && new File(cofre, a.hash).length() != a.tam) return false;
        return true;
    }

    private boolean ruim(int n) {
        JSONArray l = est.optJSONArray("ruins");
        for (int i = 0; l != null && i < l.length(); i++) if (l.optInt(i) == n) return true;
        return false;
    }

    private void entra(Versao v) {
        poe("anterior", ativa == fabrica ? 0 : ativa.numero);
        poe("ativa", v.numero);
        poe("confirmada", false);
        poe("tentativas", 1);
        est.remove("pendente");
        ativa = v;
        pendente = null;
    }

    /** Volta para a versão anterior e não aceita mais a que falhou. */
    private void volta() {
        if (ativa == fabrica) return;
        JSONArray l = est.optJSONArray("ruins");
        JSONArray m = new JSONArray();
        for (int i = l == null ? 0 : Math.max(0, l.length() - 20); l != null && i < l.length(); i++) m.put(l.optInt(i));
        poe("ruins", m.put(ativa.numero));
        Versao a = guardada(est.optInt("anterior"));
        ativa = a != null && !ruim(a.numero) ? a : fabrica;
        poe("ativa", ativa == fabrica ? 0 : ativa.numero);
        poe("anterior", 0);
        poe("confirmada", true);
        poe("tentativas", 0);
    }

    /* ---- o que a tela e a atividade pedem ---- */
    synchronized Achado acha(String caminho) throws IOException {
        Versao.Arquivo a = ativa.arquivos.get(caminho);
        if (a == null) return null;
        String f = deFabrica.get(a.hash);
        if (f != null) return new Achado(fab.abre(f), a.tam);
        File x = new File(cofre, a.hash);
        if (x.length() != a.tam) return null;
        return new Achado(new FileInputStream(x), a.tam);
    }

    synchronized boolean confirmada() { return ativa == fabrica || est.optBoolean("confirmada", true); }

    synchronized int numero() { return ativa.numero; }

    synchronized boolean temPendente() { return pendente != null; }

    synchronized long ultima() { return est.optLong("ultima"); }

    /** A página abriu até o fim. */
    synchronized void confirma(int numero) {
        if (confirmada() || ativa.numero != numero) return;
        poe("confirmada", true);
        poe("tentativas", 0);
        grava();
        limpa();
    }

    synchronized boolean aplica() {
        if (pendente == null || !inteira(pendente)) { pendente = null; return false; }
        entra(pendente);
        estado = "emDia";
        grava();
        return true;
    }

    synchronized boolean desfaz(int numero) {
        if (ativa == fabrica || ativa.numero != numero) return false;
        volta();
        estado = "";
        grava();
        return true;
    }

    synchronized void viu() { poe("vista", ativa.numero); grava(); }

    synchronized String json() {
        try {
            JSONObject o = ativa.resumo().put("fabrica", fabrica.resumo()).put("deFabrica", ativa == fabrica).put("confirmada", confirmada()).put("nova", est.optInt("vista") < ativa.numero)
                .put("nativo", NATIVO).put("ultima", est.optLong("ultima")).put("estado", estado).put("total", total).put("feito", feito);
            if (pendente != null) o.put("pendente", pendente.resumo());
            if (exigeApk != null) o.put("apk", exigeApk.resumo().put("endereco", exigeApk.apk));
            return o.toString();
        } catch (JSONException e) { return "null"; }
    }

    /* ---- procura e baixa; roda fora da tela ---- */
    String procura(boolean aMao, boolean movel, long agora, Aviso av) {
        synchronized (this) { if (ocupada) return "ocupada"; ocupada = true; estado = "procurando"; total = feito = 0; }
        av.mudou();
        String r;
        try { r = busca(aMao, movel, agora, av); } catch (SemEspaco e) { r = "semEspaco"; } catch (Exception e) { r = "erro"; }
        synchronized (this) { ocupada = false; estado = r; }
        av.mudou();
        return r;
    }

    private String busca(boolean aMao, boolean movel, long agora, Aviso av) throws IOException, JSONException {
        List<String> l = enderecos();
        Versao nova = null;
        boolean torta = false;
        for (String c : l) {
            try {
                Versao v = Versao.le(texto(rede.abre(monta(c, "main", "versao.json")), MAX_LISTA));
                if (nova == null || v.numero > nova.numero) nova = v;
                if (!aMao) break;                         // à mão, compara todos: um deles pode estar alguns minutos atrasado
            } catch (IOException e) { /* tenta o próximo */ } catch (JSONException e) { torta = true; } catch (RuntimeException e) { torta = true; }
        }
        if (nova == null) return torta ? "erro" : "semRede";
        Map<String, Versao.Arquivo> falta = new TreeMap<String, Versao.Arquivo>();
        synchronized (this) {
            poe("ultima", agora);
            if (nova.casas.size() > 0) poe("casas", new JSONArray(nova.casas));
            grava();
            exigeApk = null;
            if (nova.numero <= (pendente != null ? pendente : ativa).numero) return pendente != null ? "pronta" : "emDia";
            if (ruim(nova.numero)) return "emDia";
            if (nova.nativo > NATIVO) { exigeApk = nova; return "apk"; }
            Set<String> vistos = new HashSet<String>();
            long t = 0;
            for (Map.Entry<String, Versao.Arquivo> e : nova.arquivos.entrySet()) {
                Versao.Arquivo a = e.getValue();
                if (deFabrica.containsKey(a.hash) || new File(cofre, a.hash).length() == a.tam || !vistos.add(a.hash)) continue;
                falta.put(e.getKey(), a);
                t += a.tam;
            }
            total = t;
            feito = 0;
            if (movel && !aMao && t > LIMITE_MOVEL) return "wifi";
            estado = "baixando";
        }
        av.mudou();
        cofre.mkdirs();
        if (pasta.getUsableSpace() < total * 2 + (5L << 20)) throw new SemEspaco();
        for (Map.Entry<String, Versao.Arquivo> e : falta.entrySet()) {
            baixa(l, nova, e.getKey(), e.getValue());
            synchronized (this) { feito += e.getValue().tam; }
            av.mudou();
        }
        synchronized (this) {
            if (!inteira(nova)) return "erro";
            escreve(new File(pasta, "v" + nova.numero + ".json"), nova.texto);
            pendente = nova;
            poe("pendente", nova.numero);
            grava();
        }
        return "pronta";
    }

    private void baixa(List<String> l, Versao v, String caminho, Versao.Arquivo a) throws IOException {
        IOException falha = new IOException("sem endereço");
        for (String c : l) {
            File t = new File(cofre, a.hash + ".parte");
            try {
                copia(rede.abre(monta(c, v.ref.length() > 0 ? v.ref : "main", caminho)), t, a);
                if (!t.renameTo(new File(cofre, a.hash))) throw new IOException("não gravou");
                return;
            } catch (IOException e) { falha = e; } catch (RuntimeException e) { falha = new IOException(e); }
            t.delete();
        }
        throw falha;
    }

    private static void copia(InputStream in, File t, Versao.Arquivo a) throws IOException {
        try {
            MessageDigest d;
            try { d = MessageDigest.getInstance("SHA-256"); } catch (NoSuchAlgorithmException e) { throw new IOException(e); }
            FileOutputStream o = new FileOutputStream(t);
            long n = 0;
            try {
                byte[] b = new byte[32768];
                for (int k; (k = in.read(b)) > 0; ) {
                    n += k;
                    if (n > a.tam) throw new IOException("maior que o esperado");
                    d.update(b, 0, k);
                    o.write(b, 0, k);
                }
                o.getFD().sync();
            } finally { o.close(); }
            if (n != a.tam || !hexa(d.digest()).equals(a.hash)) throw new IOException("não confere");
        } finally { in.close(); }
    }

    private synchronized List<String> enderecos() {
        List<String> l = new ArrayList<String>();
        JSONArray a = est.optJSONArray("casas");
        for (int i = 0; a != null && i < a.length(); i++) if (a.optString(i).startsWith("https://")) l.add(a.optString(i));
        for (String c : casas) if (!l.contains(c)) l.add(c);
        return l;
    }

    static String monta(String casa, String ref, String caminho) { return casa.replace("{r}", ref).replace("{c}", caminho); }

    /* ---- arquivos ---- */
    private void limpa() {
        if (ocupada) return;
        Set<String> usa = new HashSet<String>();
        Set<String> nomes = new HashSet<String>();
        for (Versao v : new Versao[] {ativa, pendente, guardada(est.optInt("anterior"))}) if (v != null && v != fabrica) {
            nomes.add("v" + v.numero + ".json");
            for (Versao.Arquivo a : v.arquivos.values()) usa.add(a.hash);
        }
        File[] l = cofre.listFiles();
        if (l != null) for (File f : l) if (!usa.contains(f.getName())) f.delete();
        l = pasta.listFiles();
        if (l != null) for (File f : l) if (f.getName().matches("v[0-9]+\\.json") && !nomes.contains(f.getName())) f.delete();
    }

    private void poe(String k, Object v) { try { est.put(k, v); } catch (JSONException e) { throw new IllegalStateException(e); } }

    private void grava() { try { escreve(new File(pasta, "estado.json"), est.toString()); } catch (IOException e) { /* vale até fechar o aplicativo */ } }

    private static void escreve(File f, String s) throws IOException {
        File t = new File(f.getPath() + ".tmp");
        FileOutputStream o = new FileOutputStream(t);
        try { o.write(s.getBytes("UTF-8")); o.getFD().sync(); } finally { o.close(); }
        if (!t.renameTo(f)) throw new IOException("não gravou " + f.getName());
    }

    static String texto(InputStream in, int max) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) {
                if (o.size() + n > max) throw new IOException("grande demais");
                o.write(b, 0, n);
            }
            return o.toString("UTF-8");
        } finally { in.close(); }
    }

    static String hexa(byte[] b) {
        StringBuilder s = new StringBuilder(b.length * 2);
        for (byte x : b) s.append(Character.forDigit((x >> 4) & 15, 16)).append(Character.forDigit(x & 15, 16));
        return s.toString();
    }

    private static final class SemEspaco extends RuntimeException { }
}
