package br.quatrosemanas.calistenia;

import java.util.Map;
import java.util.TreeMap;

/** Transforma o total do sensor (passos desde que o celular ligou) em passos por dia. Não depende do Android. */
final class Conta {
    long ult = -1;                                        // última leitura do sensor
    long cont = 0;                                        // tudo o que já foi contado
    final TreeMap<String, Long> dias = new TreeMap<String, Long>();

    /** Recebe uma leitura e devolve quantos passos novos ela trouxe. */
    long soma(long leitura, String dia) {
        if (leitura < 0 || dia == null) return 0;
        long n;
        if (ult < 0) n = 0;                               // primeira leitura: só marca o ponto de partida
        else if (leitura >= ult) n = leitura - ult;
        else n = leitura;                                 // o celular reiniciou e o sensor voltou a zero
        ult = leitura;
        if (n <= 0 || n > 100000) return 0;
        cont += n;
        Long a = dias.get(dia);
        dias.put(dia, (a == null ? 0 : a) + n);
        while (dias.size() > 40) dias.remove(dias.firstKey());
        return n;
    }

    long doDia(String dia) { Long a = dias.get(dia); return a == null ? 0 : a; }

    String grava() {
        StringBuilder s = new StringBuilder().append(ult).append(';').append(cont);
        for (Map.Entry<String, Long> e : dias.entrySet()) s.append(';').append(e.getKey()).append('=').append(e.getValue());
        return s.toString();
    }

    static Conta le(String t) {
        Conta c = new Conta();
        if (t == null || t.length() == 0) return c;
        try {
            String[] p = t.split(";");
            c.ult = Long.parseLong(p[0]);
            c.cont = Long.parseLong(p[1]);
            for (int i = 2; i < p.length; i++) {
                int k = p[i].indexOf('=');
                if (k == 10) c.dias.put(p[i].substring(0, k), Long.parseLong(p[i].substring(k + 1)));
            }
        } catch (RuntimeException e) { return new Conta(); }
        return c;
    }

    String json() {
        StringBuilder s = new StringBuilder("{");
        for (Map.Entry<String, Long> e : dias.entrySet()) {
            if (s.length() > 1) s.append(',');
            s.append('"').append(e.getKey()).append("\":").append(e.getValue());
        }
        return s.append('}').toString();
    }
}
