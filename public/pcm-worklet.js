class SaathiPCMWorklet extends AudioWorkletProcessor {
  constructor() {
    super()

    this.step = sampleRate / 16000
    this.sourceIndex = 0
    this.nextOutputIndex = 0
    this.previousSample = 0

    this.batch = new Int16Array(2048)
    this.used = 0

    this.port.onmessage = ({ data }) => {
      if (data === 'flush') {
        this.flush()
        this.port.postMessage('flushed')
      }
    }
  }

  addSample(value) {
    const sample = Math.max(-1, Math.min(1, value))

    this.batch[this.used++] = sample < 0 ? sample * 32768 : sample * 32767

    if (this.used === this.batch.length) {
      this.flush()
    }
  }

  flush() {
    if (this.used === 0) return

    const data = this.batch.slice(0, this.used).buffer
    this.port.postMessage(data, [data])
    this.used = 0
  }

  process(inputs) {
    const mono = inputs[0]?.[0]
    if (!mono) return true

    for (const current of mono) {
      while (this.nextOutputIndex <= this.sourceIndex) {
        const fraction =
          this.sourceIndex === 0 ? 1 : this.nextOutputIndex - (this.sourceIndex - 1)
        const interpolated =
          this.previousSample + (current - this.previousSample) * fraction

        this.addSample(interpolated)
        this.nextOutputIndex += this.step
      }

      this.previousSample = current
      this.sourceIndex++
    }

    return true
  }
}

registerProcessor('saathi-pcm', SaathiPCMWorklet)

