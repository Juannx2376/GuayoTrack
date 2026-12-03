//Variables
let rx;
let tx;
let datos = "";

//Botones
const btnConectar = document.getElementById("btnConectar");
const btnResumen = document.getElementById("btnResumen");
const btnDescargar = document.getElementById("btnDescargar");
const log = document.getElementById("log");

//Bluetooth
const UART_SERVICIO = "6e400001-b5a3-f393-e0a9-e50e24dcca9e";
const UART_RX       = "6e400002-b5a3-f393-e0a9-e50e24dcca9e";
const UART_TX       = "6e400003-b5a3-f393-e0a9-e50e24dcca9e";

//Panel e Inicio
const inicio = document.getElementById("inicio");
const panel = document.getElementById("panel");

function mostrarCarta(stats) {
    document.getElementById("rating").textContent = stats.rating;
    document.getElementById("posicion").textContent = stats.posicion;
    document.getElementById("nombre").textContent = stats.nombre;
    document.getElementById("vel").textContent = stats.vel;
    document.getElementById("toq").textContent = stats.toq;
    document.getElementById("pot").textContent = stats.pot;
    document.getElementById("reg").textContent = stats.reg;
    document.getElementById("pie").textContent = stats.pie;
    document.getElementById("res").textContent = stats.res;

    const tarjeta = document.getElementById("tarjeta");

    tarjeta.classList.remove("bronce", "plata", "oro");

    if (stats.rating >= 75) {
        tarjeta.classList.add("oro");
    } else if (stats.rating >= 65) {
        tarjeta.classList.add("plata");
    } else {
        tarjeta.classList.add("bronce");
    }
}

function leerCSV(texto) {
    const lineas = texto.split("\n")
    let muestras = [];
    for (let i = 1; i < lineas.length; i++) {
        const partes = lineas[i].split(",");
        if (partes.length != 7) {
            continue;    
        }
        
        const m = {
            t: Number(partes[0]),
            ax: Number(partes[1]) / 2048,
            ay: Number(partes[2]) / 2048,
            az: Number(partes[3]) / 2048,
            gx: Number(partes[4]) / 16.4,
            gy: Number(partes[5]) / 16.4,
            gz: Number(partes[6]) / 16.4
        };
        
        muestras.push(m);
    };
    return muestras;
}

function calcularStats(muestras) {
    let toques = 0;
    let ultimoToque = -1000;
    let maxA = 0;
    let maxG = 0;
    let activas = 0;

    for (let i = 0; i < muestras.length; i++) {
        const m = muestras[i];
        const a_total = Math.sqrt(m.ax * m.ax + m.ay * m.ay + m.az * m.az);
        if (Math.abs(a_total - 1) > 0.5) {
            activas += 1;
        }
        const g_total = Math.sqrt(m.gx * m.gx + m.gy * m.gy + m.gz * m.gz);
        if (g_total > maxG) {
            maxG = g_total;
        }
        if (a_total > 4 && g_total > 300 && (m.t - ultimoToque) > 150) {
            toques += 1;
            ultimoToque = m.t;
            if (a_total > maxA) {
                maxA = a_total;
            }
        }
    }
    return { toques: toques, maxA: maxA, maxG: maxG, activo: activas / muestras.length };
}

function aCarta(r) {
    const toq = Math.min(99, r.toques);
    const pot = Math.round(r.maxA / 16 * 99);
    const vel = Math.round(r.maxG / 2000 * 99);
    const res = Math.round(r.activo * 99);
    const rating = Math.round((toq + pot + vel + res) / 4);

    return {
        rating: rating,
        posicion: "DEL",
        nombre: "JUAN",
        toq: toq,
        pot: pot,
        vel: vel,
        res: res,
        reg: "?",
        pie: "?"
    };
}

function escribir(texto){
    log.textContent += texto + "\n";
}

function guardarCSV() {
    const archivo = new Blob([datos.replace("#FIN", "")], { type: "text/csv"});
    const link = document.createElement("a");
    link.href = URL.createObjectURL(archivo);
    link.download = "guayotrack.csv";
    link.click();
}

function recibir(evento){
    const texto = new TextDecoder().decode(evento.target.value);
    log.textContent += texto;
    datos += texto;
    if (datos.includes("#FIN")){
        escribir("Descarga completa");
        guardarCSV();
        mostrarCarta(aCarta(calcularStats(leerCSV(datos))));
        datos = "";
    }
}

async function conectar(){ 
    escribir("Conectando...");
    const dispositivo = await navigator.bluetooth.requestDevice({ filters: [{ name: "GuayoTrack" }], optionalServices: [UART_SERVICIO] });
    const servidor = await dispositivo.gatt.connect();
    const servicio = await servidor.getPrimaryService(UART_SERVICIO);
    rx = await servicio.getCharacteristic(UART_RX);
    tx = await servicio.getCharacteristic(UART_TX);
    await tx.startNotifications();
    tx.addEventListener("characteristicvaluechanged", recibir);
    escribir("Conectado a GuayoTrack");
    inicio.classList.add("oculto");
    panel.classList.remove("oculto");
}

async function resumen(){ 
    if (!rx){
        escribir("Primero conectate");
        return;
    }
    escribir("Pidiendo resumen (R)...");
    await rx.writeValue(new TextEncoder().encode("R"));
}

async function descargar(){ 
    if (!rx){
        escribir("Primero conectate");
        return;
    }
    escribir("Descargando datos (D)...");
    datos = "";
    await rx.writeValue(new TextEncoder().encode("D"));
}

btnConectar.addEventListener("click", conectar);
btnResumen.addEventListener("click", resumen);
btnDescargar.addEventListener("click", descargar);

const prueba = {
    rating: 87, posicion: "DEL", nombre: "JUAN",
    vel: 99, toq: 67, reg: 67, pot: 1, pie: 1, res: 99
};

const csvPrueba = "t,ax,ay,az,gx,gy,gz\n1000,2048,0,0,0,0,0\n1002,8192,4096,0,6560,0,0\n";

mostrarCarta(aCarta(calcularStats(leerCSV(csvPrueba))));