package br.quatrosemanas.calistenia;

import android.app.Activity;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.Intent;
import android.content.pm.PackageManager;
import android.graphics.Bitmap;
import android.net.ConnectivityManager;
import android.net.Uri;
import android.os.Build;
import android.os.Bundle;
import android.os.Handler;
import android.os.Looper;
import android.provider.MediaStore;
import android.provider.Settings;
import android.view.Gravity;
import android.view.View;
import android.view.WindowManager;
import android.view.ViewGroup;
import android.webkit.RenderProcessGoneDetail;
import android.webkit.ValueCallback;
import android.webkit.WebChromeClient;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import android.webkit.WebSettings;
import android.webkit.WebView;
import android.webkit.WebViewClient;
import android.widget.TextView;
import android.widget.Toast;
import java.io.File;
import java.io.IOException;
import java.io.InputStream;
import java.io.OutputStream;
import java.util.ArrayList;
import java.util.List;

/** A única tela: mostra as páginas da versão em uso e cuida da troca quando chega uma nova. */
public class Principal extends Activity {
    private static final int ARQUIVO = 11, CAMERA = 12, SALVA = 13, PASSOS = 21, AVISOS = 22;

    /* de onde vêm as versões novas. {r}: ponto do repositório, {c}: arquivo. O segundo usa o número do repositório, que não muda se ele for renomeado */
    private static final String[] CASAS = {
        "https://raw.githubusercontent.com/Guizaga/Robot-rock/{r}/www/{c}",
        "https://api.github.com/repositories/1514347089/contents/www/{c}?ref={r}",
        "https://guizaga.github.io/Robot-rock/www/{c}"
    };
    private static final long INTERVALO = 60000L, ESPERA = 20000L;
    private static Loja loja;

    private final Handler relogio = new Handler(Looper.getMainLooper());
    private boolean visivel, caiu;
    private WebView web;
    private ValueCallback<Uri[]> espera;
    private File foto;
    private byte[] conteudo;
    private Copias copias;

    @Override protected void onCreate(Bundle b) {
        super.onCreate(b);
        try { web = new WebView(this); } catch (Throwable t) {
            TextView x = new TextView(this);
            x.setText("Não consegui abrir o componente Android System WebView. Atualize-o na Play Store e abra o aplicativo de novo.");
            x.setTextSize(18); x.setGravity(Gravity.CENTER); x.setPadding(48, 48, 48, 48);
            setContentView(x);
            return;
        }
        copias().faz("", System.currentTimeMillis());                 // antes de a página abrir, com a versão que for
        try { abreLoja(); } catch (IOException e) { throw new IllegalStateException(e); }
        web.setBackgroundColor(getColor(R.color.fundo));
        web.setOverScrollMode(View.OVER_SCROLL_NEVER);
        web.setHorizontalScrollBarEnabled(false);
        WebSettings s = web.getSettings();
        s.setJavaScriptEnabled(true);
        s.setDomStorageEnabled(true);
        s.setMediaPlaybackRequiresUserGesture(false);
        s.setAllowFileAccess(false);
        s.setSupportZoom(false);
        s.setTextZoom(Math.min(130, s.getTextZoom()));                // letra grande do Android, até onde a tela aguenta
        web.addJavascriptInterface(new Ponte(this), "Aparelho");
        web.setWebViewClient(new Paginas());
        web.setWebChromeClient(new Moldura());
        setContentView(web);
        web.loadUrl(Arquivos.INICIO);
    }

    void js(String s) { if (web != null) web.evaluateJavascript(s, null); }

    /* ---- versão das telas ---- */
    private void abreLoja() throws IOException {
        if (loja == null) loja = new Loja(new File(getNoBackupFilesDir(), "telas"), new Loja.Fabrica() {
            final android.content.res.AssetManager am = getApplicationContext().getAssets();
            @Override public InputStream abre(String c) throws IOException { return am.open("www/" + c); }
        }, new RedeWeb(), CASAS);
        loja.carrega();
    }

    Loja loja() { return loja; }

    synchronized Copias copias() {
        if (copias == null) copias = new Copias(getFilesDir());
        return copias;
    }

    String info() {
        try {
            android.content.pm.PackageInfo p = getPackageManager().getPackageInfo(getPackageName(), 0), w = WebView.getCurrentWebViewPackage();
            return new org.json.JSONObject().put("apk", p.versionName).put("nativo", Loja.NATIVO).put("sdk", Build.VERSION.SDK_INT).put("modelo", Build.MANUFACTURER + " " + Build.MODEL).put("webview", w == null ? "" : w.versionName).toString();
        } catch (Exception e) { return "{}"; }
    }

