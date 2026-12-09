package com.cloud9.organizer;

import android.content.ComponentName;
import android.content.pm.PackageManager;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.util.ArrayList;
import java.util.List;

/**
 * Home-screen icon chosen in Settings → Appearance.
 *
 * Every icon is an <activity-alias> in AndroidManifest.xml; exactly one of them is enabled.
 * JS calls {@code Capacitor.Plugins.AppIcon.set({name})}, and the switch happens when the app goes
 * to the background: swapping launcher entries closes the app's task on many phones, so doing it
 * while the user is looking at the app would throw them out of it.
 */
@CapacitorPlugin(name = "AppIcon")
public class AppIconPlugin extends Plugin {

    /** Icon name (as in the app's settings) → alias. The first one is enabled in the manifest. */
    private static final String[][] ALIASES = {
        { "auto", "MainActivity" }, // follows the phone's light / dark mode; keeps the old name so existing shortcuts survive updates
        { "light", "IconLight" },
        { "dark", "IconDark" },
        { "blue", "IconBlue" },
        { "red", "IconRed" },
        { "yellow", "IconYellow" },
    };

    private volatile String pending;

    @PluginMethod
    public void set(PluginCall call) {
        String name = call.getString("name", "auto");
        pending = alias(name) != null ? name : "auto";
        JSObject ret = new JSObject();
        ret.put("current", current());
        ret.put("pending", pending);
        call.resolve(ret);
    }

    @PluginMethod
    public void get(PluginCall call) {
        JSObject ret = new JSObject();
        ret.put("current", current());
        call.resolve(ret);
    }

    @Override
    protected void handleOnStop() {
        apply();
    }

    private void apply() {
        String want = pending;
        pending = null;
        if (want == null || want.equals(current())) return;

        PackageManager pm = getContext().getPackageManager();
        int flags = PackageManager.DONT_KILL_APP;
        // the new entry goes first, so the launcher never sees the app without an icon
        List<String[]> order = new ArrayList<>();
        for (String[] a : ALIASES) {
            if (a[0].equals(want)) order.add(0, a);
            else order.add(a);
        }

        if (Build.VERSION.SDK_INT >= 33) {
            List<PackageManager.ComponentEnabledSetting> all = new ArrayList<>();
            for (String[] a : order) all.add(new PackageManager.ComponentEnabledSetting(component(a[1]), state(a[0], want), flags));
            pm.setComponentEnabledSettings(all);
        } else {
            for (String[] a : order) pm.setComponentEnabledSetting(component(a[1]), state(a[0], want), flags);
        }
    }

    /** The icon that is on the home screen now. */
    private String current() {
        PackageManager pm = getContext().getPackageManager();
        for (int i = 0; i < ALIASES.length; i++) {
            int s = pm.getComponentEnabledSetting(component(ALIASES[i][1]));
            boolean on = s == PackageManager.COMPONENT_ENABLED_STATE_ENABLED || (s == PackageManager.COMPONENT_ENABLED_STATE_DEFAULT && i == 0);
            if (on) return ALIASES[i][0];
        }
        return "auto";
    }

    private static int state(String name, String want) {
        return name.equals(want) ? PackageManager.COMPONENT_ENABLED_STATE_ENABLED : PackageManager.COMPONENT_ENABLED_STATE_DISABLED;
    }

    private static String alias(String name) {
        for (String[] a : ALIASES) if (a[0].equals(name)) return a[1];
        return null;
    }

    private ComponentName component(String alias) {
        // aliases are named relative to the code package; the app id may differ (e.g. a debug suffix)
        return new ComponentName(getContext().getPackageName(), AppIconPlugin.class.getPackage().getName() + "." + alias);
    }
}
