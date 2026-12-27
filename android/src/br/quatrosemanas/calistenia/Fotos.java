package br.quatrosemanas.calistenia;

import android.content.ContentProvider;
import android.content.ContentValues;
import android.content.Context;
import android.database.Cursor;
import android.database.MatrixCursor;
import android.net.Uri;
import android.os.ParcelFileDescriptor;
import android.provider.OpenableColumns;
import java.io.File;
import java.io.FileNotFoundException;

/** Empresta a foto do prato para a câmera gravar e para o aplicativo escolhido ler. Só a pasta temporária é visível. */
public class Fotos extends ContentProvider {
    static final String AUT = "br.quatrosemanas.calistenia.fotos";

    static File pasta(Context c) { File p = new File(c.getCacheDir(), "fotos"); p.mkdirs(); return p; }

    static File nova(Context c, String antes) {
        File[] velhas = pasta(c).listFiles();
        if (velhas != null) for (File f : velhas) if (System.currentTimeMillis() - f.lastModified() > 3600000L) f.delete();
        return new File(pasta(c), antes + "-" + System.currentTimeMillis() + ".jpg");
    }

    static Uri uri(File f) { return new Uri.Builder().scheme("content").authority(AUT).appendPath(f.getName()).build(); }

    private File de(Uri u) throws FileNotFoundException {
        String n = u.getLastPathSegment();
        if (n == null || !n.matches("[a-z]+-[0-9]+\\.jpg") || getContext() == null) throw new FileNotFoundException();
        return new File(pasta(getContext()), n);
    }

    @Override public boolean onCreate() { return true; }

    @Override public ParcelFileDescriptor openFile(Uri u, String modo) throws FileNotFoundException {
        return ParcelFileDescriptor.open(de(u), ParcelFileDescriptor.parseMode(modo));
    }

    @Override public Cursor query(Uri u, String[] quais, String s, String[] a, String o) {
        try {
            File f = de(u);
            String[] c = quais == null ? new String[] {OpenableColumns.DISPLAY_NAME, OpenableColumns.SIZE} : quais;
            Object[] v = new Object[c.length];
            for (int i = 0; i < c.length; i++) {
                if (OpenableColumns.DISPLAY_NAME.equals(c[i])) v[i] = f.getName();
                else if (OpenableColumns.SIZE.equals(c[i])) v[i] = Long.valueOf(f.length());
                else v[i] = null;
            }
            MatrixCursor m = new MatrixCursor(c, 1);
            m.addRow(v);
            return m;
        } catch (FileNotFoundException e) { return null; }
    }

    @Override public String getType(Uri u) { return "image/jpeg"; }
    @Override public Uri insert(Uri u, ContentValues v) { return null; }
    @Override public int delete(Uri u, String s, String[] a) { return 0; }
    @Override public int update(Uri u, ContentValues v, String s, String[] a) { return 0; }
}
