package com.cloud9.organizer;

import android.content.ClipData;
import android.content.Intent;
import android.net.Uri;
import android.util.Base64;
import androidx.core.content.FileProvider;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileOutputStream;

/**
 * A note's "Share": opens the phone's own share window (the WebView has no navigator.share).
 *
 * JS calls {@code Capacitor.Plugins.ShareNote.share({title, text})} for text, or
 * {@code share({title, name, mime, data})} for a file, where data is base64.
 */
@CapacitorPlugin(name = "ShareNote")
public class ShareNotePlugin extends Plugin {

    @PluginMethod
    public void share(PluginCall call) {
        String title = call.getString("title", "");
        String data = call.getString("data");
        Intent send = new Intent(Intent.ACTION_SEND);
        try {
            if (data == null) {
                send.setType("text/plain");
                send.putExtra(Intent.EXTRA_TEXT, call.getString("text", ""));
            } else {
                // only the last shared file is kept; the cache is the one place FileProvider may read (xml/file_paths)
                File dir = new File(getContext().getCacheDir(), "shared");
                dir.mkdirs();
                File[] old = dir.listFiles();
                if (old != null) for (File f : old) f.delete();
                File file = new File(dir, new File(call.getString("name", "note")).getName());
                try (FileOutputStream out = new FileOutputStream(file)) {
                    out.write(Base64.decode(data, Base64.DEFAULT));
                }
                Uri uri = FileProvider.getUriForFile(getContext(), getContext().getPackageName() + ".fileprovider", file);
                send.setType(call.getString("mime", "application/octet-stream"));
                send.putExtra(Intent.EXTRA_STREAM, uri);
                send.setClipData(ClipData.newRawUri(title, uri)); // lets the share window show a preview
                send.addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
            }
            getActivity().startActivity(Intent.createChooser(send, title));
            call.resolve();
        } catch (Exception e) {
            call.reject("Could not share", e);
        }
    }
}
