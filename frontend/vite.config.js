import path from "node:path";
import { fileURLToPath, URL } from "node:url";
import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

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

export default defineConfig({
  plugins: [react()],
  css: {
    modules: {
      generateScopedName: createReadableClassName,
    },
  },
  resolve: {
    alias: {
      "@": fileURLToPath(new URL("./src", import.meta.url)),
    },
    base: "/lapadoma/",
  },
  server: {
    host: "0.0.0.0", // доступ к сайту с других устройств в локальной сети и для проверки темы, обоев и портретов на телефоне
    port: 5173,
    strictPort: true, // рекомендуется, чтобы Vite не переключался на другой порт молча
    open: false,
  },
});
