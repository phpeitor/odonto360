{{--
    Login en dos pasos (mismo patrón que Ubuntux): 01 Verificar → 02 Ingresar.
    El paso 1 («Mantén presionado para cepillar») es una pausa de interfaz, no una barrera de seguridad:
    la protección real es la autenticación de Filament. El paso activo lo marca la clase `o360-paso-2`
    en <html> (fuera del componente), así sobrevive a los re-render de Livewire.
    Lógica: resources/js/login-verify.js · Estilos: resources/css/filament/admin/login.css
--}}
@php
    $toothPath = 'M16,1h-.93a2.993,2.993,0,0,0-2.5,1.336,1.009,1.009,0,0,0-.116.238.483.483,0,0,1-.916,0,1.009,1.009,0,0,0-.116-.238A2.993,2.993,0,0,0,8.93,1H8A5.006,5.006,0,0,0,3,6V8.409c0,2.417.122,4.862.362,7.263L3.825,20.3A2.99,2.99,0,0,0,6.81,23h.12a2.993,2.993,0,0,0,2.5-1.336L12,17.8l2.574,3.861A2.993,2.993,0,0,0,17.07,23h.12a2.99,2.99,0,0,0,2.985-2.7l.463-4.627c.24-2.4.362-4.846.362-7.263V6A5.006,5.006,0,0,0,16,1Zm3,7.409c0,2.352-.119,4.728-.353,7.064L18.185,20.1a1,1,0,0,1-.995.9h-.12a1,1,0,0,1-.832-.445l-3.406-5.11a1,1,0,0,0-1.664,0l-3.406,5.11A1,1,0,0,1,6.93,21H6.81a1,1,0,0,1-.995-.9l-.462-4.627C5.119,13.137,5,10.761,5,8.409V6A3,3,0,0,1,8,3h.93a1,1,0,0,1,.775.368,2.483,2.483,0,0,0,4.59,0A1,1,0,0,1,15.07,3H16a3,3,0,0,1,3,3ZM15.8,6.493a1,1,0,0,1-.2,1.4A5.919,5.919,0,0,1,12,9,5.5,5.5,0,0,1,8.368,7.774,1,1,0,1,1,9.632,6.226,3.5,3.5,0,0,0,12,7a3.911,3.911,0,0,0,2.4-.7A1,1,0,0,1,15.8,6.493Z';
@endphp

