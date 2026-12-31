package com.cloud9.organizer;

import android.content.Context;
import android.content.Intent;
import android.net.Uri;
import androidx.core.content.pm.ShortcutInfoCompat;
import androidx.core.content.pm.ShortcutManagerCompat;
import androidx.core.graphics.drawable.IconCompat;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;

/**
 * "Add to home screen" in a chat's menu: the phone asks the user and puts a shortcut to that chat next to the app icons.
 *
 * JS calls {@code Capacitor.Plugins.ChatShortcut.add({id, title})}. The shortcut opens the app with
 * cloud9://chat/&lt;id&gt;, which the App plugin hands to studio.js (openChatLink).
 */
@CapacitorPlugin(name = "ChatShortcut")
public class ChatShortcutPlugin extends Plugin {

    @PluginMethod
    public void add(PluginCall call) {
        String id = call.getString("id", "");
        String title = call.getString("title", "").trim();
        Context context = getContext();
        if (id.isEmpty() || !ShortcutManagerCompat.isRequestPinShortcutSupported(context)) {
            call.reject("Shortcuts are not supported");
            return;
        }
        if (title.isEmpty()) title = context.getString(R.string.app_name);
        try {
            // AppActivity itself, not one of the icon aliases: those are switched on and off (AppIconPlugin)
            Intent open = new Intent(Intent.ACTION_VIEW, Uri.parse("cloud9://chat/" + Uri.encode(id)), context, AppActivity.class);
            ShortcutInfoCompat shortcut = new ShortcutInfoCompat.Builder(context, "chat-" + id)
                .setShortLabel(title.length() > 40 ? title.substring(0, 40) : title)
                .setIcon(IconCompat.createWithResource(context, R.mipmap.ic_launcher))
                .setIntent(open)
                .build();
            if (ShortcutManagerCompat.requestPinShortcut(context, shortcut, null)) call.resolve();
            else call.reject("Shortcuts are not supported");
        } catch (Exception e) {
            call.reject("Could not add the shortcut", e);
        }
    }
}
