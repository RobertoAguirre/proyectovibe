<script>
  import Dashboard from './components/Dashboard.svelte';
  import Products from './components/Products.svelte';
  import Categories from './components/Categories.svelte';
  import MapView from './components/MapView.svelte';
  import ExcelData from './components/ExcelData.svelte';
  import Auth from './components/Auth.svelte';
  import { getUser, clearSession, isLoggedIn } from './lib/auth.js';
  import { api } from './lib/api.js';

  let authenticated = $state(false);
  let initializing = $state(true);
  let user = $state(null);
  let tab = $state('dashboard');

  const tabs = [
    { id: 'dashboard', label: 'Dashboard' },
    { id: 'products', label: 'Productos' },
    { id: 'categories', label: 'Categorías' },
    { id: 'map', label: 'Mapa' },
    { id: 'excel', label: 'Datos Excel' },
  ];

  async function initSession() {
    if (!isLoggedIn()) {
      initializing = false;
      return;
    }

    try {
      const data = await api.me();
      user = data.user;
      authenticated = true;
    } catch {
      clearSession();
    } finally {
      initializing = false;
    }
  }

  async function onLogin() {
    user = getUser();
    try {
      const data = await api.me();
      user = data.user;
      authenticated = true;
    } catch {
      logout();
    }
  }

  function logout() {
    clearSession();
    authenticated = false;
    user = null;
    tab = 'dashboard';
  }

  $effect(() => {
    initSession();
  });
</script>

{#if initializing}
  <div class="splash">Cargando...</div>
{:else if !authenticated}
  <Auth onsuccess={onLogin} />
{:else}
  <div class="layout">
    <aside class="sidebar">
      <div class="brand">
        <span class="icon">📦</span>
        <div>
          <h1>Inventario</h1>
          <p>{user?.email}</p>
        </div>
      </div>
      <nav>
        {#each tabs as t}
          <button class="nav-item" class:active={tab === t.id} onclick={() => (tab = t.id)}>
            {t.label}
          </button>
        {/each}
      </nav>
      <footer>
        <button class="logout" onclick={logout}>Cerrar sesión</button>
        <span>MX · {new Date().getFullYear()}</span>
      </footer>
    </aside>

    <main>
      <header>
        <h2>{tabs.find((t) => t.id === tab)?.label}</h2>
      </header>
      <div class="content">
        {#if tab === 'dashboard'}
          <Dashboard />
        {:else if tab === 'products'}
          <Products />
        {:else if tab === 'categories'}
          <Categories />
        {:else if tab === 'map'}
          <MapView />
        {:else if tab === 'excel'}
          <ExcelData />
        {/if}
      </div>
    </main>
  </div>
{/if}

<style>
  .splash {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    color: var(--text-muted);
    font-size: 0.9rem;
  }

  .layout {
    display: flex;
    min-height: 100vh;
  }

  .sidebar {
    width: 240px;
    background: var(--surface);
    border-right: 1px solid var(--border);
    display: flex;
    flex-direction: column;
    padding: 1.5rem 1rem;
    position: fixed;
    top: 0;
    left: 0;
    bottom: 0;
  }

  .brand {
    display: flex;
    align-items: center;
    gap: 0.75rem;
    padding: 0 0.5rem 1.5rem;
    border-bottom: 1px solid var(--border);
    margin-bottom: 1rem;
  }

  .icon {
    font-size: 1.75rem;
  }

  h1 {
    font-size: 1.1rem;
    font-weight: 700;
  }

  .brand p {
    font-size: 0.75rem;
    color: var(--text-muted);
    word-break: break-all;
  }

  nav {
    display: flex;
    flex-direction: column;
    gap: 0.25rem;
    flex: 1;
  }

  .nav-item {
    background: transparent;
    color: var(--text-muted);
    text-align: left;
    padding: 0.65rem 0.75rem;
    border-radius: var(--radius);
    font-weight: 500;
  }

  .nav-item:hover {
    background: var(--surface-hover);
    color: var(--text);
  }

  .nav-item.active {
    background: rgba(99, 102, 241, 0.15);
    color: var(--accent-hover);
  }

  footer {
    display: flex;
    flex-direction: column;
    gap: 0.5rem;
    padding: 0.5rem;
    font-size: 0.75rem;
    color: var(--text-muted);
  }

  .logout {
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
    padding: 0.5rem 0.75rem;
    text-align: left;
    font-size: 0.8rem;
  }

  main {
    flex: 1;
    margin-left: 240px;
    padding: 2rem;
  }

  header {
    margin-bottom: 1.5rem;
  }

  h2 {
    font-size: 1.5rem;
    font-weight: 700;
  }

  @media (max-width: 768px) {
    .sidebar {
      width: 100%;
      position: relative;
      height: auto;
    }

    main {
      margin-left: 0;
      padding: 1rem;
    }

    .layout {
      flex-direction: column;
    }
  }
</style>
