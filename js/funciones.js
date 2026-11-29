"use strict";

const NUMERO_WHATSAPP = "5493704289221";
const SUPABASE_URL = "https://tisqwsenurwvwwsnccjn.supabase.co";
const SUPABASE_CLAVE_PUBLICA = "sb_publishable_NF5pSGk1tB6TbS2wE5gNKA_f96BdUv4";
const SUPABASE_TABLA_DESEOS = "Buenos Deseos";
// La música local está en sonido/; el navegador puede requerir una interacción.
const RUTA_MUSICA = "sonido/Abejita-Chiquitita.mp3";
const formularioAsistencia = document.getElementById("formAsistencia");
const formularioDeseo = document.getElementById("formDeseo");
const listaDeseos = document.getElementById("listaDeseos");
const galeriaMeses = document.getElementById("galeriaMeses");
const botonMusica = document.getElementById("botonMusica");
const musicaFondo = document.getElementById("musicaFondo");
const estadoMusica = document.getElementById("estadoMusica");
const videosReproduciendo = new Set();
const CLAVE_HISTORIAL_GALERIA = "sofiaGaleriaAmpliada";
let musicaSolicitada = false;
let reanudandoMusica = false;
let activarMusicaAlPrimerToque = true;
let marcoMovilAmpliado = null;
let marcadorMarcoMovil = null;
let historialMovilAgregado = false;
musicaFondo.volume = 0.45;

function actualizarControlMusica(activada) {
    const etiqueta = activada ? "Pausar música de fondo" : "Activar música de fondo";
    botonMusica.setAttribute("aria-pressed", String(activada));
    botonMusica.setAttribute("aria-label", etiqueta);
    botonMusica.title = etiqueta;
}

async function reproducirMusica() {
    if (videosReproduciendo.size > 0) {
        return;
    }

    if (!musicaFondo.src) {
        musicaFondo.src = codificarRuta(RUTA_MUSICA);
    }

    musicaSolicitada = true;
    try {
        await musicaFondo.play();
        if (videosReproduciendo.size > 0) {
            musicaFondo.pause();
            actualizarControlMusica(false);
            return;
        }
        activarMusicaAlPrimerToque = false;
        actualizarControlMusica(true);
        estadoMusica.textContent = "";
    } catch (error) {
        actualizarControlMusica(false);
        if (error.name === "NotAllowedError") {
            if (videosReproduciendo.size > 0) {
                return;
            }
            estadoMusica.textContent = "El navegador bloqueó el inicio automático. Tocá el botón ♫ para escuchar.";
            return;
        }

        if (error.name === "AbortError" && videosReproduciendo.size > 0) {
            return;
        }

        if (musicaFondo.error && musicaFondo.error.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED) {
            estadoMusica.textContent = "El navegador no pudo decodificar el MP3. Probá abrir la invitación con un servidor local o revisar el formato del archivo.";
            return;
        }

        if (!musicaFondo.error) {
            console.error("No se pudo iniciar la música de fondo.", error);
        }
        estadoMusica.textContent = "No se pudo reproducir el audio. Revisá que el MP3 esté en sonido/ y que el navegador lo admita.";
    }
}

async function reanudarMusicaSiCorresponde() {
    if (videosReproduciendo.size > 0 || !musicaSolicitada || reanudandoMusica) {
        return;
    }

    reanudandoMusica = true;
    try {
        await reproducirMusica();
    } finally {
        reanudandoMusica = false;
    }
}

function codificarRuta(ruta) {
    return ruta.split("/").map((segmento) => encodeURIComponent(segmento)).join("/");
}

function esDispositivoMovil() {
    return window.matchMedia("(max-width: 760px), (pointer: coarse)").matches;
}

function ampliarEnMovil(elemento) {
    history.pushState(
        Object.assign({}, history.state, { [CLAVE_HISTORIAL_GALERIA]: true }),
        ""
    );
    historialMovilAgregado = true;

    const marcador = document.createComment("galeria");
    elemento.parentNode.insertBefore(marcador, elemento);
    document.body.append(elemento);
    elemento.classList.add("ampliado");
    document.body.classList.add("media-ampliado");
    marcoMovilAmpliado = elemento;
    marcadorMarcoMovil = marcador;
}

