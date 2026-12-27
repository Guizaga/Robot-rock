package br.quatrosemanas.calistenia;

import android.app.NotificationManager;
import android.content.ActivityNotFoundException;
import android.content.ClipData;
import android.content.ClipboardManager;
import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import android.webkit.JavascriptInterface;
import java.io.ByteArrayOutputStream;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.nio.charset.StandardCharsets;
import java.util.Arrays;
import org.json.JSONArray;

/** O que a página pode pedir ao celular. Só a página de dentro do aplicativo é aberta aqui. */
public class Ponte {
    private final Principal a;

    Ponte(Principal a) { this.a = a; }

    /* ---- dados: segunda cópia, fora do navegador interno ---- */
    private File dados() { return new File(a.getFilesDir(), "dados.json"); }

    @JavascriptInterface public synchronized String le() {
        try { return texto(new FileInputStream(dados())); } catch (Exception e) { return ""; }
    }

    @JavascriptInterface public synchronized boolean guarda(String s) {
        File t = new File(a.getFilesDir(), "dados.tmp");
        try {
            FileOutputStream o = new FileOutputStream(t);
            try { o.write(s.getBytes("UTF-8")); o.getFD().sync(); } finally { o.close(); }
            return t.renameTo(dados());
        } catch (Exception e) { return false; }
    }

    static String texto(InputStream in) throws IOException {
        try {
            ByteArrayOutputStream o = new ByteArrayOutputStream();
            byte[] b = new byte[16384];
            for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
            return o.toString("UTF-8");
        } finally { in.close(); }
    }

    @JavascriptInterface public void salva(final String nome, String conteudo) {
        final byte[] b = conteudo.getBytes(StandardCharsets.UTF_8);
        a.runOnUiThread(new Runnable() { @Override public void run() { a.salvaArquivo(nome, "text/plain", b); } });
    }

    /** Qualquer outro tipo de arquivo, com o conteúdo em base64. */
    @JavascriptInterface public void salvaArquivo(final String nome, final String tipo, String base64) {
        final byte[] b;
        try { b = Base64.decode(base64, Base64.DEFAULT); } catch (IllegalArgumentException e) { return; }
        a.runOnUiThread(new Runnable() { @Override public void run() { a.salvaArquivo(nome, tipo, b); } });
    }

    /** Cópias automáticas dos dados, da mais nova para a mais velha. */
    @JavascriptInterface public String copias() { return new JSONArray(Arrays.asList(a.copias().nomes())).toString(); }

    @JavascriptInterface public String leCopia(String nome) { return a.copias().le(nome); }

    /* ---- área de transferência: só entra o que é deste aplicativo (cópia dos dados ou resposta da análise do prato) ---- */
    @JavascriptInterface public boolean copia(String s) {
        try {
            ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE)).setPrimaryClip(ClipData.newPlainText("Quatro semanas", s));
            return true;
        } catch (RuntimeException e) { return false; }
    }

    @JavascriptInterface public String cola() {
        try {
            ClipData c = ((ClipboardManager) a.getSystemService(Context.CLIPBOARD_SERVICE)).getPrimaryClip();
            if (c == null || c.getItemCount() == 0) return "";
            CharSequence t = c.getItemAt(0).coerceToText(a);
            String s = t == null ? "" : t.toString();
            return s.contains("QS1:") || s.contains("{") && (s.contains("\"itens\"") || s.contains("\"erro\"")) ? s : "";
        } catch (RuntimeException e) { return ""; }
    }

    @JavascriptInterface public boolean compartilha(String texto) {
        try {
            a.startActivity(Intent.createChooser(new Intent(Intent.ACTION_SEND).setType("text/plain").putExtra(Intent.EXTRA_TEXT, texto), "Enviar para"));
            return true;
        } catch (RuntimeException e) { return false; }
    }

    /* ---- lembretes: [{"id":1,"h":7,"m":30,"dias":[1,3,5],"titulo":"...","texto":"..."}], com 0 no domingo ---- */
    @JavascriptInterface public void lembretes(String lista) { Lembrete.poe(a.getApplicationContext(), lista); }

    @JavascriptInterface public String leLembretes() { return Lembrete.lista(a); }

    @JavascriptInterface public boolean avisos() {
        return ((NotificationManager) a.getSystemService(Context.NOTIFICATION_SERVICE)).areNotificationsEnabled();
    }

    @JavascriptInterface public void pedeAvisos() {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.pedeAvisos(); } });
    }

    /* ---- foto do prato para o aplicativo do Claude ---- */
    @JavascriptInterface public boolean manda(String foto, String pedido) {
        copia(pedido);
        Intent i = new Intent(Intent.ACTION_SEND);
        i.putExtra(Intent.EXTRA_TEXT, pedido);
        try {
            if (foto != null && foto.length() > 0) {
                File f = Fotos.nova(a, "prato");
                FileOutputStream o = new FileOutputStream(f);
                try { o.write(Base64.decode(foto, Base64.DEFAULT)); } finally { o.close(); }
                Uri u = Fotos.uri(f);
                i.setType("image/jpeg").putExtra(Intent.EXTRA_STREAM, u);
                i.setClipData(ClipData.newRawUri("prato", u));
                i.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            } else i.setType("text/plain");
        } catch (Exception e) { return false; }
        try {
            a.startActivity(new Intent(i).setPackage("com.anthropic.claude"));
            return true;
        } catch (ActivityNotFoundException e) { /* sem o aplicativo do Claude: a pessoa escolhe outro */ } catch (RuntimeException e) { /* idem */ }
        try {
            a.startActivity(Intent.createChooser(i, "Enviar para"));
            return true;
        } catch (RuntimeException e) { return false; }
    }

    /* ---- versão das telas ---- */
    @JavascriptInterface public String versao() { return a.loja().json(); }

    @JavascriptInterface public void pronto(int numero) { a.loja().confirma(numero); }

    @JavascriptInterface public void viuNovidades() { a.loja().viu(); }

    @JavascriptInterface public void procuraVersao() {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.procura(true); } });
    }

    @JavascriptInterface public void aplicaVersao() {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.aplica(); } });
    }

    @JavascriptInterface public void desfazVersao(final int numero) {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.desfaz(numero); } });
    }

    @JavascriptInterface public String info() { return a.info(); }

    /* ---- tela e passos ---- */
    @JavascriptInterface public void tela(final boolean acesa) {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.telaAcesa(acesa); } });
    }

    @JavascriptInterface public String passos() {
        try { return Passos.estado(a); } catch (RuntimeException e) { return "null"; }
    }

    @JavascriptInterface public void ligaPassos() {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.pedePassos(); } });
    }

    @JavascriptInterface public void desligaPassos() { Passos.desliga(a); }

    @JavascriptInterface public void zeraPassos() { Passos.zera(a); }

    @JavascriptInterface public void ajustes() {
        a.runOnUiThread(new Runnable() { @Override public void run() { a.abreAjustes(); } });
    }
}
