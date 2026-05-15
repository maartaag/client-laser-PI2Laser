import { DAC } from "@laser-dac/core";
import { Simulator } from "@laser-dac/simulator";
//import { EtherDream } from "@laser-dac/ether-dream";
import { Scene, Rect } from "@laser-dac/draw";
// import { Ball } from "./Ball.js";
import { io } from "socket.io-client";
import { User } from "./User.js";

const pps = 10_000;
// const NUMBER_OF_BALLS = 4;
const users = {};

//sever
const socket = io("http://localhost:3000");
socket.emit("join", {
  role: "admin",
  nombre: "admin-" + Math.floor(Math.random() * 1000),
});

// mover cursor
socket.on("cursor:move", ({ id, x, y }) => {
  console.log(`Cursor move: ${id} (${x}, ${y})`);

  if (!users[id]) {
    users[id] = new User({
      id,
      nombre: `user-${id}`,
      color: [1, 0, 0],
      x,
      y,
    });
  }

  users[id].update({ x, y });
});

socket.on("user:connected", ({ id, nombre, color }) => {
  users[id] = new User({ id, nombre, color, x: 0, y: 0 });
  console.log(`User connected: ${id} (${nombre})`);
});

// socket.on("users:init", (users) => {
//   console.log("INIT", users);

//   Object.entries(users).forEach(([id, user]) => {});
// });
socket.on("user:disconnected", ({ id }) => {
  if (users[id]) {
    delete users[id];
    console.log(`User disconnected: ${id}`);
  }
});

(async () => {
  const dac = new DAC();
  dac.use(new Simulator());
  // if (process.env.DEVICE) {
  //dac.use(new EtherDream());
  // }
  await dac.start();

  //   const balls = [];
  //   for (let i = 0; i < NUMBER_OF_BALLS; i++) {
  //     balls.push(
  //       new Ball({
  //         x: Math.random(),
  //         y: Math.random(),
  //         radius: Math.random() / 5 + 0.05,
  //       }),
  //     );
  //   }

  const scene = new Scene({
    resolution: 100,
  });

  let lastTime = Date.now();
  function renderFrame() {
    const bounds = new Rect({
      x: 0,
      y: 0,
      width: 1,
      height: 1,
      color: [0, 1, 0],
    });
    scene.add(bounds);

    const curTime = Date.now();
    const timeStep = (curTime - lastTime) / 1000;
    // balls.forEach((ball) => {
    //   ball.update(timeStep);
    //   scene.add(ball.draw());
    // });

    Object.values(users).forEach((user) => {
      scene.add(user.draw());
    });

    lastTime = curTime;
  }

  scene.start(renderFrame);
  dac.stream(scene, pps);
})();
