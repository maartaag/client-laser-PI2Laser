import { DAC } from "@laser-dac/core";
import { Simulator } from "@laser-dac/simulator";
// import { EtherDream } from "@laser-dac/ether-dream";
import { Scene, Rect, Circle } from "@laser-dac/draw";
import { io } from "socket.io-client";

const pps = 10_000;

let targets = [];
let shots = [];
let hits = [];
let cursors = {};

const socket = io("http://localhost:3000");

socket.on("connect", () => {
  console.log("Connected to server:", socket.id);

  socket.emit("join", {
    role: "admin",
    nombre: "admin-laser",
  });
});

socket.on("game:init", (data) => {
  targets = data.targets ?? [];
});

socket.on("targets:update", (serverTargets) => {
  targets = serverTargets;
});

socket.on("player:shot", (shot) => {
  shots.push({
    ...shot,
    color: normalizeColor(shot.playerColor),
    createdAt: Date.now(),
  });

  if (shots.length > 30) {
    shots.shift();
  }
});

socket.on("target:hit", ({ shot }) => {
  hits.push({
    x: shot.x,
    y: shot.y,
    color: normalizeColor(shot.playerColor),
    createdAt: Date.now(),
  });

  if (hits.length > 30) {
    hits.shift();
  }
});

// Cursor / punter dels jugadors
socket.on("player:aim", (aim) => {
  cursors[aim.id] = {
    ...aim,
    color: normalizeColor(aim.color),
    updatedAt: Date.now(),
  };
});

// Quan un jugador marxa, eliminem el seu cursor
socket.on("player:left", (id) => {
  delete cursors[id];
});

socket.on("connect_error", (error) => {
  console.error("Socket connection error:", error.message);
});

function normalizeColor(color) {
  if (!color) return [1, 1, 1];

  if (Array.isArray(color)) {
    return color;
  }

  if (typeof color === "string" && color.startsWith("#")) {
    return hexToRgbArray(color);
  }

  return [1, 1, 1];
}

function hexToRgbArray(hex) {
  const cleanHex = hex.replace("#", "");

  const r = parseInt(cleanHex.substring(0, 2), 16) / 255;
  const g = parseInt(cleanHex.substring(2, 4), 16) / 255;
  const b = parseInt(cleanHex.substring(4, 6), 16) / 255;

  return [r, g, b];
}

(async () => {
  const dac = new DAC();

  dac.use(new Simulator());

  // Futur hardware real:
  // dac.use(new EtherDream());

  await dac.start();

  const scene = new Scene({
    resolution: 100,
  });

  function renderFrame() {
    const now = Date.now();

    scene.add(
      new Rect({
        x: 0,
        y: 0,
        width: 1,
        height: 1,
        color: [0, 1, 0],
      })
    );

    // Dianes
    targets.forEach((target) => {
      scene.add(
        new Circle({
          x: target.x,
          y: target.y,
          radius: target.radius,
          color: normalizeColor(target.color),
        })
      );

      // Centre negatiu no existeix realment en làser,
      // però al simulador ajuda a donar sensació de diana.
      scene.add(
        new Circle({
          x: target.x,
          y: target.y,
          radius: target.radius * 0.35,
          color: [0, 0, 0],
        })
      );
    });

    // Trets
    shots = shots.filter((shot) => now - shot.createdAt < 180);

    shots.forEach((shot) => {
      scene.add(
        new Circle({
          x: shot.x,
          y: shot.y,
          radius: 0.025,
          color: shot.color,
        })
      );

      scene.add(
        new Circle({
          x: shot.x,
          y: shot.y,
          radius: 0.045,
          color: shot.color,
        })
      );
    });

    // Impactes
    hits = hits.filter((hit) => now - hit.createdAt < 300);

    hits.forEach((hit) => {
      scene.add(
        new Circle({
          x: hit.x,
          y: hit.y,
          radius: 0.08,
          color: hit.color,
        })
      );
    });

    // Cursors dels jugadors
    Object.entries(cursors).forEach(([id, cursor]) => {
      if (now - cursor.updatedAt > 1200) {
        delete cursors[id];
        return;
      }

      scene.add(
        new Circle({
          x: cursor.x,
          y: cursor.y,
          radius: 0.018,
          color: cursor.color,
        })
      );

      scene.add(
        new Circle({
          x: cursor.x,
          y: cursor.y,
          radius: 0.035,
          color: cursor.color,
        })
      );
    });
  }

  scene.start(renderFrame);
  dac.stream(scene, pps);
})();