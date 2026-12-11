# GuayoTrack ⚽

**An open-source, ankle-worn football (soccer) tracker.**
A DIY alternative to commercial trackers like PlayerMaker, built for Hack Club Forge.

> In Colombia, football boots are called *guayos* — hence the name.

![PCB layout in KiCad](docs/pcb.jpg)
![3D render of the PCB](docs/3d.jpg)
![Schematic](docs/schem.jpg)
![Case render, open (PCB + battery inside)](docs/open_case.jpg)
![Case render, closed](docs/complete_case.jpg)

> Build photos coming soon: I'll add them after I assemble the first unit.

## Why I built it

### How it started

I was scrolling on Instagram and I saw a man selling a sensor named "PlayerMaker", he said it helps you see your stats and helps you improve, so I was interested and I went to the website where they sell it.

### The problem

So, when I opened the website I saw the price ~149€ on offer (200€ normal): in Colombia it is half a million pesos, it's a very big price for most people, besides you have to pay a subscription after a year since you bought it (monthly or yearly), which costs almost the same as the sensor, I was confused because you're not paying for a product, but a service.

### Why I did it

I preferred to do it myself rather than pay that price, it's a big challenge and I did it during my school holidays, I have a friend who plays soccer and he will help me with the algorithms to detect plays and more.

### The Goal

I want to prove to myself that I can do the project and I don't have to take the easy way out, in the future I want to sell it to soccer academies to help improve the young players.

## What it does (V1 goals)

- Counts ball touches with the left and right foot
- Saves ~40 mins of data 
- Downloads the data via Bluetooth
- Creates a card with your stats (BETA)

### Planned for V2

- Detects sprints and estimates top speed
- Estimates distance covered and active playing time
- Stores a full match on the device's flash memory and downloads it over USB / Bluetooth

## How it works

