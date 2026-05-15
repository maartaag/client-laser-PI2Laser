import { Circle } from "@laser-dac/draw";

export class User {
  id;
  x;
  y;
  forma;
  color;

  constructor(options) {
    this.id = options.id;
    this.x = options.x ?? 0;
    this.y = options.y ?? 0;
    this.forma = "circle";
    this.color = options.color ?? [0, 0, 1];
  }

  update = ({ x, y }) => {
    if (typeof x === "number") this.x = x;
    if (typeof y === "number") this.y = y;
  };

  draw = () =>
    new Circle({
      x: this.x,
      y: this.y,
      radius: 0.03,
      color: this.color,
    });

  //   getColor = () => this.color;
  //   getForma = () => this.forma;
  //   getPosition = () => ({ x: this.x, y: this.y });
  //   getId = () => this.id;
}
