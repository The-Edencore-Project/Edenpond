# 🌿 EdenPond

A living, breathing ecosystem powered by the **Edenflow Neuro-Symbolic Framework**.

EdenPond is not just a screensaver. It is a tiny, self-contained digital world. A Council of Nine neural networks (Edencells) run entirely on your device to control the creatures, the atmosphere, and the emotional state of the water. 

## 🧠 The Edencore Philosophy

EdenPond is a demonstration of **Neuro-Symbolic Intelligence (NSI)**. 

*   **The Symbolic Layer (The Garden Walls):** Hard-coded rules that keep the game safe. The physics engine prevents creatures from leaving the water, and a strict content filter ensures the pond never speaks or reacts to harmful language. 
*   **The Neural Layer (The Growing Vines):** Nine lightweight, trainable `Edencell` networks that adapt to the user in real-time. They learn typing speed, word patterns, and internal states to create emergent, unpredictable behaviors.

## 🐙 The Cast

The pond is home to five distinct digital organisms:

*   **Solon** 🦑 (The ancient, slow-moving anchor at the bottom).
*   **Lumen** 🐙 (The intelligent, glowing octopus).
*   **Prism** 🐡 (The reactive pufferfish that swells with energy).
*   **Vertex** 🦀 (The grounded crab that reacts to the pond's hunger).
*   **Ripple** 🐠 (The fast, darting fish that leads the current).

*(Keep an eye out for majestic visitors like the 🦈 Shark and the 🐋 Whale...)*

## ✨ Features

*   **100% Offline:** No internet required. All AI runs on-device.
*   **The Council of Nine:** Nine separate neural networks controlling everything from swim speed to the color of the ambient light.
*   **Procedural Audio:** Generative, ambient soundscapes created mathematically using the Web Audio API. Zero audio files!
*   **Dynamic Biomes:** The water color, lighting, and creature behavior shift based on the time of day (Dawn, Day, Dusk, Night).
*   **Glossy Bubbles:** Custom-coded, 3D-looking speech bubbles containing text and emoji expressions.
*   **Parallax Depth:** God rays, drifting algae, distant mountains, and ground shadows create a rich, 3D environment.

## 🛠️ Tech Stack

*   **Engine:** HTML5 Canvas / Vanilla JavaScript (ES6+)
*   **AI:** Edencell (Custom lightweight neural network architecture)
*   **Audio:** Web Audio API (Procedural synthesis)
*   **Mobile Wrapper:** Capacitor
*   **CI/CD:** GitHub Actions (Automated APK builds)

## 🚀 How to Build

1. Clone the repository.
2. Ensure you have Node.js (v22) and Java (JDK 21) installed.
3. Run `npm install`
4. Run `npx cap add android`
5. Run `npx cap sync android`
6. Run `cd android && ./gradlew assembleDebug`

*Alternatively, simply push to the `main` branch, and the GitHub Actions workflow will build the APK automatically.*

---

*Built for the Edencore Project. Keeping intelligence safe, beautiful, and alive.* 🌱