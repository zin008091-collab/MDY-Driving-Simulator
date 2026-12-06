# MDY Driving Simulator

**Realistic driving + open-world free roam** prototype inspired by Mandalay, Myanmar.

## Run and test

1. Install the current Node.js LTS release on a Windows, macOS, or Linux computer.
2. Download this repository as a ZIP and extract it.
3. Open a terminal in the extracted project folder.
4. Run:

```bash
npm install
npm run dev
```

5. Open the local address printed by Vite (normally `http://localhost:5173`).

## Controls

- **W / Arrow Up:** accelerate
- **S / Arrow Down:** brake / reverse
- **A / Arrow Left:** steer left
- **D / Arrow Right:** steer right
- **Space:** handbrake
- **N:** switch day/night lighting
- **SUNNY button:** cycle sunny, cloudy and fog presets
- **Mobile:** on-screen steering and pedal buttons

## Implemented in the first playable foundation

- Babylon.js real-time 3D scene and follow camera
- Drivable player vehicle with basic acceleration, braking, reverse and steering
- Procedural city road, sidewalks, buildings, trees and road markings
- Simple moving traffic vehicles
- Basic weather presets and day/night lighting toggle
- Keyboard and mobile touch controls
- English / Myanmar intro-language toggle
- Speed, gear and session HUD

## Development roadmap

1. **Playable foundation:** driving feel, camera, mobile controls, UI and build checks
2. **Mandalay environment:** more accurate street layout, landmarks, neighborhoods and asset quality
3. **Driving systems:** improved vehicle physics, traffic rules, signals and collision handling
4. **World systems:** weather effects, day/night, lights, fuel and maintenance
5. **Gameplay:** missions, navigation, garage, customization and photo mode
6. **Release targets:** Android package, Windows build and browser deployment

This is an early prototype, not the finished full-scale game. The map and systems will be expanded in stages; realistic city coverage and high-end graphics depend on suitable 3D assets and device performance. OpenStreetMap data, if added, will retain its required attribution and license notices.

## Preview validation
This branch is used for a Vercel preview deployment to verify the current prototype build.
