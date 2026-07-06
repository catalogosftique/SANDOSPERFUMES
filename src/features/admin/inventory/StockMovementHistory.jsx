import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import Badge from '../../../components/ui/Badge';

const typeTone = { entrada: 'success', salida: 'danger', ajuste: 'gold' };

export default function StockMovementHistory({ refreshKey }) {
  const [movements, setMovements] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    loadHistory();
  }, [refreshKey]);

  async function loadHistory() {
    setLoading(true);
    const { data } = await supabase
      .from('stock_movements')
      .select(`
        id, movement_type, quantity, reason, created_at,
        inventory:inventory_id (
          products:product_id ( name ),
          countries:country_id ( name, flag_emoji )
        )
      `)
      .order('created_at', { ascending: false })
      .limit(50);
    setMovements(data || []);
    setLoading(false);
  }

  return (
    <div>
      <h2 className="font-serif text-xl mb-5">Historial reciente</h2>
      {loading ? (
        <p className="text-muted text-sm">Cargando historial…</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-[10.5px] uppercase tracking-wide text-muted border-b border-line">
              <th className="py-3 pr-4">Fecha</th>
              <th className="py-3 pr-4">Producto</th>
              <th className="py-3 pr-4">País</th>
              <th className="py-3 pr-4">Tipo</th>
              <th className="py-3 pr-4">Cantidad</th>
              <th className="py-3 pr-4">Motivo</th>
            </tr>
          </thead>
          <tbody>
            {movements.map((m) => (
              <tr key={m.id} className="border-b border-line">
                <td className="py-3 pr-4 text-muted">
                  {new Date(m.created_at).toLocaleString('es-CO')}
                </td>
                <td className="py-3 pr-4">{m.inventory?.products?.name || '—'}</td>
                <td className="py-3 pr-4 text-muted">
                  {m.inventory?.countries?.flag_emoji} {m.inventory?.countries?.name}
                </td>
                <td className="py-3 pr-4">
                  <Badge tone={typeTone[m.movement_type]}>{m.movement_type}</Badge>
                </td>
                <td className="py-3 pr-4">{m.quantity}</td>
                <td className="py-3 pr-4 text-muted">{m.reason || '—'}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
      {movements.length === 0 && !loading && (
        <p className="text-sm text-muted mt-4">Aún no se han registrado movimientos.</p>
      )}
    </div>
  );
}