    /** Procura versão nova sem travar a tela. */
    void procura(final boolean aMao) {
        final Loja l = loja;
        long agora = System.currentTimeMillis(), faz = agora - l.ultima();
        if (!aMao && faz >= 0 && faz < INTERVALO) return;
        final boolean movel = movel();
        new Thread(new Runnable() { @Override public void run() {
            l.procura(aMao, movel, System.currentTimeMillis(), new Loja.Aviso() { @Override public void mudou() {
                runOnUiThread(new Runnable() { @Override public void run() { js("window.mudouVersao&&mudouVersao()"); } });
            } });
        } }, "versao").start();
    }

    private boolean movel() {
        try {
            ConnectivityManager c = (ConnectivityManager) getSystemService(CONNECTIVITY_SERVICE);
            return c != null && c.isActiveNetworkMetered();
        } catch (RuntimeException e) { return true; }
    }

    /** Passa para a versão baixada. Os dados da pessoa não mudam, e uma cópia deles fica guardada antes. */
    void aplica() {
        copias().faz("v" + loja.numero(), System.currentTimeMillis());
        if (web != null && loja.aplica()) reabre();
    }

    /** Volta para a versão anterior a esta. */
    void desfaz(int numero) {
        boolean falhou = !loja.confirmada();
        if (web == null || !loja.desfaz(numero)) return;
        reabre();
        if (falhou) avisa("A atualização não abriu direito. Voltei para a versão anterior.");
    }

    private void reabre() {
        devolve(null);
        web.clearCache(true);
        web.loadUrl(Arquivos.INICIO);
        vigia();
    }

    /** Se a versão nova não abrir até o fim em alguns segundos, volta para a anterior. */
    private final Runnable confere = new Runnable() { @Override public void run() {
        if (web != null && visivel && !loja.confirmada()) desfaz(loja.numero());
    } };

    private void vigia() {
        relogio.removeCallbacks(confere);
        if (visivel && !loja.confirmada()) relogio.postDelayed(confere, ESPERA);
    }

    /* ---- páginas de dentro ficam aqui; endereços de fora abrem no navegador ---- */
    private class Paginas extends WebViewClient {
        @Override public WebResourceResponse shouldInterceptRequest(WebView v, WebResourceRequest r) { return Arquivos.responde(loja, r); }

        @Override public boolean shouldOverrideUrlLoading(WebView v, String u) { return fora(Uri.parse(u)); }

        @Override public boolean shouldOverrideUrlLoading(WebView v, WebResourceRequest r) { return fora(r.getUrl()); }

        /* o Android pode encerrar só o navegador interno, quando falta memória: abre de novo em vez de fechar o aplicativo */
        @Override public boolean onRenderProcessGone(WebView v, RenderProcessGoneDetail d) {
            if (v != web) return true;
            web = null;
            espera = null;
            if (v.getParent() instanceof ViewGroup) ((ViewGroup) v.getParent()).removeView(v);
            v.destroy();
            if (visivel) recreate(); else caiu = true;
            return true;
        }

        private boolean fora(Uri u) {
            if (Arquivos.CASA.equals(u.getHost())) return false;
            if ("https".equals(u.getScheme()) || "http".equals(u.getScheme())) try { startActivity(new Intent(Intent.ACTION_VIEW, u)); } catch (ActivityNotFoundException e) { avisa("Nenhum navegador encontrado."); }
            return true;
        }
    }

    private class Moldura extends WebChromeClient {
        @Override public Bitmap getDefaultVideoPoster() { return Bitmap.createBitmap(1, 1, Bitmap.Config.ARGB_8888); }

        @Override public boolean onShowFileChooser(WebView v, ValueCallback<Uri[]> cb, FileChooserParams p) {
            devolve(null);
            espera = cb;
            boolean img = false;
            String[] t = p.getAcceptTypes();
            if (t != null) for (String x : t) if (x != null && x.startsWith("image")) img = true;
            if (img && p.isCaptureEnabled() && abreCamera()) return true;
            Intent i = new Intent(Intent.ACTION_GET_CONTENT).addCategory(Intent.CATEGORY_OPENABLE).setType(img ? "image/*" : "*/*");
            try { startActivityForResult(i, ARQUIVO); } catch (RuntimeException e) { devolve(null); avisa("Não consegui abrir a galeria."); }
            return true;
        }
    }

