<script>
  import { onMount } from 'svelte';
  import L from 'leaflet';
  import 'leaflet/dist/leaflet.css';
  import iconUrl from 'leaflet/dist/images/marker-icon.png';
  import iconRetinaUrl from 'leaflet/dist/images/marker-icon-2x.png';
  import shadowUrl from 'leaflet/dist/images/marker-shadow.png';

  let mapEl = $state(null);
  let map = null;
  let userMarker = null;
  let accuracyCircle = null;
  let watchId = null;

  let status = $state('idle');
  let errorMsg = $state('');
  let coords = $state(null);

  const DEFAULT = { lat: 19.4326, lng: -99.1332, zoom: 5 };

  L.Icon.Default.mergeOptions({ iconRetinaUrl, iconUrl, shadowUrl });

  function clearUserLayers() {
    if (userMarker) {
      map.removeLayer(userMarker);
      userMarker = null;
    }
    if (accuracyCircle) {
      map.removeLayer(accuracyCircle);
      accuracyCircle = null;
    }
  }

  function stopWatching() {
    if (watchId != null) {
      navigator.geolocation.clearWatch(watchId);
      watchId = null;
    }
  }

  function updateUserLocation(lat, lng, accuracy) {
    if (!userMarker) {
      userMarker = L.marker([lat, lng]).addTo(map).bindPopup('Tu ubicación actual');
      if (accuracy) {
        accuracyCircle = L.circle([lat, lng], {
          radius: accuracy,
          color: '#6366f1',
          fillColor: '#6366f1',
          fillOpacity: 0.12,
          weight: 1,
        }).addTo(map);
      }
      userMarker.openPopup();
      map.setView([lat, lng], 16);
    } else {
      userMarker.setLatLng([lat, lng]);
      if (accuracyCircle && accuracy) {
        accuracyCircle.setLatLng([lat, lng]).setRadius(accuracy);
      }
    }

    coords = { lat, lng, accuracy };
    status = 'active';
  }

  function startWatching() {
    stopWatching();
    watchId = navigator.geolocation.watchPosition(
      (pos) => updateUserLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy),
      () => {},
      { enableHighAccuracy: true, maximumAge: 5000 }
    );
  }

  function locate() {
    if (!navigator.geolocation) {
      status = 'error';
      errorMsg = 'Tu navegador no soporta geolocalización';
      return;
    }

    status = 'loading';
    errorMsg = '';

    navigator.geolocation.getCurrentPosition(
      (pos) => {
        updateUserLocation(pos.coords.latitude, pos.coords.longitude, pos.coords.accuracy);
        startWatching();
      },
      (err) => {
        coords = null;
        stopWatching();
        if (err.code === err.PERMISSION_DENIED) {
          status = 'denied';
          errorMsg = 'Permiso de ubicación denegado. Habilítalo en la configuración del navegador.';
        } else if (err.code === err.POSITION_UNAVAILABLE) {
          status = 'error';
          errorMsg = 'No se pudo obtener tu ubicación. Intenta de nuevo.';
        } else {
          status = 'error';
          errorMsg = 'Tiempo de espera agotado al obtener la ubicación.';
        }
      },
      { enableHighAccuracy: true, timeout: 15000, maximumAge: 0 }
    );
  }

  onMount(() => {
    map = L.map(mapEl, { zoomControl: true }).setView([DEFAULT.lat, DEFAULT.lng], DEFAULT.zoom);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
      maxZoom: 19,
    }).addTo(map);

    setTimeout(() => map.invalidateSize(), 100);

    return () => {
      stopWatching();
      clearUserLayers();
      map?.remove();
    };
  });
</script>

<div class="map-page">
  <div class="toolbar">
    <button class="btn primary" onclick={locate} disabled={status === 'loading'}>
      {status === 'loading' ? 'Obteniendo ubicación...' : '📍 Usar mi ubicación'}
    </button>

    {#if coords}
      <div class="coords">
        <span>{coords.lat.toFixed(6)}, {coords.lng.toFixed(6)}</span>
        {#if coords.accuracy}
          <span class="muted">±{Math.round(coords.accuracy)} m</span>
        {/if}
      </div>
    {/if}
  </div>

  {#if errorMsg}
    <div class="alert" class:denied={status === 'denied'}>{errorMsg}</div>
  {/if}

  {#if status === 'idle'}
    <p class="hint">Presiona el botón para permitir el acceso a tu ubicación y verla en el mapa.</p>
  {/if}

  <div class="map-wrap">
    <div class="map" bind:this={mapEl}></div>
  </div>
</div>

<style>
  .map-page {
    display: flex;
    flex-direction: column;
    gap: 1rem;
    height: calc(100vh - 8rem);
    min-height: 400px;
  }

  .toolbar {
    display: flex;
    flex-wrap: wrap;
    align-items: center;
    gap: 1rem;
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

  .btn.primary:hover:not(:disabled) {
    background: var(--accent-hover);
  }

  .coords {
    display: flex;
    gap: 0.75rem;
    font-size: 0.85rem;
    font-family: monospace;
    background: var(--surface);
    border: 1px solid var(--border);
    padding: 0.5rem 0.75rem;
    border-radius: var(--radius);
  }

  .muted {
    color: var(--text-muted);
    font-family: 'DM Sans', sans-serif;
  }

  .hint {
    font-size: 0.85rem;
    color: var(--text-muted);
  }

  .alert {
    padding: 0.75rem 1rem;
    border-radius: var(--radius);
    font-size: 0.875rem;
    background: rgba(239, 68, 68, 0.1);
    color: var(--danger);
    border: 1px solid rgba(239, 68, 68, 0.3);
  }

  .alert.denied {
    background: rgba(245, 158, 11, 0.1);
    color: var(--warning);
    border-color: rgba(245, 158, 11, 0.3);
  }

  .map-wrap {
    flex: 1;
    border: 1px solid var(--border);
    border-radius: var(--radius);
    overflow: hidden;
    background: var(--surface);
  }

  .map {
    width: 100%;
    height: 100%;
    min-height: 360px;
  }

  :global(.leaflet-container) {
    background: #1a1d27;
    font-family: inherit;
  }
</style>