<div class="fi-simple-page o360-login" data-login-pasos>
    <div class="o360-marco">
        {{-- ---------- columna del formulario ---------- --}}
        <section class="o360-col">
            <header class="o360-cabecera" wire:ignore>
                <span class="o360-logo">
                    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" role="img" aria-label="Odonto360"><path d="{{ $toothPath }}"/></svg>
                    <span>Odonto360</span>
                </span>
                <div class="o360-der">
                    <ol class="o360-pasos" aria-label="Pasos para ingresar">
                        <li data-paso="1" class="on" aria-current="step">Verificar</li>
                        <li data-paso="2">Ingresar</li>
                    </ol>
                    <button type="button" class="o360-tema" data-login-tema aria-label="Cambiar tema claro u oscuro" title="Cambiar tema">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="9"/><path d="M12 3a9 9 0 0 0 0 18z" fill="currentColor"/></svg>
                    </button>
                </div>
            </header>

            <div class="o360-cuerpo">
                <p class="o360-miga" wire:ignore><b data-login-num>01</b> / <span data-login-etapa>Verificación</span></p>

                {{-- Paso 1: «Mantén presionado para cepillar» --}}
                <div class="o360-paso1 o360-entra" data-login-paso1 wire:ignore>
                    <div class="o360-vb-cab">
                        <span class="o360-candado" aria-hidden="true">
                            <svg class="cerrado" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 8 0v4"/></svg>
                            <svg class="abierto" viewBox="0 0 24 24"><rect x="4" y="11" width="16" height="10" rx="2"/><path d="M8 11V7a4 4 0 0 1 7.9-.9"/></svg>
                        </span>
                        <div>
                            <h2>Verifica que eres tú</h2>
                            <p data-login-sub>Cepilla el diente para continuar.</p>
                        </div>
                    </div>

                    <svg class="o360-escena" data-login-escena viewBox="0 0 340 186" aria-hidden="true"></svg>

                    <ol class="o360-etapas" aria-label="Etapas del cepillado">
                        <li><i></i>Pasta</li>
                        <li><i></i>Cepillado</li>
                        <li><i></i>Brillo</li>
                    </ol>

                    <button type="button" class="o360-hold" data-login-hold aria-describedby="o360-ayuda">
                        <span class="o360-relleno" aria-hidden="true"></span>
                        <span class="o360-txt">
                            <svg viewBox="0 0 24 24" aria-hidden="true"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8z"/></svg>
                            <span data-login-lbl>Mantén presionado para cepillar</span>
                        </span>
                        {{-- copia del texto en color claro, recortada al ancho del relleno: siempre legible --}}
                        <span class="o360-txt o360-txt-claro" aria-hidden="true">
                            <svg viewBox="0 0 24 24"><path d="M12 3l1.9 4.6L18.5 9.5l-4.6 1.9L12 16l-1.9-4.6L5.5 9.5l4.6-1.9z"/><path d="M19 15l.8 1.9 1.9.8-1.9.8L19 20.4l-.8-1.9-1.9-.8 1.9-.8z"/></svg>
                            <span data-login-lbl>Mantén presionado para cepillar</span>
                        </span>
                    </button>
                    <p class="o360-ayuda" id="o360-ayuda">Con el mouse, el dedo o la barra espaciadora</p>
                    <p class="sr-only" data-login-vivo aria-live="polite"></p>
                </div>

                {{-- Paso 2: correo y contraseña (formulario de Filament) --}}
                <div class="o360-paso2 o360-entra" data-login-paso2>
                    <h1 class="o360-titulo">{{ $this->getHeading() }}</h1>
                    <p class="o360-sub">{{ $this->getSubheading() }}</p>

                    {{ $this->content }}

                    <p class="o360-mayus" data-login-mayus wire:ignore hidden>Bloq Mayús está activado</p>
                    <p class="o360-nota">
                        <svg viewBox="0 0 24 24" aria-hidden="true"><circle cx="12" cy="12" r="10"/><path d="M12 16v-4M12 8h.01"/></svg>
                        ¿Olvidaste tu contraseña? Pide al administrador que la reinicie.
                    </p>
                </div>
            </div>
        </section>

        {{-- ---------- panel de la mascota (Rive) ---------- --}}
        <aside class="o360-panel" wire:ignore>
            @include('filament.auth.tooth-mascot')
            <ul class="o360-chips" aria-label="Qué hay en Odonto360">
                <li>Pacientes</li><li>Odontograma</li><li>Tratamientos</li><li>Historial</li>
            </ul>
            <footer class="o360-firma">
                <span class="o360-firma-logo" aria-hidden="true">
                    <svg viewBox="0 0 24 24" width="20" height="20" fill="currentColor"><path d="{{ $toothPath }}"/></svg>
                </span>
                <span><b>Odonto360</b><small>Gestión odontológica</small></span>
            </footer>
        </aside>
    </div>

    <x-filament-actions::modals />

    <div wire:ignore>
        <link rel="preconnect" href="https://fonts.bunny.net">
        <link rel="stylesheet" href="https://fonts.bunny.net/css?family=figtree:400,500,600,700&display=swap">
        @vite(['resources/js/login-rive.js', 'resources/js/login-form.js', 'resources/js/login-verify.js'])
        {{-- Red de seguridad: si login-verify.js no cargó, el formulario se muestra igual (sin el paso de verificación). --}}
        <script>
            setTimeout(function () {
                if (! window.loginOdonto) {
                    document.documentElement.classList.add('o360-paso-2');
                }
            }, 2500);
        </script>
    </div>
</div>