function minimizarEnMovil(restaurarHistorial) {
    if (!marcoMovilAmpliado) {
        return;
    }

    marcoMovilAmpliado.classList.remove("ampliado");
    if (marcadorMarcoMovil && marcadorMarcoMovil.parentNode) {
        marcadorMarcoMovil.parentNode.replaceChild(marcoMovilAmpliado, marcadorMarcoMovil);
    }
    document.body.classList.remove("media-ampliado");
    marcoMovilAmpliado = null;
    marcadorMarcoMovil = null;

    const debeRetroceder = restaurarHistorial &&
        historialMovilAgregado &&
        history.state &&
        history.state[CLAVE_HISTORIAL_GALERIA] === true;
    historialMovilAgregado = false;
    if (debeRetroceder) {
        history.back();
    }
}

async function alternarPantallaCompleta(elemento) {
    if (marcoMovilAmpliado === elemento) {
        minimizarEnMovil(true);
        return;
    }

    if (esDispositivoMovil()) {
        ampliarEnMovil(elemento);
        return;
    }

    if (document.fullscreenElement === elemento) {
        await document.exitFullscreen();
        return;
    }

    if (elemento.classList.contains("ampliado")) {
        elemento.classList.remove("ampliado");
        return;
    }

    try {
        if (!elemento.requestFullscreen) {
            throw new Error("La pantalla completa no está disponible.");
        }
        await elemento.requestFullscreen();
    } catch (error) {
        elemento.classList.add("ampliado");
    }
}

window.addEventListener("popstate", () => {
    minimizarEnMovil(false);
});

window.addEventListener("keydown", (evento) => {
    if (evento.key !== "Escape") {
        return;
    }

    if (marcoMovilAmpliado) {
        minimizarEnMovil(true);
        return;
    }

    if (document.fullscreenElement) {
        document.exitFullscreen();
    }
    document.querySelectorAll(".marco-media.ampliado").forEach((elemento) => {
        elemento.classList.remove("ampliado");
    });
});

// Los medios de los primeros meses están en img/Foto Sofía/.
const recuerdos = [
    { mes: "01", descripcion: "La primera sonrisa", flor: "🌷", tipo: "foto", archivo: "img/Foto Sofía/01.jpg" },
    { mes: "02", descripcion: "Nuevas miradas curiosas", flor: "🦋", tipo: "foto", archivo: "img/Foto Sofía/02.jpg" },
    { mes: "03", descripcion: "Todo es asombroso", flor: "🌸", tipo: "video", archivo: "img/Foto Sofía/03.mp4" },
    { mes: "04", descripcion: "Pequeñas carcajadas", flor: "🌼", tipo: "foto", archivo: "img/Foto Sofía/04.jpg" },
    { mes: "05", descripcion: "Días llenos de juegos", flor: "🌺", tipo: "foto", archivo: "img/Foto Sofía/05.jpg" },
    { mes: "06", descripcion: "¡Medio añito de amor!", flor: "🌈", tipo: "foto", archivo: "" },
    { mes: "07", descripcion: "Una nueva exploradora", flor: "🌻", tipo: "foto", archivo: "" },
    { mes: "08", descripcion: "Travesuras inolvidables", flor: "🌷", tipo: "foto", archivo: "" },
    { mes: "09", descripcion: "Cada día, una aventura", flor: "🪻", tipo: "foto", archivo: "" },
    { mes: "10", descripcion: "Pasitos y descubrimientos", flor: "🍯", tipo: "foto", archivo: "" },
    { mes: "11", descripcion: "Casi un añito de magia", flor: "🌸", tipo: "foto", archivo: "" },
    { mes: "12", descripcion: "¡Llegó el primer añito!", flor: "🎂", tipo: "foto", archivo: "" }
];