Each player wears two units (for V1 I'm building one), one per ankle, mounted on the outside of the boot above the heel. Each unit has:

| Part | Role |
| --- | --- |
| Seeed XIAO nRF52840 **Sense Plus** | It's the Brain. It has a motion sensor (accelerometer and gyroscope), Bluetooth, USB-C and charges the battery. I chose the Plus version because it has the battery pads underneath, so I can connect the battery directly |
| Custom carrier PCB (KiCad, 25 × 33.5 mm, 2 layers) | I designed it, 16 MB SPI flash (W25Q128) for logging all the data, power switch, status LED, battery solder holes |
| LiPo 402030 (3.7 V, ~200 mAh, with protection circuit) | It powers the device and it has a protection circuit to make it safer |
| 3D-printed case (FreeCAD) + 20 mm velcro strap | I designed it in FreeCAD. It protects everything and it has holes for the USB-C, the LED and the switch, the strap holds it to ankle |

## Assembly

1. PCB: JLCPCB already comes with the small parts soldered on.

2. XIAO: You need to apply some solder to a corner pad on the PCB, then, align the XIAO and solder that corner first, so that it doesn't move, and you check that it's straight, then you solder the opposite corner, and afterwards the rest of the pads.

3. Battery pads: Unlike the other pads, these are through-holes; they are soldered from the underside of the board by feeding solder into the hole until it reaches the XIAO's pad.

4. Battery: First of all, set the switch to OFF when you are about to solder, and don't let the battery wires touch each other, then ensure the polarity is correct (red = + / black = -); reversing it could damage the XIAO. Then solder the battery to the holes for J1.

5. Upload the firmware: connect the XIAO via USB-C and follow the "Flashing the firmware" section.

6. Test before closing: Open the Serial Monitor, and you have to see a "Device OK!" and a "Flash OK", and if you hit the sensor, the LED has to blink.

7. Case: you have to print the case, the base and lid are in `/cad`.

8. Put everything in: you have to put the battery in the battery pocket at the bottom, the PCB leans on the step and you close the top until it snaps closed with the clips. 

9. Put it on: thread the velcro strap through the slots on the case and secure it on the outside of the ankle, above the heel.

## Design notes

- **Antenna:** no copper under the XIAO's chip antenna to keep Bluetooth range.
- **Flash signals:** routed on the bottom layer under the XIAO, with no vias under the module.
- **Battery pads 28/29 are plated through-holes**, so the XIAO can be hand-soldered with a normal iron (no hot plate needed).
- **JST connector replaced with solder holes** to save ~5 mm of board width.
- **Switch recess** in the case so the slide switch can be moved with a finger.

## Firmware

Written in Arduino (Seeed nRF52 core) — see `/firmware/GuayoTrack/GuayoTrack.ino`.

- Reads the LSM6DS3 IMU 416 times per second (±16 g, ±2000 °/s)
- Packs each sample into a 16-byte struct (`t, ax, ay, az, gx, gy, gz` as int16, clamped to avoid overflow on hard kicks)
- Buffers 16 samples in RAM and writes them as 256-byte pages to the 16 MB SPI flash
- Counts ball touches (acceleration + rotation threshold with a 150 ms cooldown) and blinks the LED on each one
- Works without USB (only waits 3 s for the serial monitor)

> Code variables and comments are in Spanish (I'm from Colombia 🇨🇴). Quick glossary: *muestra* = sample, *bandeja* = RAM buffer, *toques* = touches, *pie* = foot, *direccion* = flash address, *datos* = data, *conectar / resumen / descargar* = connect / summary / download.

### Bluetooth commands

The device advertises as **GuayoTrack** (Nordic UART service). Connect with nRF Connect or Bluefruit Connect and send:

| Command | Response |
| --- | --- |
| `R` | Summary: `# pie=` (foot), `# toques=` (touches), `# muestras=` (stored samples) |
| `D` | Raw data dump as CSV: header `t,ax,ay,az,gx,gy,gz`, one line per sample, ending with `#FIN` |

Raw values are integers: divide accel by **2048** to get g, and gyro by **16.4** to get °/s.

### Web app

Open **[the GuayoTrack web app](https://juannx2376.github.io/GuayoTrack/app/)** in Chrome (desktop or Android) to connect, get the summary (`R`) and download the raw data as a CSV file (`D`). Code in `/app`.

## Flashing the firmware

1. Install Arduino IDE 2.
2. Add the Seeed boards: (Preferences -> Additional URLs -> https://files.seeedstudio.com/arduino/package_seeeduino_boards_index.json)
3. Install the board package: (Board Manager -> Seeed nRF52 Boards)
4. Install the libraries: (Libraries -> Seeed Arduino LSM6DS3 and Adafruit_SPIFlash)
5. Select the board: Seeed XIAO nRF52840 Sense
6. Open `firmware/GuayoTrack/GuayoTrack.ino` and click Upload.

## Roadmap

- [x] Research and requirements
- [x] Schematic and PCB layout in KiCad (DRC clean)
- [x] Case design in FreeCAD
- [x] Manufacturing files (Gerbers, BOM, CPL) and JLCPCB quote
- [x] Firmware: IMU logging to flash + touch detection
- [ ] Forge project review and funding
- [ ] Order parts, solder the XIAO and battery
- [ ] Touch / sprint detection algorithm (Python, from recorded data)
- [ ] Field tests and tuning

## Repository structure

```
/hardware   KiCad project (schematic, PCB, production files)
/cad        FreeCAD case + STEP/STL files
/firmware   Device code 
/data       Recorded sensor sessions (coming soon)
/docs       Schematic PDF, renders, budget, devlogs
/app        Web Bluetooth app (HTML + JS)
```

## Budget

For V1 I'm building **one unit** first, to test it and collect real data. Estimated total: **~USD 105**, including shipping and Colombian import tax (19% VAT).

| Item | USD |
| --- | --- |
| 1× XIAO nRF52840 Sense Plus + shipping from the US | ~41.82 |
| 5 PCBs + assembly of 2 boards (JLCPCB, real quote; the 2nd board is a spare) | 24.70 |
| Shipping to Colombia, Global Standard (real quote) | 12.28 |
| Import VAT on the JLCPCB order | ~7.03 |
| 1 LiPo battery, filament, 1 strap | ~19.00 |

Full BOM with links: `/docs/BOM.csv`.

## What I learned

This was my first hardware project, so almost everything was new for me:

- **KiCad:** I created my first PCB, my first schematic, I had to install the 3D model libraries and the XIAO libraries manually.
- **FreeCAD:** I created the 3D models for the case of the GuayoTrack, I learned to use boolean operations and I had to make supports inside the box to fit the PCB properly.
- **Arduino IDE + C++:** I learned the principles of C++ and how to use and create objects, how to connect Bluetooth and how to make for loops.
- **HTML/CSS/JS:** I made my first website, I integrated the Bluetooth, I learned how to use async/await, grids, animations and formulas for the card statistics.
- **Git/GitHub:** Commits, push, GitHub Pages.
- **As a person:** I learned to be resilient in solving mistakes, to stay calm, and to do things step by step.

## AI disclosure

This project was made with help from AI (Claude) for:
- planning, component and price research
- step-by-step guidance in KiCad and FreeCAD
- hints and code review while I wrote the firmware and the web app (I wrote the code myself)
- the first versions of the README were written by AI, but I rewrote them in my own words and I'm still rewriting the technical sections. Some devlogs were also drafted by AI.

I also used an AI-generated tutorial for some CSS effects in the web app (the button shine/hover effect and the GitHub button style).

The design decisions, CAD/PCB work, firmware code, web app code and testing are mine.

## Author

Made by Juan, from Colombia 🇨🇴, as part of [Hack Club Forge](https://forge.hackclub.com).

## License

MIT
