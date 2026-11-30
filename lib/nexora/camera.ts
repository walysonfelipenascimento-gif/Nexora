export type NexoraCameraFacingMode = "user" | "environment";
export type NexoraCameraQuality = "maximum" | "1080p" | "720p";

type NexoraCameraOptions = {
  facingMode?: NexoraCameraFacingMode;
  audio?: boolean;
  quality?: NexoraCameraQuality;
};

/**
 * Captures with the best browser-exposed camera stream available.
 * "maximum" asks for 4K/30 as an ideal, not a hard maximum: devices that
 * cannot provide it negotiate their highest supported stream instead.
 */
export async function getNexoraCameraStream({
  facingMode = "environment",
  audio = false,
  quality = "maximum",
}: NexoraCameraOptions = {}): Promise<MediaStream> {
  if (!navigator.mediaDevices?.getUserMedia) {
    throw new Error("Este navegador não oferece acesso direto à câmera.");
  }

  const dimensions = quality === "720p"
    ? { width: 1280, height: 720 }
    : quality === "1080p"
      ? { width: 1920, height: 1080 }
      : { width: 3840, height: 2160 };

  const stream = await navigator.mediaDevices.getUserMedia({
    video: {
      facingMode: { ideal: facingMode },
      width: { ideal: dimensions.width },
      height: { ideal: dimensions.height },
      frameRate: { ideal: 30 },
    },
    audio: audio
      ? {
          echoCancellation: true,
          noiseSuppression: true,
          autoGainControl: true,
        }
      : false,
  });

  const track = stream.getVideoTracks()[0];
  if (track) {
    try {
      const capabilities = track.getCapabilities() as MediaTrackCapabilities & {
        focusMode?: string[];
        exposureMode?: string[];
        whiteBalanceMode?: string[];
      };
      const advanced: MediaTrackConstraintSet[] = [];
      if (capabilities.focusMode?.includes("continuous")) {
        advanced.push({ focusMode: "continuous" } as unknown as MediaTrackConstraintSet);
      }
      if (capabilities.exposureMode?.includes("continuous")) {
        advanced.push({ exposureMode: "continuous" } as unknown as MediaTrackConstraintSet);
      }
      if (capabilities.whiteBalanceMode?.includes("continuous")) {
        advanced.push({ whiteBalanceMode: "continuous" } as unknown as MediaTrackConstraintSet);
      }
      if (advanced.length) await track.applyConstraints({ advanced });
    } catch {
      // Optional controls must never prevent camera capture.
    }
  }

  return stream;
}

export function getNexoraRecorderOptions(
  stream: MediaStream,
  preferredMimeTypes: string[],
): MediaRecorderOptions {
  const mimeType = preferredMimeTypes.find((type) => MediaRecorder.isTypeSupported(type));
  const track = stream.getVideoTracks()[0];
  const settings = track?.getSettings();
  const pixels = (settings?.width ?? 1920) * (settings?.height ?? 1080);
  const videoBitsPerSecond = pixels >= 7_000_000 ? 28_000_000 : pixels >= 2_000_000 ? 12_000_000 : pixels >= 900_000 ? 7_000_000 : 4_000_000;

  return {
    ...(mimeType ? { mimeType } : {}),
    videoBitsPerSecond,
    audioBitsPerSecond: 128_000,
  };
}

export async function captureNexoraPhoto(
  video: HTMLVideoElement,
  stream: MediaStream,
): Promise<Blob> {
  const track = stream.getVideoTracks()[0];
  type PhotoCapabilities = {
    imageWidth?: { max?: number };
    imageHeight?: { max?: number };
  };
  type ImageCaptureLike = {
    getPhotoCapabilities?: () => Promise<PhotoCapabilities>;
    takePhoto: (settings?: { imageWidth?: number; imageHeight?: number }) => Promise<Blob>;
  };
  const ImageCaptureConstructor = typeof window !== "undefined"
    ? (window as Window & { ImageCapture?: new (track: MediaStreamTrack) => ImageCaptureLike }).ImageCapture
    : undefined;

  if (track && ImageCaptureConstructor) {
    try {
      const capture = new ImageCaptureConstructor(track);
      let photo: Blob;
      try {
        const capabilities = await capture.getPhotoCapabilities?.();
        const imageWidth = capabilities?.imageWidth?.max;
        const imageHeight = capabilities?.imageHeight?.max;
        photo = imageWidth && imageHeight
          ? await capture.takePhoto({ imageWidth, imageHeight })
          : await capture.takePhoto();
      } catch {
        photo = await capture.takePhoto();
      }
      if (photo.size) return photo;
    } catch {
      // Fall through to the largest frame exposed by the live camera stream.
    }
  }

  if (!video.videoWidth || !video.videoHeight) {
    throw new Error("A câmera ainda está preparando a imagem.");
  }

  const canvas = document.createElement("canvas");
  canvas.width = video.videoWidth;
  canvas.height = video.videoHeight;
  const context = canvas.getContext("2d", { alpha: false });
  if (!context) throw new Error("Não foi possível preparar a captura.");

  context.imageSmoothingEnabled = true;
  context.imageSmoothingQuality = "high";
  context.drawImage(video, 0, 0, canvas.width, canvas.height);

  return new Promise<Blob>((resolve, reject) => {
    canvas.toBlob(
      (blob) => blob ? resolve(blob) : reject(new Error("Não foi possível gerar a foto.")),
      "image/jpeg",
      0.98,
    );
  });
}
