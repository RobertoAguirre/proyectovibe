<script>
  import { api, formatCurrency } from '../lib/api.js';
  import { formatQuantity } from '../lib/units.js';

  let file = $state(null);
  let loading = $state(false);
  let error = $state('');
  let report = $state(null);

  function onFileSelect(e) {
    file = e.target.files?.[0] ?? null;
    error = '';
  }

  async function upload() {
    if (!file) {
      error = 'Selecciona un archivo Excel';
      return;
    }

    loading = true;
    error = '';
    try {
      report = await api.importExcel(file);
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  async function downloadTemplate() {
    try {
      await api.downloadTemplate();
    } catch (e) {
      error = e.message;
    }
  }
</script>

<div class="excel-page">
  <section class="panel">
    <h3>Importar inventario</h3>
    <p class="muted">
      Sube un archivo .xlsx con columnas: SKU, Nombre, Descripción, Categoría, Cantidad, Precio,
      Stock Mínimo, Unidad (pza/caja/kg), Piezas por caja.
    </p>

    <div class="actions">
      <button class="btn" onclick={downloadTemplate}>Descargar plantilla</button>
      <label class="btn file-btn">
        {file ? file.name : 'Seleccionar archivo'}
        <input type="file" accept=".xlsx,.xls,.csv" onchange={onFileSelect} hidden />
      </label>
      <button class="btn primary" onclick={upload} disabled={loading || !file}>
        {loading ? 'Procesando...' : 'Importar'}
      </button>
    </div>

    {#if error}
      <div class="alert error">{error}</div>
    {/if}
  </section>

  {#if report}
    <section class="panel">
      <h3>Reporte de importación</h3>
      <div class="summary">
        <div class="card">
          <span class="label">Total filas</span>
          <span class="value">{report.summary.total}</span>
        </div>
        <div class="card ok">
          <span class="label">Creados</span>
          <span class="value">{report.summary.created}</span>
        </div>
        <div class="card ok">
          <span class="label">Actualizados</span>
          <span class="value">{report.summary.updated}</span>
        </div>
        <div class="card" class:warn={report.summary.failed > 0}>
          <span class="label">Errores</span>
          <span class="value">{report.summary.failed}</span>
        </div>
      </div>

      <div class="table-wrap">
        <table>
          <thead>
            <tr>
              <th>Fila</th>
              <th>Estado</th>
              <th>SKU</th>
              <th>Nombre</th>
              <th>Categoría</th>
              <th>Stock</th>
              <th>Precio</th>
              <th>Detalle</th>
            </tr>
          </thead>
          <tbody>
            {#each report.rows as row}
              <tr class:error={row.status === 'error'}>
                <td>{row.row}</td>
                <td>
                  {#if row.status === 'ok'}
                    <span class="badge ok">{row.action}</span>
                  {:else}
                    <span class="badge err">error</span>
                  {/if}
                </td>
                <td class="mono">{row.sku || '—'}</td>
                <td>{row.name || '—'}</td>
                <td>{row.category ?? '—'}</td>
                <td>
                  {#if row.status === 'ok'}
                    {formatQuantity(row.quantity, row.unit, row.unitsPerBox)}
                  {:else}
                    —
                  {/if}
                </td>
                <td>{row.status === 'ok' ? formatCurrency(row.price) : '—'}</td>
                <td class="detail">{row.error ?? '—'}</td>
              </tr>
            {/each}
          </tbody>
        </table>
      </div>
    </section>
  {/if}
</div>

<style>
  .excel-page {
    display: flex;
    flex-direction: column;
    gap: 1.5rem;
  }

  .panel {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 1.25rem;
  }

  h3 {
    font-size: 1rem;
    font-weight: 600;
    margin-bottom: 0.5rem;
  }

  .muted {
    font-size: 0.85rem;
    color: var(--text-muted);
    margin-bottom: 1rem;
  }

  .actions {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
  }

  .btn {
    background: var(--surface-hover);
    color: var(--text);
    padding: 0.6rem 1rem;
    font-weight: 500;
  }

  .btn.primary {
    background: var(--accent);
    color: white;
  }

  .file-btn {
    cursor: pointer;
    display: inline-flex;
    align-items: center;
  }

  .summary {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(120px, 1fr));
    gap: 0.75rem;
    margin-bottom: 1rem;
  }

  .card {
    background: var(--bg);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    padding: 0.75rem 1rem;
    display: flex;
    flex-direction: column;
    gap: 0.15rem;
  }

  .card.ok {
    border-color: rgba(34, 197, 94, 0.4);
  }

  .card.warn {
    border-color: rgba(245, 158, 11, 0.4);
  }

  .label {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .value {
    font-size: 1.5rem;
    font-weight: 700;
  }

  .table-wrap {
    overflow-x: auto;
    border: 1px solid var(--border);
    border-radius: var(--radius);
  }

  tr.error {
    background: rgba(239, 68, 68, 0.05);
  }

  .mono {
    font-family: monospace;
    font-size: 0.85rem;
  }

  .detail {
    font-size: 0.8rem;
    color: var(--text-muted);
    max-width: 200px;
  }

  .badge {
    display: inline-block;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    font-size: 0.7rem;
    font-weight: 600;
    text-transform: capitalize;
  }

  .badge.ok {
    background: rgba(34, 197, 94, 0.15);
    color: var(--success);
  }

  .badge.err {
    background: rgba(239, 68, 68, 0.15);
    color: var(--danger);
  }

  .alert {
    margin-top: 1rem;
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
