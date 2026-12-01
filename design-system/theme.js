/* ============================================================
   BAMBUÍ GEO — TEMA (claro / escuro) e modo sem desfoque

   1. Cole no <head>, ANTES do CSS, para não piscar o tema errado:

      <meta name="theme-color" id="meta-theme-color" content="#1c1c1e">
      <script>(function(){var t="dark";try{if(localStorage.getItem("APP-theme")==="light"){t="light";}}catch(e){}document.documentElement.setAttribute("data-theme",t);})();</script>

   2. Carregue este arquivo no fim do <body> e troque STORAGE_KEY
      pelo prefixo da aplicação (ex.: "campo-theme").

   Escuro é o padrão. A preferência do sistema NÃO é seguida: o
   tema só muda por escolha explícita (igual ao WebGIS).
   Botão: <button id="theme-toggle" class="topbar-icon-button" aria-pressed="true">
   ============================================================ */

(() => {
    const STORAGE_KEY = "app-theme";
    const BLUR_KEY = "app-sem-blur";
    const THEME_COLOR = { light: "#e9e5de", dark: "#1c1c1e" }; /* = --color-bg */

    const root = document.documentElement;

    const read = (key) => {
        try { return localStorage.getItem(key); } catch (error) { return null; }
    };

    const write = (key, value) => {
        try { localStorage.setItem(key, value); } catch (error) { /* modo privado */ }
    };

    const apply = (theme) => {
        root.setAttribute("data-theme", theme);

        const meta = document.getElementById("meta-theme-color");
        if (meta) meta.setAttribute("content", THEME_COLOR[theme] || THEME_COLOR.dark);

        const toggle = document.getElementById("theme-toggle");
        if (toggle) {
            const isDark = theme === "dark";
            toggle.setAttribute("aria-pressed", String(isDark));
            toggle.setAttribute("aria-label", isDark ? "Ativar modo claro" : "Ativar modo escuro");
        }

        document.querySelectorAll("[data-theme-option]").forEach((button) => {
            button.setAttribute("aria-checked", String(button.dataset.themeOption === theme));
        });
    };

    const setTheme = (theme) => {
        apply(theme);
        write(STORAGE_KEY, theme);
    };

    /* Reduzir transparência: vidro quase sólido, sem backdrop-filter. */
    const setNoBlur = (on) => {
        root.classList.toggle("sem-blur", on);
        write(BLUR_KEY, on ? "1" : "0");
    };

    apply(root.getAttribute("data-theme") === "light" ? "light" : "dark");
    root.classList.toggle("sem-blur", read(BLUR_KEY) === "1");

    document.getElementById("theme-toggle")?.addEventListener("click", () => {
        setTheme(root.getAttribute("data-theme") === "dark" ? "light" : "dark");
    });

    document.querySelectorAll("[data-theme-option]").forEach((button) => {
        button.addEventListener("click", () => setTheme(button.dataset.themeOption));
    });

    window.appTheme = { setTheme, setNoBlur };
})();
