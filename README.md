# GuayoTrack ⚽

**An open-source, ankle-worn football (soccer) tracker.**
A DIY alternative to commercial trackers like PlayerMaker, built for Hack Club Forge.

> In Colombia, football boots are called *guayos* — hence the name.

![PCB](docs/pcb.jpg)
![3D](docs/3d.jpg)
![SCHEM](docs/schem.jpg)
![CASE](docs/open_case.jpg)
![Case closed](docs/complete_case.jpg)

## What it does (V1 goals)

- Counts ball touches with the left and right foot
- Detects sprints and estimates top speed
- Estimates distance covered and active playing time
- Stores a full match on the device's flash memory and downloads it over USB / Bluetooth

## How it works

Each player wears two units, one per ankle, mounted on the outside of the boot above the heel. Each unit has:

| Part | Role |
| --- | --- |
| Seeed XIAO nRF52840 **Sense Plus** | Brain: Bluetooth LE, 6-axis IMU, LiPo charging, USB-C. The Plus version exposes the battery pads as SMD pads, so the carrier PCB can connect the battery directly |
| Custom carrier PCB (KiCad, 25 × 33.5 mm, 2 layers) | 16 MB SPI flash (W25Q128) for match logging, power switch, status LED, battery solder holes |
| LiPo 402030 (3.7 V, ~200 mAh, with protection circuit) | Power for many matches on one charge |
| 3D-printed case (FreeCAD) + 20 mm velcro strap | ~29 × 38 × 15 mm capsule with openings for USB-C, LED and switch |

## Design notes

- **Antenna keep-out:** no copper pour under the XIAO's chip antenna to keep Bluetooth range.
- **Flash signals routed on the bottom layer** under the XIAO, with no vias under the module.
- **Battery pads 28/29 are plated through-holes**, so the XIAO can be hand-soldered with a normal iron (no hot plate needed).
- **JST connector replaced with solder holes** to save ~5 mm of board width.
- **Switch recess** in the case so the slide switch can be moved with a finger.

## Firmware

Written in Arduino (Seeed nRF52 core) — see `/firmware/GuayoTrack/GuayoTrack.ino`.

- Reads the LSM6DS3 IMU at **416 Hz** (±16 g, ±2000 °/s)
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
/app        Web Bluetooth app (HTLM + JS)
```

## Budget

Estimated total for 2 units: **~USD 144**, including shipping, Colombian import tax (19% VAT) and a 10% buffer.

| Item | USD |
| --- | --- |
| 2× XIAO nRF52840 Sense Plus + shipping from the US | ~58.64 |
| 5 PCBs + assembly of 2 boards (JLCPCB, real quote) | 24.70 |
| Shipping to Colombia, Global Standard (real quote) | 12.28 |
| Import VAT on the JLCPCB order | ~7.03 |
| 2 LiPo batteries, filament, 2 straps | ~28.00 |
| 10% buffer | ~13.07 |

Full BOM with links: `/docs/BOM.csv`.

## AI disclosure

This project was made with help from AI (Claude) for:
- planning, component and price research
- step-by-step guidance in KiCad and FreeCAD
- hints and code review while I wrote the firmware and the web app (I wrote the code myself)
- drafting the README and devlogs (based on my notes, in English)

I also used an AI-generated tutorial for some CSS effects in the web app (the button shine/hover effect and the GitHub button style).

The design decisions, CAD/PCB work, firmware code, web app code and testing are mine.
## Author

Made by Juan, from Colombia 🇨🇴, as part of [Hack Club Forge](https://forge.hackclub.com).

## License

MIT
