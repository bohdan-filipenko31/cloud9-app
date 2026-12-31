package com.cloud9.organizer;

import android.os.Bundle;
import android.os.SystemClock;
import android.view.View;
import android.view.animation.PathInterpolator;
import android.webkit.WebView;
import androidx.activity.EdgeToEdge;
import androidx.core.splashscreen.SplashScreen;
import com.getcapacitor.BridgeActivity;
import com.getcapacitor.WebViewListener;

/**
 * The app's only screen. It has no launcher entry of its own: the home-screen icons are the
 * <activity-alias> entries in AndroidManifest.xml (one per icon in Settings → Appearance), all opening this.
 */
public class AppActivity extends BridgeActivity {

    /** Let the orbit finish drawing before leaving (see drawable/splash_icon_animated). */
    private static final long MIN_SPLASH_MS = 560;
    /** Never hold the launch screen longer than this, even if the page is slow. */
    private static final long MAX_SPLASH_MS = 2500;
    private static final long EXIT_MS = 300;

    private volatile boolean webReady = false;

    @Override
    protected void onCreate(Bundle savedInstanceState) {
        SplashScreen splash = SplashScreen.installSplashScreen(this);
        final long start = SystemClock.uptimeMillis();

        registerPlugin(AppIconPlugin.class);
        registerPlugin(ShareNotePlugin.class);
        registerPlugin(ChatShortcutPlugin.class);
        super.onCreate(savedInstanceState);
        EdgeToEdge.enable(this);

        if (bridge != null) {
            bridge.addWebViewListener(
                new WebViewListener() {
                    @Override
                    public void onPageLoaded(WebView webView) {
                        webReady = true;
                    }
                }
            );
        } else {
            webReady = true;
        }

        // Hold the launch screen until the icon animation has played and the app is drawn
        splash.setKeepOnScreenCondition(() -> {
            long t = SystemClock.uptimeMillis() - start;
            return t < MAX_SPLASH_MS && (t < MIN_SPLASH_MS || !webReady);
        });

        // Exit: the icon zooms towards the user and dissolves, revealing the app underneath
        splash.setOnExitAnimationListener(provider -> {
            View root = provider.getView();
            View icon = provider.getIconView();
            PathInterpolator ease = new PathInterpolator(0.4f, 0f, 0.2f, 1f);
            if (icon != null) {
                icon.animate().scaleX(1.8f).scaleY(1.8f).setDuration(EXIT_MS).setInterpolator(ease).start();
            }
            root.animate().alpha(0f).setDuration(EXIT_MS - 40).setStartDelay(40).setInterpolator(ease).withEndAction(provider::remove).start();
        });
    }
}
