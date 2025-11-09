import { PlaneGeometry, ShaderMaterial, Mesh, Color, Group } from 'three';
import { vertexShader } from './vertex';
import { fragmentShader } from './fragment';
import { Text } from 'troika-three-text';

export default class TextEffect extends Group {
  constructor() {
    super();

    this.colors = [
      new Color('#000000'), // Dark blue/black (coldest)
      new Color('#000000'), // Dark blue/black (coldest)
      new Color('#4fc3f7'), // Light blue
      new Color('#fc742b'), // Orange
      new Color('#ffff00'), // Yellow
      new Color('#ffffff'), // White (hottest)
      new Color('#000000'), // Dark blue/black (coldest)
      new Color('#000000'), // Dark blue/black (coldest)
    ];

    this.colorStops = Array.from(
      { length: this.colors.length },
      (_, i) => i / (this.colors.length - 1)
    );

    this.create();
  }

  create() {
    this.text = new Text();
    this.add(this.text);

    this.text.text = 'INFRA';
    this.text.fontSize = 0.35;
    this.text.fontWeight = 'bold';
    // this.text.font = '/geist-black.otf';

    // center the text
    this.text.anchorX = 'center';
    this.text.anchorY = 'middle';
    this.text.position.set(0, 0, -2);

    this.text.material = new ShaderMaterial({
      vertexShader,
      fragmentShader,
      uniforms: {
        time: { value: 0 },
        textTexture: { value: this.text.sdfTexture },
        colorCount: { value: this.colors.length },
        colors: { value: this.prepareColorArray(this.colors) },
        colorStops: { value: this.colorStops },
      },
      transparent: true,
    });

    this.text.sync();
  }

  prepareColorArray(colors) {
    const arr = new Array(16);

    for (let i = 0; i < Math.min(colors.length, 16); i++) {
      const color = colors[i];
      arr[i * 3] = color.r;
      arr[i * 3 + 1] = color.g;
      arr[i * 3 + 2] = color.b;
    }

    return arr;
  }

  render(time) {
    this.text.material.uniforms.time.value = time / 1000;
  }
}
