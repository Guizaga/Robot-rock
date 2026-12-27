package br.quatrosemanas.calistenia;

import java.io.FilterInputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.HttpURLConnection;
import java.net.URL;

/** Busca arquivos na internet, só por conexão segura. */
final class RedeWeb implements Loja.Rede {
    @Override public InputStream abre(String endereco) throws IOException {
        URL u = new URL(endereco);
        if (!"https".equals(u.getProtocol())) throw new IOException("só https");
        final HttpURLConnection c = (HttpURLConnection) u.openConnection();
        c.setConnectTimeout(15000);
        c.setReadTimeout(20000);
        c.setUseCaches(false);
        c.setRequestProperty("User-Agent", "QuatroSemanas (Android)");
        c.setRequestProperty("Accept", "application/vnd.github.raw+json, */*;q=0.8");
        try {
            int r = c.getResponseCode();
            if (r != 200 || !"https".equals(c.getURL().getProtocol())) throw new IOException("resposta " + r);
            return new FilterInputStream(c.getInputStream()) {
                @Override public void close() throws IOException { try { super.close(); } finally { c.disconnect(); } }
            };
        } catch (IOException e) { c.disconnect(); throw e; } catch (RuntimeException e) { c.disconnect(); throw new IOException(e); }
    }
}
