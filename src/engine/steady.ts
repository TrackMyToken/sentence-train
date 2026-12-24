/**
 * The animation library can, very seldom, ask the browser for an animation that ends before it starts. The browser
 * refuses that with an error, and the picture stays where it is, or never appears. Such an animation simply ends at once.
 */
const Real = globalThis.KeyframeEffect;
if (Real) {
  globalThis.KeyframeEffect = class extends Real {
    constructor(target: Element | null, frames: Keyframe[] | PropertyIndexedKeyframes | null, options?: number | KeyframeEffectOptions) {
      super(target, frames, typeof options === 'object' && typeof options.duration === 'number' && !(options.duration >= 0) ? { ...options, duration: 0 } : options);
    }
  } as typeof KeyframeEffect;
}

export {};
