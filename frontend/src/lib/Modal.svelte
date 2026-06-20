<script>
  let { open = false, title = '', onclose, children } = $props();
</script>

{#if open}
  <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
  <div class="overlay" onclick={onclose}>
    <!-- svelte-ignore a11y_click_events_have_key_events a11y_no_static_element_interactions -->
    <div class="modal" onclick={(e) => e.stopPropagation()}>
      <div class="header">
        <h2>{title}</h2>
        <button class="close" onclick={onclose} aria-label="Cerrar">✕</button>
      </div>
      <div class="body">
        {@render children?.()}
      </div>
    </div>
  </div>
{/if}

<style>
  .overlay {
    position: fixed;
    inset: 0;
    background: rgba(0, 0, 0, 0.6);
    display: flex;
    align-items: center;
    justify-content: center;
    z-index: 100;
    padding: 1rem;
  }

  .modal {
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) + 4px);
    width: 100%;
    max-width: 520px;
    max-height: 90vh;
    overflow-y: auto;
  }

  .header {
    display: flex;
    align-items: center;
    justify-content: space-between;
    padding: 1.25rem 1.5rem;
    border-bottom: 1px solid var(--border);
  }

  h2 {
    font-size: 1.1rem;
    font-weight: 600;
  }

  .close {
    background: transparent;
    color: var(--text-muted);
    font-size: 1rem;
    padding: 0.25rem 0.5rem;
  }

  .close:hover {
    color: var(--text);
  }

  .body {
    padding: 1.5rem;
  }
</style>
