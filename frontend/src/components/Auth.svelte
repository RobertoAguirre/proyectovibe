<script>
  import { api } from '../lib/api.js';
  import { setSession } from '../lib/auth.js';

  let { onsuccess } = $props();

  let mode = $state('login');
  let email = $state('');
  let password = $state('');
  let error = $state('');
  let loading = $state(false);

  async function submit(e) {
    e.preventDefault();
    loading = true;
    error = '';

    try {
      const data =
        mode === 'login'
          ? await api.login({ email, password })
          : await api.register({ email, password });

      setSession(data.token, data.user);
      onsuccess?.();
    } catch (err) {
      error = err.message;
    } finally {
      loading = false;
    }
  }
</script>

<div class="auth">
  <div class="card">
    <div class="header">
      <span class="icon">📦</span>
      <h1>Inventario</h1>
      <p>{mode === 'login' ? 'Inicia sesión para continuar' : 'Crea tu cuenta'}</p>
    </div>

    <form onsubmit={submit}>
      <label>
        Correo electrónico
        <input type="email" bind:value={email} placeholder="tu@correo.com" required autocomplete="email" />
      </label>

      <label>
        Contraseña
        <input
          type="password"
          bind:value={password}
          placeholder="Mínimo 6 caracteres"
          required
          minlength="6"
          autocomplete={mode === 'login' ? 'current-password' : 'new-password'}
        />
      </label>

      {#if error}
        <div class="alert">{error}</div>
      {/if}

      <button type="submit" class="btn primary" disabled={loading}>
        {loading ? 'Espere...' : mode === 'login' ? 'Entrar' : 'Registrarse'}
      </button>
    </form>

    <p class="switch">
      {#if mode === 'login'}
        ¿No tienes cuenta?
        <button type="button" onclick={() => { mode = 'register'; error = ''; }}>Regístrate</button>
      {:else}
        ¿Ya tienes cuenta?
        <button type="button" onclick={() => { mode = 'login'; error = ''; }}>Inicia sesión</button>
      {/if}
    </p>
  </div>
</div>

<style>
  .auth {
    min-height: 100vh;
    display: flex;
    align-items: center;
    justify-content: center;
    padding: 1.5rem;
  }

  .card {
    width: 100%;
    max-width: 400px;
    background: var(--surface);
    border: 1px solid var(--border);
    border-radius: calc(var(--radius) + 4px);
    padding: 2rem;
  }

  .header {
    text-align: center;
    margin-bottom: 1.75rem;
  }

  .icon {
    font-size: 2.5rem;
    display: block;
    margin-bottom: 0.5rem;
  }

  h1 {
    font-size: 1.5rem;
    font-weight: 700;
    margin-bottom: 0.25rem;
  }

  .header p {
    color: var(--text-muted);
    font-size: 0.875rem;
  }

  form {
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

  .alert {
    padding: 0.65rem 0.75rem;
    background: rgba(239, 68, 68, 0.1);
    border: 1px solid rgba(239, 68, 68, 0.3);
    color: var(--danger);
    border-radius: var(--radius);
    font-size: 0.85rem;
  }

  .btn {
    padding: 0.7rem;
    font-weight: 600;
    margin-top: 0.25rem;
  }

  .btn.primary {
    background: var(--accent);
    color: white;
  }

  .btn.primary:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .switch {
    text-align: center;
    margin-top: 1.25rem;
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .switch button {
    background: none;
    color: var(--accent-hover);
    padding: 0;
    font-weight: 600;
    text-decoration: underline;
  }
</style>
