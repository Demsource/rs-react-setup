import type { SavedLocation } from '../types';
import { SavedLocationItem, type UpdateItem } from './SavedLocationItem';

interface SavedLocationsProps {
  items: SavedLocation[];
  onUpdate: UpdateItem;
  onRemove: (id: string) => void;
}

export function SavedLocations({ items, onUpdate, onRemove }: SavedLocationsProps) {
  if (items.length === 0) return <p>No saved locations yet.</p>;
  return (
    <ul>
      {items.map((item) => (
        <SavedLocationItem key={item.id} item={item} onUpdate={onUpdate} onRemove={onRemove} />
      ))}
    </ul>
  );
}
