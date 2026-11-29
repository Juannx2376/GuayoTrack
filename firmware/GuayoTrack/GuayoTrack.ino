#include "LSM6DS3.h"
#include "Wire.h"

LSM6DS3 myIMU(I2C_MODE, 0x6A);

void setup() {
    // put your setup code here, to run once:
    Serial.begin(115200);
    while (!Serial);
    // Acelerometro
    myIMU.settings.accelRange = 16; // 16g
    myIMU.settings.accelSampleRate = 416; // 416 Lecturas por segundo
    // Giroscopio
    myIMU.settings.gyroRange = 2000; // 2000 grados por segundo
    myIMU.settings.gyroSampleRate = 416; // 416 Lecturas por segundo
    //Call .begin() to configure the IMUs
    if (myIMU.begin() != 0) {
        Serial.println("Device error");
    } else {
        Serial.println("Device OK!");
    }
    
    // CSV
    Serial.println("tiempo_ms,ax,ay,az,gx,gy,gz,a_total"); // Preparacion para guardar los valores
}

void loop() {

    // Definir variables
    float ax = myIMU.readFloatAccelX();
    float ay = myIMU.readFloatAccelY();
    float az = myIMU.readFloatAccelZ();
    float gx = myIMU.readFloatGyroX();
    float gy = myIMU.readFloatGyroY();
    float gz = myIMU.readFloatGyroZ();

    // Fuerza total del golpe
    float a_total = sqrt(ax*ax + ay*ay + az*az);

    // Datos en una sola linea
    Serial.print(millis());     Serial.print(",");
    Serial.print(ax, 4);        Serial.print(",");
    Serial.print(ay, 4);        Serial.print(",");
    Serial.print(az, 4);        Serial.print(",");
    Serial.print(gx, 4);        Serial.print(",");
    Serial.print(gy, 4);        Serial.print(",");
    Serial.print(gz, 4);        Serial.print(",");
    Serial.println(a_total, 4);

    delay(2);
}
