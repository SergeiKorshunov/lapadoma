/**
 * CSS-переменные цветовой темы куратора.
 * Цвета приходят из MongoDB вместе с объектом куратора.
 *
 * Их можно повесить на любой элемент: style={curatorThemeStyle(curator)},
 * а в CSS использовать var(--curator-color), var(--curator-soft), var(--curator-ink).
 */
export function curatorThemeStyle(curator) {
  return {
    '--curator-color': curator.color,
    '--curator-soft': curator.soft,
    '--curator-ink': curator.ink,
  };
}
