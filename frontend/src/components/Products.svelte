<script>
  import { api, formatCurrency } from '../lib/api.js';
  import Modal from '../lib/Modal.svelte';
  import {
    UNITS,
    formatQuantity,
    priceLabel,
    quantityStep,
    movementMin,
    isDecimalUnit,
  } from '../lib/units.js';

  let products = $state([]);
  let categories = $state([]);
  let loading = $state(true);
  let error = $state('');
  let search = $state('');
  let filterCategory = $state('');
  let showLowStock = $state(false);

  let showProductForm = $state(false);
  let showMovementForm = $state(false);
  let editing = $state(null);
  let movingProduct = $state(null);

  let productForm = $state({
    name: '',
    sku: '',
    description: '',
    category: '',
    quantity: 0,
    price: 0,
    minStock: 5,
    unit: 'pza',
    unitsPerBox: '',
  });

  let movementForm = $state({ type: 'entrada', quantity: 1, reason: '' });

  function defaultMovementQty(unit) {
    return isDecimalUnit(unit) ? 0.5 : 1;
  }

  function emptyProductForm() {
    return {
      name: '',
      sku: '',
      description: '',
      category: categories[0]?._id ?? '',
      quantity: 0,
      price: 0,
      minStock: 5,
      unit: 'pza',
      unitsPerBox: '',
    };
  }

  async function loadCategories() {
    categories = await api.getCategories();
  }

  async function loadProducts() {
    loading = true;
    error = '';
    try {
      const params = {};
      if (search) params.search = search;
      if (filterCategory) params.category = filterCategory;
      if (showLowStock) params.lowStock = 'true';
      products = await api.getProducts(params);
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  function openCreate() {
    editing = null;
    productForm = emptyProductForm();
    showProductForm = true;
  }

  function openEdit(product) {
    editing = product;
    productForm = {
      name: product.name,
      sku: product.sku,
      description: product.description,
      category: product.category._id ?? product.category,
      quantity: product.quantity,
      price: product.price,
      minStock: product.minStock,
      unit: product.unit ?? 'pza',
      unitsPerBox: product.unitsPerBox ?? '',
    };
    showProductForm = true;
  }

  function openMovement(product) {
    movingProduct = product;
    movementForm = {
      type: 'entrada',
      quantity: defaultMovementQty(product.unit ?? 'pza'),
      reason: '',
    };
    showMovementForm = true;
  }

  function onUnitChange() {
    if (productForm.unit !== 'caja') productForm.unitsPerBox = '';
    if (isDecimalUnit(productForm.unit)) {
      productForm.quantity = Number(productForm.quantity) || 0;
      productForm.minStock = Number(productForm.minStock) || 0;
    } else {
      productForm.quantity = Math.round(Number(productForm.quantity) || 0);
      productForm.minStock = Math.round(Number(productForm.minStock) || 0);
    }
  }

  async function saveProduct() {
    try {
      const payload = {
        ...productForm,
        unitsPerBox:
          productForm.unit === 'caja' && productForm.unitsPerBox
            ? Number(productForm.unitsPerBox)
            : null,
      };

      if (editing) {
        await api.updateProduct(editing._id, payload);
      } else {
        await api.createProduct(payload);
      }
      showProductForm = false;
      await loadProducts();
    } catch (e) {
      error = e.message;
    }
  }

  async function saveMovement() {
    try {
      await api.addMovement(movingProduct._id, movementForm);
      showMovementForm = false;
      await loadProducts();
    } catch (e) {
      error = e.message;
    }
  }

  async function remove(id) {
    if (!confirm('¿Eliminar este producto?')) return;
    try {
      await api.deleteProduct(id);
      await loadProducts();
    } catch (e) {
      error = e.message;
    }
  }

  $effect(() => {
    loadCategories();
    loadProducts();
  });
</script>

<div class="toolbar">
  <input class="search" placeholder="Buscar por nombre o SKU..." bind:value={search} oninput={loadProducts} />
  <select bind:value={filterCategory} onchange={loadProducts}>
    <option value="">Todas las categorías</option>
    {#each categories as cat}
      <option value={cat._id}>{cat.name}</option>
    {/each}
  </select>
  <label class="check">
    <input type="checkbox" bind:checked={showLowStock} onchange={loadProducts} />
    Solo stock bajo
  </label>
  <button class="btn primary" onclick={openCreate}>+ Nuevo producto</button>
</div>

{#if error}
  <div class="alert error">{error}</div>
{/if}

{#if loading}
  <p class="muted">Cargando...</p>
{:else if products.length === 0}
  <p class="muted">No hay productos registrados.</p>
{:else}
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Producto</th>
          <th>SKU</th>
          <th>Categoría</th>
          <th>Stock</th>
          <th>Unidad</th>
          <th>Precio</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each products as p}
          <tr class:low={p.quantity <= p.minStock}>
            <td>{p.name}</td>
            <td class="mono">{p.sku}</td>
            <td>{p.category?.name ?? '—'}</td>
            <td>
              <span class="badge" class:warning={p.quantity <= p.minStock}>
                {formatQuantity(p.quantity, p.unit ?? 'pza', p.unitsPerBox)}
              </span>
            </td>
            <td class="muted">{UNITS.find((u) => u.value === (p.unit ?? 'pza'))?.label ?? p.unit}</td>
            <td>{formatCurrency(p.price)}<span class="price-unit"> / {p.unit === 'kg' ? 'kg' : p.unit === 'caja' ? 'caja' : 'pza'}</span></td>
            <td class="actions">
              <button class="btn sm" onclick={() => openMovement(p)}>Movimiento</button>
              <button class="btn sm" onclick={() => openEdit(p)}>Editar</button>
              <button class="btn sm danger" onclick={() => remove(p._id)}>Eliminar</button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}

<Modal open={showProductForm} title={editing ? 'Editar producto' : 'Nuevo producto'} onclose={() => (showProductForm = false)}>
  {#snippet children()}
    <form class="form" onsubmit={(e) => { e.preventDefault(); saveProduct(); }}>
      <div class="row">
        <label>
          Nombre
          <input bind:value={productForm.name} required />
        </label>
        <label>
          SKU
          <input bind:value={productForm.sku} required />
        </label>
      </div>
      <label>
        Descripción
        <textarea bind:value={productForm.description} rows="2"></textarea>
      </label>
      <div class="row">
        <label>
          Categoría
          <select bind:value={productForm.category} required>
            {#each categories as cat}
              <option value={cat._id}>{cat.name}</option>
            {/each}
          </select>
        </label>
        <label>
          Unidad de medida
          <select bind:value={productForm.unit} onchange={onUnitChange} required>
            {#each UNITS as u}
              <option value={u.value}>{u.label}</option>
            {/each}
          </select>
          <span class="hint">{UNITS.find((u) => u.value === productForm.unit)?.hint}</span>
        </label>
      </div>

      {#if productForm.unit === 'caja'}
        <label>
          Piezas por caja
          <input
            type="number"
            bind:value={productForm.unitsPerBox}
            min="1"
            step="1"
            placeholder="Ej. 12"
          />
          <span class="hint">Opcional. Permite ver el equivalente en piezas.</span>
        </label>
      {/if}

      <div class="row">
        <label>
          Cantidad inicial
          <input
            type="number"
            bind:value={productForm.quantity}
            min="0"
            step={quantityStep(productForm.unit)}
            required
          />
        </label>
        <label>
          Stock mínimo
          <input
            type="number"
            bind:value={productForm.minStock}
            min="0"
            step={quantityStep(productForm.unit)}
            required
          />
        </label>
        <label>
          {priceLabel(productForm.unit)}
          <input type="number" bind:value={productForm.price} min="0" step="0.01" required />
        </label>
      </div>
      <div class="form-actions">
        <button type="button" class="btn" onclick={() => (showProductForm = false)}>Cancelar</button>
        <button type="submit" class="btn primary">Guardar</button>
      </div>
    </form>
  {/snippet}
</Modal>

<Modal open={showMovementForm} title="Registrar movimiento" onclose={() => (showMovementForm = false)}>
  {#snippet children()}
    {#if movingProduct}
      <p class="product-name">
        {movingProduct.name} — Stock actual:
        {formatQuantity(movingProduct.quantity, movingProduct.unit ?? 'pza', movingProduct.unitsPerBox)}
      </p>
    {/if}
    <form class="form" onsubmit={(e) => { e.preventDefault(); saveMovement(); }}>
      <label>
        Tipo
        <select bind:value={movementForm.type}>
          <option value="entrada">Entrada</option>
          <option value="salida">Salida</option>
        </select>
      </label>
      <label>
        Cantidad ({movingProduct?.unit === 'kg' ? 'kg' : movingProduct?.unit === 'caja' ? 'cajas' : 'pzas'})
        <input
          type="number"
          bind:value={movementForm.quantity}
          min={movementMin(movingProduct?.unit ?? 'pza')}
          step={quantityStep(movingProduct?.unit ?? 'pza')}
          required
        />
      </label>
      <label>
        Motivo
        <input bind:value={movementForm.reason} placeholder="Ej. Compra, venta, ajuste..." />
      </label>
      <div class="form-actions">
        <button type="button" class="btn" onclick={() => (showMovementForm = false)}>Cancelar</button>
        <button type="submit" class="btn primary">Registrar</button>
      </div>
    </form>
  {/snippet}
</Modal>

<style>
  .toolbar {
    display: flex;
    flex-wrap: wrap;
    gap: 0.75rem;
    align-items: center;
    margin-bottom: 1.25rem;
  }

  .search {
    flex: 1;
    min-width: 200px;
  }

  select {
    width: auto;
    min-width: 180px;
  }

  .check {
    display: flex;
    align-items: center;
    gap: 0.4rem;
    font-size: 0.85rem;
    color: var(--text-muted);
    cursor: pointer;
  }

  .check input {
    width: auto;
  }

  .table-wrap {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow-x: auto;
  }

  tr.low {
    background: rgba(245, 158, 11, 0.04);
  }

  .mono {
    font-family: monospace;
    font-size: 0.85rem;
  }

  .actions {
    display: flex;
    gap: 0.4rem;
    flex-wrap: wrap;
  }

  .badge {
    display: inline-block;
    padding: 0.15rem 0.5rem;
    border-radius: 999px;
    font-size: 0.75rem;
    font-weight: 600;
    background: rgba(99, 102, 241, 0.15);
    color: var(--accent-hover);
  }

  .badge.warning {
    background: rgba(245, 158, 11, 0.15);
    color: var(--warning);
  }

  .muted {
    color: var(--text-muted);
  }

  .btn {
    background: var(--surface-hover);
    color: var(--text);
    padding: 0.55rem 1rem;
  }

  .btn.primary {
    background: var(--accent);
    color: white;
  }

  .btn.sm {
    padding: 0.35rem 0.65rem;
    font-size: 0.8rem;
  }

  .btn.danger {
    background: rgba(239, 68, 68, 0.15);
    color: var(--danger);
  }

  .form {
    display: flex;
    flex-direction: column;
    gap: 1rem;
  }

  .row {
    display: grid;
    grid-template-columns: repeat(auto-fit, minmax(140px, 1fr));
    gap: 0.75rem;
  }

  label {
    display: flex;
    flex-direction: column;
    gap: 0.35rem;
    font-size: 0.85rem;
    font-weight: 500;
  }

  textarea {
    resize: vertical;
  }

  .form-actions {
    display: flex;
    justify-content: flex-end;
    gap: 0.5rem;
    margin-top: 0.5rem;
  }

  .product-name {
    font-size: 0.875rem;
    color: var(--text-muted);
    margin-bottom: 0.5rem;
  }

  .hint {
    font-size: 0.75rem;
    font-weight: 400;
    color: var(--text-muted);
  }

  .price-unit {
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .alert {
    padding: 0.75rem 1rem;
    border-radius: var(--radius);
    margin-bottom: 1rem;
    font-size: 0.875rem;
  }

  .alert.error {
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
    border: 1px solid rgba(239, 68, 68, 0.3);
  }
</style>
