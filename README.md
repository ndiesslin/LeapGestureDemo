# Leap Motion Gesture Lab

A real-time diagnostic and visualization tool for **Ultraleap Hyperion** data. This project demonstrates how to capture and visualize continuous hand tracking data in a web browser.

![Gesture Lab Screenshot](screenshot.png)

## Features
- **Pinch Meter**: Visualizes the distance between thumb and index finger (0-100%).
- **Grab Meter**: Detects how tightly the hand is clenched into a fist.
- **Finger Indicators**: Real-time tracking of individual finger extension (THM, IDX, MID, RNG, PNK).
- **3D Wireframe**: A low-latency 3D hand model that mirrors your physical hand position and rotation.
- **Orientation Data**: Live readout of Pitch, Roll, and Yaw.

## Setup & Running

### 1. Start the WebSocket Bridge
Ensure your Leap Motion is plugged in and the bridge is running (from the `AirTouchCanvas` project):
```bash
cd ~/AirTouchCanvas/UltraleapTrackingWebSocket/build
./Ultraleap-Tracking-WS &
```

### 2. Run the Demo
```bash
npm install
npm run dev -- --port 5174
```
Open [http://localhost:5174](http://localhost:5174) in your browser.

## Technologies
- **Three.js**: For 3D hand visualization.
- **Vite + TypeScript**: For a modern, fast development environment.
- **Ultraleap Hyperion**: The core tracking engine.
