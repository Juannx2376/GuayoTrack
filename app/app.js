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
