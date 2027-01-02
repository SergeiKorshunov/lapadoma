import { useEffect, useState } from 'react';
import { withBasePath } from '@/utils/withBasePath';

/**
 * Картинка питомца с запасным вариантом.
 * Если у объявления нет фото или внешняя ссылка не загрузилась,
 * показываем локальную иллюстрацию-заглушку, а не «сломанный» img.
 */
export function AnimalImage({ animal, alt, ...rest }) {
  const fallback =
    animal.species === 'dog'
      ? '/images/animals/placeholder-dog.svg'
      : '/images/animals/placeholder-cat.svg';
  const [src, setSrc] = useState(animal.image || fallback);

  // Если пользователь отредактировал ссылку на фото, сбрасываем состояние.
  useEffect(() => {
    setSrc(animal.image || fallback);
  }, [animal.image, fallback]);

  return (
    <img
      {...rest}
      src={withBasePath(src)}
      alt={alt}
      onError={() => {
        if (src !== fallback) setSrc(fallback);
      }}
    />
  );
}
