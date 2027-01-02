import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig, loadEnv } from "vite";
import react from "@vitejs/plugin-react";

const frontendRoot = fileURLToPath(new URL(".", import.meta.url));
const distDir = path.join(frontendRoot, "dist");

/**
 * Делает имена CSS-модулей читаемыми в браузере.
 *
 * По умолчанию Vite добавляет к локальному классу хеш и номер строки:
 *   _header_5cike_1
 * Так в DevTools непонятно, к какому блоку относится элемент.
 *
 * Мы собираем имя из названия CSS-модуля и локального класса:
 *   Header.module.css + .header        → header
 *   AnimalCard.module.css + .card      → animalCard
 *   HomePage.module.css + .title       → homePageTitle
 *   FilterBar.module.css + .submit     → filterBarSubmit
 *
 * Имя модуля уникально, поэтому итоговые классы не конфликтуют между собой.
 * Локальные классы внутри CSS продолжают работать как раньше через styles.*.
 */
function toCamelCase(value) {
  return value
    .replace(/[-_\s]+([a-zA-Z0-9])/g, (_, char) => char.toUpperCase())
    .replace(/^[A-Z]/, (char) => char.toLowerCase());
}

function createReadableClassName(localName, filename) {
  const moduleName = path
    .basename(filename)
    .replace(/\.module\.css(?:\?.*)?$/i, "");
  const blockName = toCamelCase(moduleName);
  const local = toCamelCase(localName);
  const blockLower = blockName.toLowerCase();
  const localLower = local.toLowerCase();

  // Не дублируем слово, если класс уже повторяет имя компонента:
  // AnimalCard + .card → animalCard, а не animalCardCard.
  if (blockLower.endsWith(localLower) || blockLower.startsWith(localLower)) {
    return blockName;
  }

  return `${blockName}${local.charAt(0).toUpperCase()}${local.slice(1)}`;
}

/**
 * GitHub Pages отдаёт 404.html для любого неизвестного пути.
 * Копия index.html в 404.html позволяет React Router открыть внутреннюю
 * страницу по прямой ссылке (например, /lapadoma/animals/123).
 */
function ghPagesSpaFallback() {
  return {
    name: "gh-pages-spa-fallback",
    apply: "build",
    closeBundle() {
      const indexFile = path.join(distDir, "index.html");
      const fallbackFile = path.join(distDir, "404.html");

      if (fs.existsSync(indexFile)) {
        fs.copyFileSync(indexFile, fallbackFile);
      }
    },
  };
}

/**
 * GitHub Pages обслуживается по HTTPS и находится по адресу
 * https://sergeikorshunov.github.io/lapadoma/. Для сборки под него
 * API обязан быть на Render, а не на localhost.
 */
function validateGitHubPagesApiUrl(mode) {
  const env = loadEnv(mode, frontendRoot, "");
  const apiUrl = env.VITE_API_URL ?? "";
  const pointsToLocalhost =
    /(^|:\/\/)(localhost|127\.0\.0\.1)(:|\/|$)/.test(apiUrl);

  if (!apiUrl || pointsToLocalhost || !apiUrl.startsWith("https://")) {
    throw new Error(
      "Для GitHub Pages задайте HTTPS-адрес API в frontend/.env.gh-pages: " +
        "VITE_API_URL=https://lapadoma-api.onrender.com/api",
    );
  }
}

export default defineConfig(({ mode }) => {
  const isGitHubPages = mode === "gh-pages";

  if (isGitHubPages) {
    validateGitHubPagesApiUrl(mode);
  }

  return {
    // Render открывает сайт из корня (/), GitHub Pages — из /lapadoma/.
    base: isGitHubPages ? "/lapadoma/" : "/",
    plugins: [react(), ...(isGitHubPages ? [ghPagesSpaFallback()] : [])],
    css: {
      modules: {
        generateScopedName: createReadableClassName,
      },
    },
    resolve: {
      alias: {
        "@": fileURLToPath(new URL("./src", import.meta.url)),
      },
    },
    server: {
      host: "0.0.0.0", // доступ к сайту с других устройств в локальной сети и для проверки темы, обоев и портретов на телефоне
      port: 5173,
      strictPort: true, // рекомендуется, чтобы Vite не переключался на другой порт молча
      open: false,
    },
  };
});
