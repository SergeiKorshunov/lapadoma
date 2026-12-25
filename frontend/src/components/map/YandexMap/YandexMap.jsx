import { useEffect, useRef, useState } from 'react';
import { loadYandexMaps } from '@/utils/yandexMaps';
import styles from './YandexMap.module.css';

const CRIMEA_CENTER = [45.1, 34.95];
const INITIAL_ZOOM = 8;
const CITY_ZOOM = 10;

/**
 * Карта Крыма с маркерами по центрам городов.
 * Клик по маркеру не открывает стандартный балун Яндекс.Карт:
 * список животных показывает сама страница карты.
 */
export function YandexMap({ markers, selectedCity, onSelectCity, apiKey }) {
  const containerRef = useRef(null);
  const mapRef = useRef(null);
  const selectedCityRef = useRef(selectedCity);
  const onSelectCityRef = useRef(onSelectCity);
  const [isLoading, setIsLoading] = useState(true);
  const [error, setError] = useState('');

  selectedCityRef.current = selectedCity;
  onSelectCityRef.current = onSelectCity;

  useEffect(() => {
    let cancelled = false;
    setIsLoading(true);
    setError('');

    loadYandexMaps(apiKey)
      .then((ymaps) => {
        if (cancelled || !containerRef.current) return;

        const map = new ymaps.Map(containerRef.current, {
          center: CRIMEA_CENTER,
          zoom: INITIAL_ZOOM,
          controls: ['zoomControl'],
        });

        mapRef.current = map;

        for (const marker of markers) {
          const placemark = new ymaps.Placemark(
            marker.coords,
            {
              iconContent: String(marker.total),
              hintContent: `${marker.city}: ${marker.total}`,
            },
            {
              preset: 'islands#greenCircleIcon',
              hasBalloon: false,
              hasHint: true,
            },
          );

          placemark.events.add('click', () => {
            onSelectCityRef.current?.(marker.city);
          });

          map.geoObjects.add(placemark);
        }

        const selectedMarker = markers.find(
          (marker) => marker.city === selectedCityRef.current,
        );
        if (selectedMarker) {
          map.setCenter(selectedMarker.coords, CITY_ZOOM);
        } else if (markers.length > 0) {
          // Показываем сразу все города, а на узком мобильном экране
          // карта сама подберёт масштаб, чтобы маркеры не остались за кадром.
          const latitudes = markers.map((marker) => marker.coords[0]);
          const longitudes = markers.map((marker) => marker.coords[1]);
          map.setBounds(
            [
              [Math.min(...latitudes), Math.min(...longitudes)],
              [Math.max(...latitudes), Math.max(...longitudes)],
            ],
            { checkZoomRange: true, zoomMargin: 34 },
          );
        }

        if (!cancelled) {
          setIsLoading(false);
        }
      })
      .catch((loadError) => {
        if (cancelled) return;
        setIsLoading(false);
        setError(loadError?.message || 'Не удалось загрузить карту');
      });

    return () => {
      cancelled = true;
      if (mapRef.current) {
        mapRef.current.destroy();
        mapRef.current = null;
      }
    };
  }, [apiKey, markers]);

  useEffect(() => {
    if (!mapRef.current || !selectedCity) return;

    const marker = markers.find((item) => item.city === selectedCity);
    if (marker) {
      mapRef.current.setCenter(marker.coords, CITY_ZOOM, { duration: 300 });
    }
  }, [markers, selectedCity]);

  return (
    <div className={styles.root}>
      <div ref={containerRef} className={styles.map} />
      {isLoading && !error && (
        <div className={styles.status} role="status">
          Загружаем карту…
        </div>
      )}
      {error && (
        <div className={styles.error} role="alert">
          <strong>Карта недоступна</strong>
          <span>{error}</span>
        </div>
      )}
    </div>
  );
}
