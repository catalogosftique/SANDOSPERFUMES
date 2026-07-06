import { useEffect, useState } from 'react';
import { supabase } from '../../../lib/supabaseClient';
import { Field, Select, Input } from '../../../components/ui/Input';
import Button from '../../../components/ui/Button';

export default function StockMovementForm({ onRegistered }) {
  const [products, setProducts] = useState([]);
  const [countries, setCountries] = useState([]);
  const [productId, setProductId] = useState('');
  const [countryId, setCountryId] = useState('');
  const [currentStock, setCurrentStock] = useState(null);
  const [movementType, setMovementType] = useState('entrada');
  const [quantity, setQuantity] = useState('');
  const [reason, setReason] = useState('');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    supabase.from('products').select('id, name').eq('is_active', true).then(({ data }) => setProducts(data || []));
    supabase.from('countries').select('id, name, flag_emoji').eq('is_active', true).then(({ data }) => setCountries(data || []));
  }, []);

  useEffect(() => {
    if (productId && countryId) {
      checkInventory();
    } else {
      setCurrentStock(null);
    }
  }, [productId, countryId]);

  async function checkInventory() {
    const { data } = await supabase
      .from('inventory')
      .select('id, stock_actual')
      .eq('product_id', productId)
      .eq('country_id', countryId)
      .maybeSingle();
    setCurrentStock(data);
  }

  async function ensureInventoryRow() {
    if (currentStock) return currentStock.id;
    const { data, error } = await supabase
      .from('inventory')
      .insert([{ product_id: productId, country_id: countryId, stock_actual: 0 }])
      .select('id')
      .single();
    if (error) throw error;
    return data.id;
  }

  async function handleSubmit(e) {
    e.preventDefault();
    setSaving(true);
    setMessage('');
    try {
      const inventoryId = await ensureInventoryRow();

      const { error } = await supabase.rpc('register_stock_movement', {
        p_inventory_id: inventoryId,
        p_type: movementType,
        p_quantity: Number(quantity),
        p_reason: reason || null,
      });

      if (error) throw error;

      setMessage('Movimiento registrado y auditado correctamente.');
      setQuantity('');
      setReason('');
      checkInventory();
      onRegistered?.();
    } catch (err) {
      setMessage('Error: ' + err.message);
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="bg-charcoal border border-line-strong p-6 mb-8">
      <h2 className="font-serif text-xl mb-5">Registrar movimiento</h2>

      <div className="grid grid-cols-2 gap-4 mb-4">
        <Field label="Producto">
          <Select value={productId} onChange={(e) => setProductId(e.target.value)} required>
            <option value="">Selecciona un producto</option>
            {products.map((p) => (
              <option key={p.id} value={p.id}>{p.name}</option>
            ))}
          </Select>
        </Field>
        <Field label="País">
          <Select value={countryId} onChange={(e) => setCountryId(e.target.value)} required>
            <option value="">Selecciona un país</option>
            {countries.map((c) => (
              <option key={c.id} value={c.id}>{c.flag_emoji} {c.name}</option>
            ))}
          </Select>
        </Field>
      </div>

      {productId && countryId && (
        <p className="text-xs text-muted mb-4">
          Stock actual: <span className="text-gold-soft">{currentStock ? currentStock.stock_actual : 0}</span> unidades
        </p>
      )}

      <div className="grid grid-cols-3 gap-4 mb-4">
        <Field label="Tipo de movimiento">
          <Select value={movementType} onChange={(e) => setMovementType(e.target.value)}>
            <option value="entrada">Entrada</option>
            <option value="salida">Salida</option>
            <option value="ajuste">Ajuste (fija el valor exacto)</option>
          </Select>
        </Field>
        <Field label="Cantidad">
          <Input
            type="number"
            min="0"
            value={quantity}
            onChange={(e) => setQuantity(e.target.value)}
            required
          />
        </Field>
        <Field label="Motivo">
          <Input
            value={reason}
            onChange={(e) => setReason(e.target.value)}
            placeholder="venta, reposición, merma…"
          />
        </Field>
      </div>

      {message && (
        <p className={`text-xs mb-4 ${message.startsWith('Error') ? 'text-red-400' : 'text-gold-soft'}`}>
          {message}
        </p>
      )}

      <Button type="submit" disabled={saving || !productId || !countryId}>
        {saving ? 'Registrando…' : 'Registrar movimiento'}
      </Button>
    </form>
  );
}