function crearTarjetaRecuerdo(recuerdo) {
    const tarjeta = document.createElement("article");
    tarjeta.className = "recuerdo";

    const marco = document.createElement("div");
    marco.className = "marco-media";

    const estado = document.createElement("p");
    estado.className = "estado-media";
    estado.setAttribute("aria-live", "polite");
    estado.textContent = recuerdo.descripcion;

    const espacioVacio = document.createElement("div");
    espacioVacio.className = "sin-media";
    espacioVacio.setAttribute("aria-hidden", "true");

    const flor = document.createElement("span");
    flor.textContent = recuerdo.flor;

    const mensajeVacio = document.createElement("strong");
    mensajeVacio.textContent = "Un recuerdo para siempre";
    espacioVacio.append(flor, mensajeVacio);
    marco.append(espacioVacio);

    if (recuerdo.archivo) {
        if (recuerdo.tipo === "foto") {
            const imagen = document.createElement("img");
            imagen.className = "vista-imagen";
            imagen.alt = `${recuerdo.descripcion} — mes ${Number(recuerdo.mes)}`;
            imagen.tabIndex = 0;
            imagen.setAttribute("aria-label", `Ampliar foto del mes ${Number(recuerdo.mes)}`);
            imagen.loading = "lazy";
            imagen.decoding = "async";
            imagen.addEventListener("load", () => {
                espacioVacio.hidden = true;
            });
            imagen.addEventListener("error", () => {
                espacioVacio.hidden = false;
                estado.textContent = `No se encontró la foto: ${recuerdo.archivo}`;
            });
            imagen.src = codificarRuta(recuerdo.archivo);
            imagen.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter" || evento.key === " ") {
                    evento.preventDefault();
                    alternarPantallaCompleta(marco);
                }
            });
            marco.addEventListener("click", () => alternarPantallaCompleta(marco));
            marco.append(imagen);
        } else if (recuerdo.tipo === "video") {
            const video = document.createElement("video");
            video.className = "vista-video";
            video.controls = true;
            video.playsInline = true;
            video.preload = "metadata";
            video.muted = false;
            video.volume = 1;
            video.setAttribute("aria-label", `Video del mes ${Number(recuerdo.mes)}`);
            video.tabIndex = 0;
            video.addEventListener("loadeddata", () => {
                espacioVacio.hidden = true;
            });
            video.addEventListener("error", () => {
                espacioVacio.hidden = false;
                estado.textContent = video.error && video.error.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED
                    ? `El navegador no admite este formato de video. Probá MP4 con códec H.264: ${recuerdo.archivo}`
                    : `No se pudo cargar el video: ${recuerdo.archivo}`;
            });
            video.addEventListener("play", () => {
                videosReproduciendo.add(video);
                musicaFondo.pause();
                actualizarControlMusica(false);
                estadoMusica.textContent = "La música se pausó mientras se reproduce el video.";
            });
            const finalizarVideo = () => {
                videosReproduciendo.delete(video);
                if (videosReproduciendo.size === 0) {
                    reanudarMusicaSiCorresponde();
                    if (!musicaSolicitada) {
                        estadoMusica.textContent = "";
                    }
                }
            };
            video.addEventListener("pause", finalizarVideo);
            video.addEventListener("ended", finalizarVideo);
            video.addEventListener("keydown", (evento) => {
                if (evento.key === "Enter" && evento.target === video) {
                    alternarPantallaCompleta(marco);
                }
            });
            marco.addEventListener("click", () => alternarPantallaCompleta(marco));

            const fuente = document.createElement("source");
            fuente.src = codificarRuta(recuerdo.archivo);
            fuente.type = recuerdo.archivo.toLowerCase().endsWith(".webm") ? "video/webm" : "video/mp4";
            video.append(fuente);
            marco.append(video);
        } else {
            estado.textContent = "Revisá el tipo de archivo en la configuración de recuerdos.";
        }
    }

    const abeja = document.createElement("img");
    abeja.className = "abeja-marco";
    abeja.setAttribute("aria-hidden", "true");
    abeja.src = "img/abejita-avatar.png";
    abeja.alt = "";

    const titulo = document.createElement("h3");
    titulo.textContent = `Mes ${recuerdo.mes}`;

    const filaTitulo = document.createElement("div");
    filaTitulo.className = "recuerdo-titulo";
    filaTitulo.append(titulo, abeja);

    tarjeta.append(marco, filaTitulo, estado);
    return tarjeta;
}

recuerdos.forEach((recuerdo) => galeriaMeses.append(crearTarjetaRecuerdo(recuerdo)));

async function cargarDeseos() {
    const endpoint = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(SUPABASE_TABLA_DESEOS)}?select=nombre,dese%C3%B3`;
    const respuesta = await fetch(endpoint, {
        headers: {
            apikey: SUPABASE_CLAVE_PUBLICA,
            Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}`
        }
    });

    if (!respuesta.ok) {
        throw new Error(`Supabase respondió con estado ${respuesta.status}.`);
    }

    const deseos = await respuesta.json();
    if (!Array.isArray(deseos)) {
        throw new Error("Supabase no devolvió una lista de deseos.");
    }

    return deseos
        .filter((deseo) =>
            deseo &&
            typeof deseo.nombre === "string" &&
            typeof deseo.deseó === "string"
        )
        .map((deseo) => ({ nombre: deseo.nombre, mensaje: deseo.deseó }));
}

