#include "LSM6DS3.h"
#include "Wire.h"
#include <Adafruit_SPIFlash.h>
#include <bluefruit.h>

LSM6DS3 myIMU(I2C_MODE, 0x6A);
Adafruit_FlashTransport_SPI flashTransport(D7, SPI);
Adafruit_SPIFlash flash(&flashTransport);
BLEUart blueart;

// Constantes
const float A_LIMITE = 4.0;
const float G_LIMITE = 300.0;
const int INT16_MIN_V = -32768;
const int INT16_MAX_V = 32767;
const unsigned long MS_ESPERA = 150;
const uint32_t TAM_PAGINA = 256;
const uint32_t TAM_SECTOR = 4096;

// Variables
int toques = 0;
unsigned long ultimoToque;
char pie = '?'; 

// Fichas
struct Muestra{
    uint32_t t;
    int16_t ax;
    int16_t ay;
    int16_t az;
    int16_t gx;
    int16_t gy;
    int16_t gz;

};

// Bandeja
Muestra bandeja[16];
int nBandeja = 0;
uint32_t direccion = 0;

void setup() {
    // put your setup code here, to run once:
    Serial.begin(115200);
    while (!Serial && millis() < 3000);
    // Acelerometro
    myIMU.settings.accelRange = 16; // 16g
    myIMU.settings.accelSampleRate = 416; // 416 Lecturas por segundo
    // Giroscopio
    myIMU.settings.gyroRange = 2000; // 2000 grados por segundo
    myIMU.settings.gyroSampleRate = 416; // 416 Lecturas por segundo
    // LED
    pinMode(D0, OUTPUT);
    // Call .begin() to configure the IMUs
    if (myIMU.begin() != 0) {
        Serial.println("Device error");
    } else {
        Serial.println("Device OK!");
    }
    if (flash.begin()) {
        Serial.println("Flash OK.");
        uint32_t tam_flash = flash.size();
        Serial.println(tam_flash);
    } else {
        Serial.println("Flash error");
    }
    // Pie
    Serial.print("# pie=");
    Serial.println(pie);
    // CSV
    Serial.println("tiempo_ms,ax,ay,az,gx,gy,gz,toques,a_total,g_total"); // Preparacion para guardar los valores
    // Bluetooth
    Bluefruit.begin();
    Bluefruit.setName("GuayoTrack");
    blueart.begin();
    Bluefruit.Advertising.addFlags(BLE_GAP_ADV_FLAGS_LE_ONLY_GENERAL_DISC_MODE);
    Bluefruit.Advertising.addService(blueart);
    Bluefruit.ScanResponse.addName();
    Bluefruit.Advertising.start(0);
}

void loop() {

    // Definir variables
    float ax = myIMU.readFloatAccelX();
    float ay = myIMU.readFloatAccelY();
    float az = myIMU.readFloatAccelZ();
    float gx = myIMU.readFloatGyroX();
    float gy = myIMU.readFloatGyroY();
    float gz = myIMU.readFloatGyroZ();

    // Variables
    Muestra m;
    m.t = millis();
    m.ax = constrain(ax * 2048, INT16_MIN_V, INT16_MAX_V);
    m.ay = constrain(ay * 2048, INT16_MIN_V, INT16_MAX_V);
    m.az = constrain(az * 2048, INT16_MIN_V, INT16_MAX_V);
    m.gx = constrain(gx * 16.4, INT16_MIN_V, INT16_MAX_V);
    m.gy = constrain(gy * 16.4, INT16_MIN_V, INT16_MAX_V);
    m.gz = constrain(gz * 16.4, INT16_MIN_V, INT16_MAX_V);

    // Bandeja
    bandeja[nBandeja] = m;
    nBandeja += 1;
    if (nBandeja == 16){
        if (direccion < flash.size()){
            if (direccion % TAM_SECTOR == 0){
                uint32_t numSector = direccion / TAM_SECTOR;
                flash.eraseSector(numSector);
            }
            flash.writeBuffer(direccion,(uint8_t*)bandeja,TAM_PAGINA);
            direccion += TAM_PAGINA;
        }
        nBandeja = 0;
    }

    // Fuerza total del golpe
    float a_total = sqrt(ax*ax + ay*ay + az*az);
    float g_total = sqrt(gx*gx + gy*gy + gz*gz);

    // Datos en una sola linea
    Serial.print(millis());     Serial.print(",");
    Serial.print(ax, 4);        Serial.print(",");
    Serial.print(ay, 4);        Serial.print(",");
    Serial.print(az, 4);        Serial.print(",");
    Serial.print(gx, 4);        Serial.print(",");
    Serial.print(gy, 4);        Serial.print(",");
    Serial.print(gz, 4);        Serial.print(",");
    Serial.print(toques);       Serial.print(",");
    Serial.print(a_total, 4);   Serial.print(",");
    Serial.println(g_total, 4); 

    // Detector de toques
    if (a_total > A_LIMITE && g_total > G_LIMITE && millis() - ultimoToque > MS_ESPERA) {
        toques += 1;
        ultimoToque = millis();
        digitalWrite(D0, HIGH);
    } 

    // LED
    if (millis() - ultimoToque > 50) {
        digitalWrite(D0, LOW);
    }

    // Bluetooth
    if (blueart.available() > 0){
        char letra = blueart.read();
        if (letra == 'R'){
            uint32_t cantFichas = direccion / sizeof(Muestra) + nBandeja;
            blueart.print("# pie=");
            blueart.println(pie);
            blueart.print("# toques=");
            blueart.println(toques);
            blueart.print("# muestras=");
            blueart.println(cantFichas);
        }
        if (letra == 'D'){
            Muestra lectura[16];
            blueart.println("t,ax,ay,az,gx,gy,gz");
            for(uint32_t pos = 0; pos < direccion; pos += TAM_PAGINA){
                flash.readBuffer(pos,(uint8_t*)lectura,TAM_PAGINA);
                for(int i = 0; i < 16; i += 1){
                    blueart.print(lectura[i].t);        blueart.print(",");
                    blueart.print(lectura[i].ax);       blueart.print(",");
                    blueart.print(lectura[i].ay);       blueart.print(",");
                    blueart.print(lectura[i].az);       blueart.print(",");
                    blueart.print(lectura[i].gx);       blueart.print(",");
                    blueart.print(lectura[i].gy);       blueart.print(",");
                    blueart.println(lectura[i].gz);           


                }
            }
            for (int i = 0; i < nBandeja; i += 1){
                blueart.print(bandeja[i].t);        blueart.print(",");
                blueart.print(bandeja[i].ax);       blueart.print(",");
                blueart.print(bandeja[i].ay);       blueart.print(",");
                blueart.print(bandeja[i].az);       blueart.print(",");
                blueart.print(bandeja[i].gx);       blueart.print(",");
                blueart.print(bandeja[i].gy);       blueart.print(",");
                blueart.println(bandeja[i].gz);   
            }  
            blueart.println("#FIN");
        }   
    }   

    delay(2);
}
