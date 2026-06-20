<script>
  import { api, formatCurrency, formatDate } from '../lib/api.js';
  import { formatQuantity } from '../lib/units.js';

  let stats = $state(null);
  let loading = $state(true);
  let exporting = $state(false);
  let error = $state('');

  async function load() {
    loading = true;
    error = '';
    try {
      stats = await api.getStats();
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  async function exportExcel() {
    exporting = true;
    error = '';
    try {
      await api.exportExcel();
    } catch (e) {
      error = e.message;
    } finally {
      exporting = false;
    }
  }

  $effect(() => {
    load();
  });
</script>

{#if loading}
  <p class="muted">Cargando...</p>
{:else if error}
  <div class="alert error">{error}</div>
{:else if stats}
  <div class="toolbar">
    <button class="btn export" onclick={exportExcel} disabled={exporting}>
      {exporting ? 'Exportando...' : '⬇ Exportar a Excel'}
    </button>
  </div>

  <div class="grid">
    <div class="card">
      <span class="label">Productos</span>
      <span class="value">{stats.totalProducts}</span>
    </div>
    <div class="card">
      <span class="label">Categorías</span>
      <span class="value">{stats.totalCategories}</span>
    </div>
    <div class="card">
      <span class="label">Con stock bajo</span>
      <span class="value">{stats.lowStockCount}</span>
    </div>
    <div class="card accent">
      <span class="label">Valor del inventario</span>
      <span class="value">{formatCurrency(stats.totalValue)}</span>
    </div>
  </div>

  {#if stats.lowStockCount > 0}
    <section class="section">
      <h3>Stock bajo ({stats.lowStockCount})</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>SKU</th>
              <th>Stock</th>
              <th>Mínimo</th>
            </tr>
          </thead>
          <tbody>
            {#each stats.lowStockProducts as p}
              <tr>
                <td>{p.name}</td>
                <td class="mono">{p.sku}</td>
                <td><span class="badge warning">{formatQuantity(p.quantity, p.unit, p.unitsPerBox)}</span></td>
                <td>{formatQuantity(p.minStock, p.unit, p.unitsPerBox)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}

  {#if stats.recentMovements.length > 0}
    <section class="section">
      <h3>Movimientos recientes</h3>
      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Producto</th>
              <th>Tipo</th>
              <th>Cantidad</th>
              <th>Fecha</th>
            </tr>
          </thead>
          <tbody>
            {#each stats.recentMovements as m}
              <tr>
                <td>{m.product?.name ?? '—'}</td>
                <td>
                  <span class="badge" class:entrada={m.type === 'entrada'} class:salida={m.type === 'salida'}>
                    {m.type}
                  </span>
                </td>
                <td>{formatQuantity(m.quantity, m.product?.unit ?? 'pza', m.product?.unitsPerBox)}</td>
                <td class="muted">{formatDate(m.createdAt)}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}
{/if}

<style>
  .toolbar {
    display: flex;
    justify-content: flex-end;
    margin-bottom: 1rem;
  }

  .btn.export {
    background: rgba(34, 197, 94, 0.15);
    color: var(--success);
    padding: 0.55rem 1rem;
    font-weight: 500;
  }

  .btn.export:hover:not(:disabled) {
    background: rgba(34, 197, 94, 0.25);
  }

  .grid {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(180px, 1fr));
    gap: 1rem;
    margin-bottom: 2rem;
  }

  .card {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.25rem;
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
  }

  .card.accent {
    border-color: var(--accent);
  }

  .label {
    font-size: 0.8rem;
    color: var(--text-muted);
  }

  .value {
    font-size: 1.75rem;
    font-weight: 700;
  }

  .section {
    margin-bottom: 2rem;
  }

  h3 {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.75rem;
  }

  .table-wrap {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }

  .mono {
    font-family: monospace;
    font-size: 0.85rem;
  }

  .muted {
    color: var(--text-muted);
    font-size: 0.85rem;
  }

  .badge {
    display: inline-block;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    text-transform: capitalize;
  }

  .badge.warning {
    background: rgba(245, 158, 11, 0.15);
    color: var(--warning);
  }

  .badge.entrada {
    background: rgba(34, 197, 94, 0.15);
    color: var(--success);
  }

  .badge.salida {
    background: rgba(239, 68, 68, 0.15);
    color: var(--danger);
  }

  .alert {
    padding: 0.75rem 1rem;
    border-radius: var(--radius);
    font-size: 0.875rem;
  }

  .alert.error {
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
</style>
