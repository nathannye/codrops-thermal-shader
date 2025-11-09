import {
  BlendFunction,
  BloomEffect,
  EffectComposer,
  EffectPass,
  GridEffect,
  RenderPass,
} from 'postprocessing';

export default class Post extends EffectComposer {
  constructor(renderer, scene, camera) {
    super(renderer);
    this.scene = scene;
    this.renderer = renderer;
    this.camera = camera;

    this.createPasses();
  }

  patternPass() {
    const effect = new GridEffect({
      blendFunction: BlendFunction.OVERLAY,
      lineWidth: 0.2,
      scale: 1.9,
    });

    return effect;
  }

  bloomPass() {
    const effect = new BloomEffect({
      luminanceThreshold: 0.04,
      luminanceSmoothing: 0.2,
      mipmapBlur: true,
      intensity: 2,
      radius: 0.7,
      // resolutionScale: 0.2,
      // blendFunction: BlendFunction.NORMAL,
    });

    return effect;
  }

  createPasses() {
    const renderPass = new RenderPass(this.scene, this.camera);

    const passes = [this.patternPass(), this.bloomPass()];

    this.addPass(renderPass);
    this.addPass(new EffectPass(this.camera, ...passes));
  }
}
