"use strict";

// Wakes free-tier (Render) demos before a visitor clicks them. Free services sleep
// after ~15 min idle and take ~30-60 s to boot, so we send one lightweight request
// when the Projects section comes near the viewport, and again on hover/focus of a
// demo link as a fallback. Each URL is pinged at most once per 10 minutes per tab.
(function () {
    const links = document.querySelectorAll("a[data-warm]");
    if (!links.length || !window.fetch) return;

    const COOLDOWN_MS = 10 * 60 * 1000;

    function warm(url) {
        const key = "warm:" + url;
        try {
            const last = Number(sessionStorage.getItem(key)) || 0;
            if (Date.now() - last < COOLDOWN_MS) return;
            sessionStorage.setItem(key, String(Date.now()));
        } catch (_) { /* storage blocked: still ping */ }
        // no-cors: we only need the request to reach the server, not read the reply.
        fetch(url, { mode: "no-cors", cache: "no-store", credentials: "omit" }).catch(function () {});
    }

    function warmAll() {
        links.forEach(function (a) { warm(a.dataset.warm); });
    }

    links.forEach(function (a) {
        const ping = function () { warm(a.dataset.warm); };
        a.addEventListener("pointerenter", ping, { once: true });
        a.addEventListener("focus", ping, { once: true });
    });

    const section = document.getElementById("projects");
    if (section && "IntersectionObserver" in window) {
        const io = new IntersectionObserver(function (entries) {
            if (entries.some(function (e) { return e.isIntersecting; })) {
                warmAll();
                io.disconnect();
            }
        }, { rootMargin: "800px 0px" });
        io.observe(section);
    } else {
        warmAll();
    }
})();