    private boolean abreCamera() {
        try {
            foto = Fotos.nova(this, "camera");
            Uri u = Fotos.uri(foto);
            Intent i = new Intent(MediaStore.ACTION_IMAGE_CAPTURE).putExtra(MediaStore.EXTRA_OUTPUT, u);
            i.setClipData(ClipData.newRawUri("foto", u));
            i.addFlags(Intent.FLAG_GRANT_WRITE_URI_PERMISSION | Intent.FLAG_GRANT_READ_URI_PERMISSION);
            startActivityForResult(i, CAMERA);
            return true;
        } catch (RuntimeException e) { return false; }
    }

    private void devolve(Uri[] u) { ValueCallback<Uri[]> cb = espera; espera = null; if (cb != null) cb.onReceiveValue(u); }

    @Override protected void onActivityResult(int q, int r, Intent d) {
        super.onActivityResult(q, r, d);
        if (q == CAMERA) devolve(r == RESULT_OK && foto != null && foto.length() > 0 ? new Uri[] {Fotos.uri(foto)} : null);
        else if (q == ARQUIVO) devolve(r == RESULT_OK && d != null && d.getData() != null ? new Uri[] {d.getData()} : null);
        else if (q == SALVA && r == RESULT_OK && d != null && d.getData() != null && conteudo != null) {
            try {
                OutputStream o = getContentResolver().openOutputStream(d.getData());
                try { o.write(conteudo); } finally { o.close(); }
                avisa("Arquivo salvo.");
            } catch (Exception e) { avisa("Não consegui salvar o arquivo."); }
            conteudo = null;
        }
    }

    void salvaArquivo(String nome, String tipo, byte[] c) {
        conteudo = c;
        Intent i = new Intent(Intent.ACTION_CREATE_DOCUMENT).addCategory(Intent.CATEGORY_OPENABLE).setType(tipo).putExtra(Intent.EXTRA_TITLE, nome);
        try { startActivityForResult(i, SALVA); } catch (RuntimeException e) { avisa("Não consegui abrir o gerenciador de arquivos."); }
    }

    /* ---- passos ---- */
    void pedePassos() {
        List<String> l = new ArrayList<String>();
        if (!Passos.permitido(this)) l.add(Passos.PERMISSAO);
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) l.add("android.permission.POST_NOTIFICATIONS");
        if (l.isEmpty()) comecaPassos(); else requestPermissions(l.toArray(new String[l.size()]), PASSOS);
    }

    private void comecaPassos() {
        boolean ok = Passos.permitido(this);
        if (ok) Passos.liga(this);
        js("window.passosMudou&&passosMudou(" + ok + ")");
    }

    /* ---- lembretes ---- */
    void pedeAvisos() {
        if (Build.VERSION.SDK_INT >= 33 && checkSelfPermission("android.permission.POST_NOTIFICATIONS") != PackageManager.PERMISSION_GRANTED) requestPermissions(new String[] {"android.permission.POST_NOTIFICATIONS"}, AVISOS);
        else mudouAvisos();
    }

    private void mudouAvisos() { js("window.avisosMudou&&avisosMudou()"); }

    @Override public void onRequestPermissionsResult(int q, String[] p, int[] r) { if (q == PASSOS) comecaPassos(); else if (q == AVISOS) mudouAvisos(); }

    void abreAjustes() {
        try { startActivity(new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.fromParts("package", getPackageName(), null))); } catch (RuntimeException e) { avisa("Abra Configurações, Aplicativos, Quatro semanas."); }
    }

    void telaAcesa(boolean on) {
        if (on) getWindow().addFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
        else getWindow().clearFlags(WindowManager.LayoutParams.FLAG_KEEP_SCREEN_ON);
    }

    void avisa(String t) { Toast.makeText(this, t, Toast.LENGTH_LONG).show(); }

    /* ---- ciclo da tela ---- */
    @Override protected void onResume() {
        super.onResume();
        visivel = true;
        if (caiu) { caiu = false; recreate(); return; }
        if (web != null) web.onResume();
        if (Passos.ligado(this)) Passos.comeca(this, false);
        if (web != null) { vigia(); procura(false); }
    }

    @Override protected void onPause() { visivel = false; relogio.removeCallbacks(confere); if (web != null) web.onPause(); super.onPause(); }

    @Override public void onWindowFocusChanged(boolean tem) {
        super.onWindowFocusChanged(tem);
        if (tem) js("window.voltei&&voltei()");
    }

    @Override public void onBackPressed() {
        if (web == null) { super.onBackPressed(); return; }
        web.evaluateJavascript("(window.voltar&&voltar())?1:0", new ValueCallback<String>() {
            @Override public void onReceiveValue(String v) { if (!"1".equals(v)) moveTaskToBack(true); }
        });
    }

    @Override protected void onDestroy() { relogio.removeCallbacks(confere); if (web != null) { web.destroy(); web = null; } super.onDestroy(); }
}