async function mostrarDeseos() {
    const estado = document.getElementById("estadoDeseo");
    listaDeseos.replaceChildren();

    try {
        const deseos = await cargarDeseos();
        deseos.forEach((deseo) => {
            const tarjeta = document.createElement("article");
            tarjeta.className = "deseo-card";

            const titulo = document.createElement("h3");
            titulo.textContent = `♡ ${deseo.nombre}`;

            const mensaje = document.createElement("p");
            mensaje.textContent = deseo.mensaje;

            tarjeta.append(titulo, mensaje);
            listaDeseos.append(tarjeta);
        });

        if (estado) {
            estado.textContent = deseos.length === 0
                ? "Todavía no hay deseos publicados."
                : "";
        }
    } catch (error) {
        console.error("No se pudieron cargar los deseos compartidos.", error);
        if (estado) {
            estado.textContent = "No se pudieron cargar los deseos publicados.";
        }
    }
}

formularioAsistencia.addEventListener("submit", (evento) => {
    evento.preventDefault();

    const boton = evento.submitter;
    const nombre = document.getElementById("nombreInvitado").value.trim();
    const respuesta = document.getElementById("respuesta");

    if (!nombre || !boton) {
        respuesta.textContent = "Escribí tu nombre para confirmar.";
        return;
    }

    const mensaje = `Hola, soy ${nombre}. ${boton.dataset.respuesta} a la invitación al primer añito.`;
    const enlace = document.createElement("a");
    enlace.className = "enlace-whatsapp";
    enlace.href = `https://wa.me/${NUMERO_WHATSAPP}?text=${encodeURIComponent(mensaje)}`;
    enlace.target = "_blank";
    enlace.rel = "noopener noreferrer";
    enlace.textContent = "Abrir WhatsApp y enviar";

    respuesta.replaceChildren(
        document.createTextNode(`${nombre}, tu respuesta está lista. `),
        enlace
    );
});

formularioDeseo.addEventListener("submit", async (evento) => {
    evento.preventDefault();

    const nombre = document.getElementById("nombreDeseo").value.trim();
    const mensaje = document.getElementById("mensajeDeseo").value.trim();
    const estado = document.getElementById("estadoDeseo");

    if (!nombre || !mensaje) {
        estado.textContent = "Completá tu nombre y tu mensajito.";
        return;
    }

    const endpoint = `${SUPABASE_URL}/rest/v1/${encodeURIComponent(SUPABASE_TABLA_DESEOS)}`;
    try {
        const respuesta = await fetch(endpoint, {
            method: "POST",
            headers: {
                apikey: SUPABASE_CLAVE_PUBLICA,
                Authorization: `Bearer ${SUPABASE_CLAVE_PUBLICA}`,
                "Content-Type": "application/json",
                Prefer: "return=minimal"
            },
            body: JSON.stringify({ nombre, "deseó": mensaje })
        });

        if (!respuesta.ok) {
            const detalle = await respuesta.text();
            throw new Error(`Supabase respondió con estado ${respuesta.status}: ${detalle}`);
        }
    } catch (error) {
        console.error("No se pudo publicar el deseo compartido.", error);
        estado.textContent = "No se pudo publicar. Revisá la configuración de Supabase.";
        return;
    }

    formularioDeseo.reset();
    estado.textContent = "¡Tu deseo quedó publicado para todos!";
    await mostrarDeseos();
});

botonMusica.addEventListener("click", () => {
    if (musicaFondo.paused) {
        musicaSolicitada = true;
        activarMusicaAlPrimerToque = false;
        reproducirMusica();
        return;
    }

    musicaSolicitada = false;
    activarMusicaAlPrimerToque = false;
    musicaFondo.pause();
    actualizarControlMusica(false);
    estadoMusica.textContent = "";
});

musicaFondo.addEventListener("error", () => {
    console.error("No se pudo cargar el archivo de música de fondo.");
    actualizarControlMusica(false);
    estadoMusica.textContent = musicaFondo.error && musicaFondo.error.code === MediaError.MEDIA_ERR_SRC_NOT_SUPPORTED
        ? "El navegador no admite el formato de la música. Revisá que el archivo sea un MP3 reproducible."
        : "No se pudo cargar el audio. Revisá la ruta, el archivo y su formato.";
});

document.addEventListener("pointerdown", (evento) => {
    if (!activarMusicaAlPrimerToque) {
        return;
    }

    const objetivo = evento.target;
    if (objetivo instanceof Element && objetivo.closest("#botonMusica, .vista-video")) {
        return;
    }

    activarMusicaAlPrimerToque = false;
    reproducirMusica();
}, true);

mostrarDeseos();
reproducirMusica();
