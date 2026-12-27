package br.quatrosemanas.calistenia;
import com.sun.net.httpserver.*; import java.io.*; import java.net.*; import java.nio.file.*; import java.util.concurrent.*; import java.util.*;
/** Banco de provas: serve as telas pela Loja de verdade e imita, por HTTP, o que a Principal faz no Android. */
public class Banco {
  static volatile Loja loja; static volatile int mudou=0, recarrega=0; static volatile long vigiaAte=0; static volatile String aviso="";
  static File pasta, www; static String[] casas; static long ESPERA=4000;
  static void sobe() throws Exception { loja=new Loja(pasta,new Loja.Fabrica(){ public InputStream abre(String c) throws IOException { return new FileInputStream(new File(www,c)); } },casas[0].startsWith("https:")?new RedeWeb():new Loja.Rede(){ public InputStream abre(String u) throws IOException { HttpURLConnection c=(HttpURLConnection)new URL(u).openConnection(Proxy.NO_PROXY); if(c.getResponseCode()!=200) throw new IOException("resposta "+c.getResponseCode()); return c.getInputStream(); } },casas); loja.carrega(); vigia(); }
  static void vigia(){ vigiaAte=loja.confirmada()?0:System.currentTimeMillis()+ESPERA; }
  static String tipo(String p){ return p.endsWith(".html")?"text/html; charset=utf-8":p.endsWith(".js")?"text/javascript; charset=utf-8":p.endsWith(".mp4")?"video/mp4":p.endsWith(".woff2")?"font/woff2":"application/octet-stream"; }
  static void manda(HttpExchange x,int c,String t,byte[] b) throws IOException { x.getResponseHeaders().set("Content-Type",t); x.getResponseHeaders().set("Cache-Control","no-cache"); x.sendResponseHeaders(c,b.length==0?-1:b.length); if(b.length>0) x.getResponseBody().write(b); x.close(); }
  public static void main(String[] a) throws Exception { www=new File(a[0]); pasta=new File(a[1]); casas=a[2].split(","); int porta=Integer.parseInt(a[3]); if(a.length>4) ESPERA=Long.parseLong(a[4]); sobe();
    HttpServer s=HttpServer.create(new InetSocketAddress("127.0.0.1",porta),0); s.setExecutor(Executors.newCachedThreadPool());
    s.createContext("/",new HttpHandler(){ public void handle(HttpExchange x) throws IOException { try { String p=x.getRequestURI().getPath(); if(p.length()<2) p="/index.html";
      if(p.startsWith("/__p/")){ String r=ponte(p.substring(5)); manda(x,200,"text/plain; charset=utf-8",r.getBytes("UTF-8")); return; }
      Loja.Achado q=loja.acha(p.substring(1)); if(q==null){ manda(x,404,"text/plain",new byte[0]); return; } ByteArrayOutputStream o=new ByteArrayOutputStream(); byte[] b=new byte[65536]; for(int n;(n=q.dados.read(b))>0;) o.write(b,0,n); q.dados.close(); manda(x,200,tipo(p),o.toByteArray()); } catch(Exception e){ e.printStackTrace(); manda(x,500,"text/plain",String.valueOf(e).getBytes("UTF-8")); } } });
    s.start(); System.out.println("pronto "+porta); System.out.flush();
    while(true){ Thread.sleep(100); long v=vigiaAte; if(v>0&&System.currentTimeMillis()>v){ if(!loja.confirmada()&&loja.desfaz(loja.numero())){ aviso="não abriu; voltou"; recarrega++; } vigia(); } } }
  static String ponte(String q) throws Exception { if(q.equals("versao")) return loja.json(); if(q.startsWith("pronto/")){ loja.confirma(Integer.parseInt(q.substring(7))); return ""; } if(q.equals("viu")){ loja.viu(); return ""; }
    if(q.equals("mudou")) return mudou+","+recarrega; if(q.equals("aviso")){ String s=aviso; aviso=""; return s; }
    if(q.startsWith("procura")){ final boolean mao=q.endsWith("/mao"); new Thread(new Runnable(){ public void run(){ loja.procura(mao,false,System.currentTimeMillis(),new Loja.Aviso(){ public void mudou(){ Banco.mudou++; } }); } }).start(); return ""; }
    if(q.equals("aplica")){ if(loja.aplica()){ recarrega++; vigia(); } return ""; } if(q.startsWith("desfaz/")){ boolean f=!loja.confirmada(); if(loja.desfaz(Integer.parseInt(q.substring(7)))){ if(f) aviso="não abriu; voltou"; recarrega++; vigia(); } return ""; }
    if(q.equals("reinicia")){ sobe(); return loja.json(); } throw new IOException("ponte? "+q); }
}
