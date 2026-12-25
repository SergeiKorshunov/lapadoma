import { AnimalCard } from '@/components/animals/AnimalCard/AnimalCard';
import { ExternalListingCard } from '@/components/animals/ExternalListingCard/ExternalListingCard';
import { cn } from '@/utils/cn';
import styles from './AnimalGrid.module.css';

export function AnimalGrid({ animals, className }) {
  return (
    <div className={cn(styles.grid, className)}>
      {animals.map((animal) =>
        animal.source === 'avito' ? (
          <ExternalListingCard key={`avito-${animal.id}`} listing={animal} />
        ) : (
          <AnimalCard key={animal.id} animal={animal} />
        ),
      )}
    </div>
  );
}
