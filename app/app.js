const btnConectar = document.getElementById("btnConectar");
const btnResumen = document.getElementById("btnResumen");
const btnDescargar = document.getElementById("btnDescargar");
const log = document.getElementById("log");

function escribir(texto){
    log.textContent += texto + "\n";
}

function conectar(){ 
    escribir("Conectando...");
}

function resumen(){ 
    escribir("Pidiendo resumen (R)...");
}

function descargar(){ 
    escribir("Descargando datos (D)...");
}

btnConectar.addEventListener("click", conectar);

btnResumen.addEventListener("click", resumen);

btnDescargar.addEventListener("click", descargar);