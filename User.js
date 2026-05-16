import { Circle } from "@laser-dac/draw";

export class User {
  id;
  nombre;
  x;
  y;
  color;
  radius;

  constructor(options) {
    this.id = options.id;
    this.nombre = options.nombre ?? "user";
    this.x = options.x ?? 0.5;
    this.y = options.y ?? 0.5;
    this.color = options.color ?? [1, 0, 0];
    this.radius = options.radius ?? 0.08;
  }

  update = ({ x, y, color, radius }) => {
    if (typeof x === "number") this.x = x;
    if (typeof y === "number") this.y = y;
    if (Array.isArray(color)) this.color = color;
    if (typeof radius === "number") this.radius = radius;
  };

  draw = () =>
    new Circle({
      x: this.x,
      y: this.y,
      radius: this.radius,
      color: this.color,
    });
}