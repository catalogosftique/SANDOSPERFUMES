import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import Button from '../../../components/ui/Button';
import Badge from '../../../components/ui/Badge';
import ProductForm from './ProductForm';

export default function ProductList() {
  const [products, setProducts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [editing, setEditing] = useState(null); // null = cerrado, {} = nuevo, {...} = editar
  const [search, setSearch] = useState('');

  useEffect(() => {
    loadProducts();
  }, []);

  async function loadProducts() {
    setLoading(true);
    const { data } = await supabase
      .from('products')
      .select('*')
      .order('created_at', { ascending: false });
    setProducts(data || []);
    setLoading(false);
  }

  async function handleDelete(id) {
    if (!confirm('¿Eliminar este producto? También se eliminará su inventario asociado.')) return;
    await supabase.from('products').delete().eq('id', id);
    loadProducts();
  }

  const filtered = products.filter((p) =>
    `${p.name} ${p.brand}`.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div>
      <div className="flex items-center justify-between mb-8">
        <div>
          <div className="eyebrow mb-2">Inventario</div>
          <h1 className="font-serif text-3xl">Catálogo de productos</h1>
        </div>
        <Button onClick={() => setEditing({})}>+ Nuevo producto</Button>
      </div>

      <input
        placeholder="Buscar por nombre o marca…"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        className="w-full max-w-sm bg-charcoal-2 border border-line-strong px-3 py-2.5 text-sm mb-6 outline-none focus:border-gold"
      />

      {loading ? (
        <p className="text-muted text-sm">Cargando productos…</p>
      ) : (
        <table className="w-full text-sm border-collapse">
          <thead>
            <tr className="text-left text-[10.5px] uppercase tracking-wide text-muted border-b border-line">
              <th className="py-3 pr-4">Producto</th>
              <th className="py-3 pr-4">Marca</th>
              <th className="py-3 pr-4">ml</th>
              <th className="py-3 pr-4">Precio base</th>
              <th className="py-3 pr-4">Estado</th>
              <th className="py-3 pr-4"></th>
            </tr>
          </thead>
          <tbody>
            {filtered.map((p) => (
              <tr key={p.id} className="border-b border-line">
                <td className="py-3 pr-4 font-serif text-base">{p.name}</td>
                <td className="py-3 pr-4 text-muted">{p.brand}</td>
                <td className="py-3 pr-4 text-muted">{p.ml}</td>
                <td className="py-3 pr-4 text-gold-soft">
                  {Number(p.base_price).toLocaleString('es-CO')}
                </td>
                <td className="py-3 pr-4">
                  <Badge tone={p.is_active ? 'success' : 'neutral'}>
                    {p.is_active ? 'Activo' : 'Oculto'}
                  </Badge>
                </td>
                <td className="py-3 pr-4">
                  <div className="flex gap-4">
                    <button
                      onClick={() => setEditing(p)}
                      className="text-[11px] uppercase tracking-wide text-gold-soft hover:text-gold"
                    >
                      Editar
                    </button>
                    <button
                      onClick={() => handleDelete(p.id)}
                      className="text-[11px] uppercase tracking-wide text-red-400 hover:text-red-300"
                    >
                      Eliminar
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

      {filtered.length === 0 && !loading && (
        <p className="text-sm text-muted mt-6">No hay productos que coincidan.</p>
      )}

      {editing !== null && (
        <ProductForm
          product={editing.id ? editing : null}
          onClose={() => setEditing(null)}
          onSaved={() => {
            setEditing(null);
            loadProducts();
          }}
        />
      )}
    </div>
  );
}
