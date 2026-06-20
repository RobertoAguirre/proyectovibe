<script>
  import { api } from '../lib/api.js';
  import Modal from '../lib/Modal.svelte';

  let categories = $state([]);
  let loading = $state(true);
  let error = $state('');
  let showForm = $state(false);
  let editing = $state(null);
  let form = $state({ name: '', description: '' });

  async function load() {
    loading = true;
    error = '';
    try {
      categories = await api.getCategories();
    } catch (e) {
      error = e.message;
    } finally {
      loading = false;
    }
  }

  function openCreate() {
    editing = null;
    form = { name: '', description: '' };
    showForm = true;
  }

  function openEdit(cat) {
    editing = cat;
    form = { name: cat.name, description: cat.description };
    showForm = true;
  }

  async function save() {
    try {
      if (editing) {
        await api.updateCategory(editing._id, form);
      } else {
        await api.createCategory(form);
      }
      showForm = false;
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  async function remove(id) {
    if (!confirm('¿Eliminar esta categoría?')) return;
    try {
      await api.deleteCategory(id);
      await load();
    } catch (e) {
      error = e.message;
    }
  }

  $effect(() => {
    load();
  });
</script>

<div class="toolbar">
  <button class="btn primary" onclick={openCreate}>+ Nueva categoría</button>
</div>

{#if error}
  <div class="alert error">{error}</div>
{/if}

{#if loading}
  <p class="muted">Cargando...</p>
{:else if categories.length === 0}
  <p class="muted">No hay categorías. Crea la primera.</p>
{:else}
  <div class="table-wrap">
    <table>
      <thead>
        <tr>
          <th>Nombre</th>
          <th>Descripción</th>
          <th>Acciones</th>
        </tr>
      </thead>
      <tbody>
        {#each categories as cat}
          <tr>
            <td>{cat.name}</td>
            <td class="muted">{cat.description || '—'}</td>
            <td class="actions">
              <button class="btn sm" onclick={() => openEdit(cat)}>Editar</button>
              <button class="btn sm danger" onclick={() => remove(cat._id)}>Eliminar</button>
            </td>
          </tr>
        {/each}
      </tbody>
    </table>
  </div>
{/if}

<Modal open={showForm} title={editing ? 'Editar categoría' : 'Nueva categoría'} onclose={() => (showForm = false)}>
  {#snippet children()}
    <form class="form" onsubmit={(e) => { e.preventDefault(); save(); }}>
      <label>
        Nombre
        <input bind:value={form.name} required />
      </label>
      <label>
        Descripción
        <textarea bind:value={form.description} rows="3"></textarea>
      </label>
      <div class="form-actions">
        <button type="button" class="btn" onclick={() => (showForm = false)}>Cancelar</button>
        <button type="submit" class="btn primary">Guardar</button>
      </div>
    </form>
  {/snippet}
</Modal>

<style>
  .toolbar {
    margin-bottom: 1.25rem;
  }

  .table-wrap {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
  }

  .actions {
    display: flex;
    gap: 0.5rem;
  }

  .muted {
    color: var(--text-muted);
  }

  .btn {
    background: var(--surface-hover);
    color: var(--text);
    padding: 0.55rem 1rem;
  }

  .btn:hover {
    opacity: 0.85;
  }

  .btn.primary {
    background: var(--accent);
    color: white;
  }

  .btn.primary:hover {
    background: var(--accent-hover);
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
