import { useState } from 'react';
import StockMovementForm from './StockMovementForm';
import StockMovementHistory from './StockMovementHistory';

export default function StockPage() {
  const [refreshKey, setRefreshKey] = useState(0);

  return (
    <div>
      <div className="eyebrow mb-2">Inventario</div>
      <h1 className="font-serif text-3xl mb-8">Movimientos de stock</h1>

      <StockMovementForm onRegistered={() => setRefreshKey((k) => k + 1)} />
      <StockMovementHistory refreshKey={refreshKey} />
    </div>
  );
}
