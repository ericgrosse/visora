import { ArrayBufferTarget, Muxer } from 'webm-muxer';

function getEvenDimensions(canvas) {
  return {
    width: canvas.width % 2 === 0 ? canvas.width : canvas.width - 1,
    height: canvas.height % 2 === 0 ? canvas.height : canvas.height - 1
  };
}

function createEncodeCanvas(sourceCanvas) {
  const { width, height } = getEvenDimensions(sourceCanvas);

  const encodeCanvas = document.createElement('canvas');
  encodeCanvas.width = width;
  encodeCanvas.height = height;

  const ctx = encodeCanvas.getContext('2d', { alpha: false });

  return { encodeCanvas, ctx, width, height };
}

function waitForEncoderFlush(encoder) {
  return encoder.flush();
}

export async function exportVideo({
  canvas,
  duration,
  loopDuration,
  fps,
  renderFrame,
  onProgress
}) {
  if (!window.VideoEncoder || !window.VideoFrame) {
    throw new Error('WebCodecs is not supported in this browser. Try Chrome or Edge.');
  }

  const { encodeCanvas, ctx, width, height } = createEncodeCanvas(canvas);
  const totalFrames = Math.round(duration * fps);
  const target = new ArrayBufferTarget();

  const muxer = new Muxer({
    target,
    video: {
      codec: 'V_VP8',
      width,
      height,
      frameRate: fps
    },
    firstTimestampBehavior: 'offset'
  });

  const encoder = new VideoEncoder({
    output: (chunk, meta) => {
      muxer.addVideoChunk(chunk, meta);
    },
    error: (error) => {
      console.error('VideoEncoder error:', error);
    }
  });

  encoder.configure({
    codec: 'vp8',
    width,
    height,
    bitrate: 8_000_000,
    framerate: fps
  });

  try {
    for (let frame = 0; frame < totalFrames; frame += 1) {
      const seconds = frame / fps;
      const t = (seconds % loopDuration) / loopDuration;

      renderFrame(t);

      ctx.drawImage(canvas, 0, 0, width, height);

      const videoFrame = new VideoFrame(encodeCanvas, {
        timestamp: Math.round(seconds * 1_000_000),
        duration: Math.round((1 / fps) * 1_000_000)
      });

      encoder.encode(videoFrame, {
        keyFrame: frame % fps === 0
      });

      videoFrame.close();

      onProgress?.((frame + 1) / totalFrames * 0.95);

      if (frame % 10 === 0) {
        await new Promise((resolve) => setTimeout(resolve, 0));
      }
    }

    await waitForEncoderFlush(encoder);
    muxer.finalize();

    onProgress?.(1);

    return {
      type: 'video',
      blob: new Blob([target.buffer], { type: 'video/webm' }),
      filename: 'imagefx-loop.webm'
    };
  } finally {
    encoder.close();
  }
}
