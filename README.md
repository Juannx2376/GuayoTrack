# GuayoTrack ⚽

**An open-source, ankle-worn football (soccer) tracker.**
A DIY alternative to commercial trackers like PlayerMaker, built for Hack Club Forge.

> In Colombia, football boots are called *guayos* — hence the name.

## What it does (V1 goals)

- Counts ball touches with the left and right foot
- Detects sprints and estimates top speed
- Estimates distance covered and active playing time
- Stores a full match on the device and sends it to a phone over Bluetooth

## How it works

Each player wears two units, one per ankle. Each unit has:

| Part | Role |
| --- | --- |
| Seeed XIAO nRF52840 Sense | Brain: Bluetooth LE, 6-axis IMU (±16 g), LiPo charging, USB-C |
| Custom carrier PCB (KiCad) | 16 MB flash for match logging, power switch, status LED, battery connector |
| LiPo battery (~250 mAh) | Power for a full match |
| 3D-printed case + strap | Mounts the unit on the ankle |

## Roadmap

- [ ] Research and requirements
- [ ] Bench prototype with XIAO dev boards, record real match data
- [ ] Touch / sprint detection algorithm (Python, from recorded data)
- [ ] Carrier PCB schematic and layout in KiCad
- [ ] Case design in CAD
- [ ] Firmware: logging + Bluetooth download
- [ ] Field tests and tuning

## Repository structure

```
/hardware   KiCad project (schematic + PCB)
/cad        Case and strap designs
/firmware   Device code
/data       Recorded sensor sessions
/docs       Journal, BOM, notes
```

## Bill of materials

Estimated total for 2 units: ~USD 162 (including shipping, import tax and a 10% buffer). Full BOM in `/docs`.

## Author

Made by Juan, from Colombia 🇨🇴, as part of [Hack Club Forge](https://forge.hackclub.com).

## License

MIT (to be confirmed)