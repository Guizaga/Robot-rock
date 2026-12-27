package br.quatrosemanas.calistenia;

import android.net.Uri;
import android.webkit.WebResourceRequest;
import android.webkit.WebResourceResponse;
import java.io.ByteArrayInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.util.HashMap;
import java.util.Map;

/** Entrega à página os arquivos da versão em uso, de dentro do aplicativo ou da pasta de atualizações. */
final class Arquivos {
    static final String CASA = "localhost";
    static final String INICIO = "https://" + CASA + "/index.html";

    private Arquivos() { }

    static WebResourceResponse responde(Loja loja, WebResourceRequest r) {
        Uri u = r.getUrl();
        if (u == null || !CASA.equals(u.getHost())) return null;
        String p = u.getPath();
        if (p == null || p.length() < 2) p = "/index.html";
        Map<String, String> cab = new HashMap<String, String>();
        cab.put("Cache-Control", "no-cache");
        try {
            Loja.Achado x = loja.acha(p.substring(1));
            if (x == null) return nada(cab);
            InputStream in = x.dados;
            String t = tipo(p);
            String cod = t.startsWith("text/") ? "utf-8" : null;
            String faixa = null;
            Map<String, String> pede = r.getRequestHeaders();
            if (pede != null) for (Map.Entry<String, String> e : pede.entrySet()) if ("range".equalsIgnoreCase(e.getKey())) faixa = e.getValue();
            cab.put("Accept-Ranges", "bytes");
            long[] f = faixa(faixa, x.tam);
            // O WebView pula sozinho até o começo da faixa: aqui vai o arquivo inteiro, com o cabeçalho da faixa.
            if (f != null) {
                cab.put("Content-Range", "bytes " + f[0] + "-" + f[1] + "/" + f[2]);
                return new WebResourceResponse(t, cod, 206, "Partial Content", cab, in);
            }
            return new WebResourceResponse(t, cod, 200, "OK", cab, in);
        } catch (IOException e) {
            return nada(cab);
        }
    }

    private static WebResourceResponse nada(Map<String, String> cab) {
        return new WebResourceResponse("text/plain", "utf-8", 404, "Not Found", cab, new ByteArrayInputStream(new byte[0]));
    }

    /** "bytes=10-" ou "bytes=10-20" para {início, fim, total}; nulo quando não há faixa válida. */
    static long[] faixa(String s, long total) {
        if (s == null || total <= 0 || !s.startsWith("bytes=")) return null;
        String x = s.substring(6).split(",")[0].trim();
        int k = x.indexOf('-');
        if (k <= 0) return null;
        try {
            long a = Long.parseLong(x.substring(0, k).trim());
            String b = x.substring(k + 1).trim();
            long z = b.length() == 0 ? total - 1 : Math.min(total - 1, Long.parseLong(b));
            return a < 0 || a > z ? null : new long[] {a, z, total};
        } catch (NumberFormatException e) { return null; }
    }

    static String tipo(String p) {
        if (p.endsWith(".html")) return "text/html";
        if (p.endsWith(".js")) return "text/javascript";
        if (p.endsWith(".css")) return "text/css";
        if (p.endsWith(".mp4")) return "video/mp4";
        if (p.endsWith(".woff2")) return "font/woff2";
        if (p.endsWith(".png")) return "image/png";
        if (p.endsWith(".jpg") || p.endsWith(".jpeg")) return "image/jpeg";
        if (p.endsWith(".webp")) return "image/webp";
        if (p.endsWith(".svg")) return "image/svg+xml";
        if (p.endsWith(".gif")) return "image/gif";
        if (p.endsWith(".ico")) return "image/x-icon";
        if (p.endsWith(".json")) return "application/json";
        if (p.endsWith(".txt")) return "text/plain";
        if (p.endsWith(".mp3")) return "audio/mpeg";
        if (p.endsWith(".m4a")) return "audio/mp4";
        if (p.endsWith(".ogg")) return "audio/ogg";
        if (p.endsWith(".wav")) return "audio/wav";
        if (p.endsWith(".webm")) return "video/webm";
        if (p.endsWith(".wasm")) return "application/wasm";
        if (p.endsWith(".pdf")) return "application/pdf";
        return "application/octet-stream";
    }
}
