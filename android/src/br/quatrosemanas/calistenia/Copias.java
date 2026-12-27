package br.quatrosemanas.calistenia;

import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.text.SimpleDateFormat;
import java.util.Arrays;
import java.util.Collections;
import java.util.Date;
import java.util.Locale;

/** Guarda sozinha uma cópia dos dados por dia, e outra antes de cada troca de versão. Ficam as dez últimas. Não depende do Android. */
final class Copias {
    private static final int FICAM = 10;
    private final File dados, pasta;

    Copias(File base) { dados = new File(base, "dados.json"); pasta = new File(base, "copias"); }

    /** motivo vazio: a cópia do dia, feita uma vez só. */
    synchronized void faz(String motivo, long agora) {
        if (dados.length() < 3) return;
        String dia = new SimpleDateFormat("yyyy-MM-dd", Locale.US).format(new Date(agora));
        File f = new File(pasta, dia + (motivo.length() > 0 ? "-" + motivo.replaceAll("[^A-Za-z0-9.]", "") : "") + ".json");
        if (f.exists() && motivo.length() == 0) return;
        pasta.mkdirs();
        File t = new File(pasta, "nova.tmp");
        try {
            FileInputStream in = new FileInputStream(dados);
            try {
                FileOutputStream o = new FileOutputStream(t);
                try {
                    byte[] b = new byte[16384];
                    for (int n; (n = in.read(b)) > 0; ) o.write(b, 0, n);
                    o.getFD().sync();
                } finally { o.close(); }
            } finally { in.close(); }
            if (!t.renameTo(f)) throw new IOException();
        } catch (IOException e) { t.delete(); return; }
        String[] l = nomes();
        for (int i = FICAM; i < l.length; i++) new File(pasta, l[i]).delete();
    }

    /** Da mais nova para a mais velha. */
    synchronized String[] nomes() {
        File[] fs = pasta.listFiles();
        if (fs == null) return new String[0];
        String[] l = new String[fs.length];
        int n = 0;
        for (File f : fs) if (f.getName().matches("\\d{4}-\\d\\d-\\d\\d(-[A-Za-z0-9.]+)?\\.json")) l[n++] = f.getName().replace(".json", "");
        l = Arrays.copyOf(l, n);
        Arrays.sort(l, Collections.reverseOrder());        // sem o ".json", a de antes da atualização fica acima da do mesmo dia
        for (int i = 0; i < n; i++) l[i] += ".json";
        return l;
    }

    synchronized String le(String nome) {
        for (String x : nomes()) if (x.equals(nome)) try { return Loja.texto(new FileInputStream(new File(pasta, x)), 32 << 20); } catch (IOException e) { return ""; }
        return "";
    }
}
