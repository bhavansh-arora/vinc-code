// Hands the microphone's sound to the page in small pieces (src/components/studio/Senses.tsx). Nothing is sent anywhere.
registerProcessor('vinc-ear', class extends AudioWorkletProcessor {
  constructor() { super(); this.b = new Float32Array(512); this.n = 0; }
  process(inputs) {
    const c = inputs[0] && inputs[0][0];
    if (c) for (let i = 0; i < c.length; i++) { this.b[this.n++] = c[i]; if (this.n === this.b.length) { this.port.postMessage(this.b); this.b = new Float32Array(512); this.n = 0; } }
    return true;
  }
});
