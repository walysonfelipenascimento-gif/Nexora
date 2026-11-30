"use client";

import { useEffect, useMemo, useRef, useState, type FormEvent } from "react";
import "./creator-studio.css";
import { isIndexedProfileMedia, resolveProfileMedia, saveProfileMedia } from "../../lib/profileMedia";
import { captureNexoraPhoto, getNexoraCameraStream, getNexoraRecorderOptions } from "../../lib/nexora/camera";
import { acquireMediaSlot } from "../../lib/sdac/media-scheduler";

type StudioSection = "story" | "post" | "reels" | "insights" | "calendar" | "comments";
type Metric = { label: string; value: string; change: string };

const sections: { id: StudioSection; label: string; icon: string }[] = [
  { id: "story", label: "Story", icon: "◉" },
];

const metricsByPeriod: Record<string, Metric[]> = {
  "7 dias": [
    { label: "Visualizações", value: "24.892", change: "+12,8%" },
    { label: "Engajamento", value: "7,84%", change: "+8,2%" },
    { label: "Seguidores", value: "323", change: "+3,5%" },
    { label: "Compartilhamentos", value: "942", change: "+6,1%" },
  ],
  "30 dias": [
    { label: "Visualizações", value: "98.430", change: "+18,4%" },
    { label: "Engajamento", value: "8,12%", change: "+5,7%" },
    { label: "Seguidores", value: "1.284", change: "+4,1%" },
    { label: "Compartilhamentos", value: "3.716", change: "+9,3%" },
  ],
  "90 dias": [
    { label: "Visualizações", value: "286.710", change: "+22,6%" },
    { label: "Engajamento", value: "7,96%", change: "+6,4%" },
    { label: "Seguidores", value: "3.902", change: "+7,8%" },
    { label: "Compartilhamentos", value: "10.584", change: "+12,2%" },
  ],
};


function StoryStudio({ onOpenEditor }: { onOpenEditor: (format: "POST" | "REELS") => void }) {
  const [mode, setMode] = useState("STORY");
  const [stage, setStage] = useState<"camera" | "preview" | "share">("camera");
  const [editorTool, setEditorTool] = useState<"text" | "stickers" | "effects" | "music" | null>(null);
  const [sticker, setSticker] = useState("");
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [effect, setEffect] = useState("Original");
  const [caption, setCaption] = useState("");
  const [audience, setAudience] = useState("Seu Story");
  const [mediaUrl, setMediaUrl] = useState("");
  const [mediaType, setMediaType] = useState("");
  const [mediaFile, setMediaFile] = useState<File | null>(null);
  const [cameraError, setCameraError] = useState("");
  const [cameraActive, setCameraActive] = useState(false);
  const [facingMode, setFacingMode] = useState<"environment" | "user">("environment");
  const [cameraQuality, setCameraQuality] = useState<"maximum" | "1080p" | "720p">("maximum");
  const [cameraResolution, setCameraResolution] = useState("Preparando câmera");
  const [nightMode, setNightMode] = useState(false);
  const [timerSeconds, setTimerSeconds] = useState(0);
  const [countdown, setCountdown] = useState(0);
  const [effectsOpen, setEffectsOpen] = useState(false);
  const [torchEnabled, setTorchEnabled] = useState(false);
  const [cameraSettingsOpen, setCameraSettingsOpen] = useState(false);
  const [showGrid, setShowGrid] = useState(false);
  const [recording, setRecording] = useState(false);
  const [loopMode, setLoopMode] = useState(false);
  const [busy, setBusy] = useState(false);
  const galleryInputRef = useRef<HTMLInputElement>(null);
  const layoutInputRef = useRef<HTMLInputElement>(null);
  const audioInputRef = useRef<HTMLInputElement>(null);
  const cameraVideoRef = useRef<HTMLVideoElement>(null);
  const cameraStreamRef = useRef<MediaStream | null>(null);
  const storyPreviewControllerRef = useRef<AbortController | null>(null);
  const storyPreviewReleaseRef = useRef<(() => void) | null>(null);
  const recorderRef = useRef<MediaRecorder | null>(null);
  const recordHoldTimerRef = useRef<number | null>(null);
  const loopCaptureTimerRef = useRef<number | null>(null);
  const longPressTriggeredRef = useRef(false);
  const recordedChunksRef = useRef<Blob[]>([]);
  const mediaUrlRef = useRef("");
  const mountedRef = useRef(true);
  const autoCameraRequestedRef = useRef(false);
  const filter = effect === "P&B" ? "grayscale(1)" : effect === "Quente" ? "sepia(.35) saturate(1.25)" : effect === "Frio" ? "hue-rotate(12deg) saturate(.85)" : effect === "Contraste" ? "contrast(1.25)" : "none";

  function stopCamera() {
    cameraStreamRef.current?.getTracks().forEach(track => track.stop());
    cameraStreamRef.current = null;
    if (cameraVideoRef.current) cameraVideoRef.current.srcObject = null;
    setCameraActive(false);
  }
  function stopStoryPreviewPlayback() {
    storyPreviewControllerRef.current?.abort();
    storyPreviewControllerRef.current = null;
    storyPreviewReleaseRef.current?.();
    storyPreviewReleaseRef.current = null;
  }
  function requestStoryPreviewPlayback(video: HTMLVideoElement) {
    if (storyPreviewReleaseRef.current) return;
    if (storyPreviewControllerRef.current) { video.pause(); return; }
    const controller = new AbortController();
    storyPreviewControllerRef.current = controller;
    video.pause();
    void acquireMediaSlot(controller.signal).then(slot => {
      if (storyPreviewControllerRef.current === controller) storyPreviewControllerRef.current = null;
      if (!slot) return;
      if (controller.signal.aborted || !video.isConnected || !mountedRef.current) {
        slot();
        return;
      }
      storyPreviewReleaseRef.current = slot;
      void video.play().catch(() => {
        storyPreviewReleaseRef.current?.();
        storyPreviewReleaseRef.current = null;
      });
    });
  }
  function handleStoryPreviewPause() {
    if (storyPreviewControllerRef.current && !storyPreviewReleaseRef.current) return;
    stopStoryPreviewPlayback();
  }
  function setLocalMedia(file: File) {
    if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current);
    const url = URL.createObjectURL(file);
    mediaUrlRef.current = url;
    setMediaUrl(url);
    setMediaType(file.type);
    setMediaFile(file);
    stopCamera();
    setStage("preview");
    setEditorTool(null);
  }
  async function startCamera(requestedFacing: "environment" | "user" = facingMode, requestedQuality: "maximum" | "1080p" | "720p" = cameraQuality) {
    setCameraError("");
    if (!navigator.mediaDevices?.getUserMedia) {
      setCameraError("Este navegador ou contexto não oferece acesso à câmera. Use a galeria para importar uma mídia.");
      return;
    }
    stopCamera();
    try {
      let stream: MediaStream;
      try {
        stream = await getNexoraCameraStream({ facingMode: requestedFacing, audio: true, quality: requestedQuality });
      } catch {
        stream = await getNexoraCameraStream({ facingMode: requestedFacing, audio: false, quality: requestedQuality });
        setCameraError("Microfone indisponível: a câmera funcionará sem áudio.");
      }
      if (!mountedRef.current) {
        stream.getTracks().forEach(track => track.stop());
        return;
      }
      cameraStreamRef.current = stream;
      const negotiated = stream.getVideoTracks()[0]?.getSettings();
      setCameraResolution(negotiated?.width && negotiated?.height ? `${negotiated.width} × ${negotiated.height}` : "Resolução automática");
      setCameraActive(true);
    } catch (error) {
      if (!mountedRef.current) return;
      const name = error instanceof DOMException ? error.name : "";
      setCameraError(name === "NotAllowedError" ? "A permissão da câmera foi negada. Autorize o acesso nas configurações do navegador ou escolha uma mídia da galeria." : name === "NotFoundError" ? "Nenhuma câmera foi encontrada neste dispositivo." : "Não foi possível iniciar a câmera. Verifique as permissões e tente novamente.");
    }
  }
  async function toggleNightMode() {
    const track = cameraStreamRef.current?.getVideoTracks()[0];
    if (!track) { setCameraError("Ative a câmera antes de usar o modo noturno."); return; }
    const capabilities = track.getCapabilities() as MediaTrackCapabilities & { exposureCompensation?: { min: number; max: number; step?: number } };
    const range = capabilities.exposureCompensation;
    if (range) {
      const target = nightMode ? 0 : Math.min(range.max, Math.max(range.min, 1.5));
      try { await track.applyConstraints({ advanced: [{ exposureCompensation: target } as MediaTrackConstraintSet] }); }
      catch { setCameraError("O controle de exposição noturna não é aceito por esta câmera. O modo visual continuará disponível."); }
    } else if (!nightMode) {
      setCameraError("Esta câmera não expõe controle manual de exposição. O modo noturno aplicará apenas um ajuste de visualização.");
    }
    setNightMode(value => !value);
  }
  async function toggleTorch() {
    const track = cameraStreamRef.current?.getVideoTracks()[0];
    if (!track) { setCameraError("Ative a câmera antes de usar o flash."); return; }
    const capabilities = track.getCapabilities() as MediaTrackCapabilities & { torch?: boolean };
    if (!capabilities.torch) { setCameraError("O flash contínuo não é compatível com esta câmera."); return; }
    try {
      await track.applyConstraints({ advanced: [{ torch: !torchEnabled } as MediaTrackConstraintSet] });
      setTorchEnabled(value => !value);
      setCameraError("");
    } catch {
      setCameraError("Não foi possível alterar o flash neste dispositivo.");
    }
  }
  function switchCamera() {
    const next = facingMode === "environment" ? "user" : "environment";
    setFacingMode(next);
    if (cameraActive) void startCamera(next);
  }
  async function createStoryLayout(files: FileList | null) {
    if (!files?.length) return;
    const selected = Array.from(files).filter(file => file.type.startsWith("image/")).slice(0, 4);
    if (selected.length < 2) { setCameraError("Escolha pelo menos duas fotos para montar o Layout."); return; }
    setBusy(true);
    try {
      const images = await Promise.all(selected.map(file => new Promise<HTMLImageElement>((resolve, reject) => {
        const url = URL.createObjectURL(file);
        const image = new Image();
        image.onload = () => { URL.revokeObjectURL(url); resolve(image); };
        image.onerror = () => { URL.revokeObjectURL(url); reject(new Error("Uma das fotos não pôde ser aberta.")); };
        image.src = url;
      })));
      const canvas = document.createElement("canvas");
      canvas.width = 1080;
      canvas.height = 1920;
      const context = canvas.getContext("2d");
      if (!context) throw new Error("Não foi possível preparar a colagem.");
      context.fillStyle = "#050609";
      context.fillRect(0, 0, canvas.width, canvas.height);
      const columns = images.length === 2 ? 1 : 2;
      const rows = Math.ceil(images.length / columns);
      const gap = 10;
      const cellWidth = (canvas.width - gap * (columns + 1)) / columns;
      const cellHeight = (canvas.height - gap * (rows + 1)) / rows;
      images.forEach((image, index) => {
        const x = gap + (index % columns) * (cellWidth + gap);
        const y = gap + Math.floor(index / columns) * (cellHeight + gap);
        const scale = Math.max(cellWidth / image.naturalWidth, cellHeight / image.naturalHeight);
        const width = image.naturalWidth * scale;
        const height = image.naturalHeight * scale;
        context.save();
        context.beginPath();
        context.roundRect(x, y, cellWidth, cellHeight, 18);
        context.clip();
        context.drawImage(image, x + (cellWidth - width) / 2, y + (cellHeight - height) / 2, width, height);
        context.restore();
      });
      const blob = await new Promise<Blob>((resolve, reject) => canvas.toBlob(value => value ? resolve(value) : reject(new Error("Não foi possível gerar o Layout.")), "image/jpeg", .94));
      setLocalMedia(new File([blob], "nexora-story-layout.jpg", { type: "image/jpeg" }));
      setCameraError("");
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "Não foi possível montar o Layout.");
    } finally {
      setBusy(false);
    }
  }

  function toggleRecording() {
    const stream = cameraStreamRef.current;
    if (recording) {
      if (recorderRef.current && recorderRef.current.state !== "inactive") recorderRef.current.stop();
      return;
    }
    if (!stream) { setCameraError("Ative a câmera antes de iniciar a gravação."); return; }
    if (typeof MediaRecorder === "undefined") { setCameraError("Este navegador não oferece gravação de vídeo. Você ainda pode capturar fotos ou importar um vídeo."); return; }
    try {
      const recorder = new MediaRecorder(stream, getNexoraRecorderOptions(stream, ["video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]));
      recordedChunksRef.current = [];
      recorder.ondataavailable = event => { if (event.data.size > 0) recordedChunksRef.current.push(event.data); };
      recorder.onstop = () => {
        const blob = new Blob(recordedChunksRef.current, { type: recorder.mimeType || "video/webm" });
        recordedChunksRef.current = [];
        recorderRef.current = null;
        if (!mountedRef.current) return;
        setRecording(false);
        if (loopCaptureTimerRef.current !== null) window.clearTimeout(loopCaptureTimerRef.current);
        loopCaptureTimerRef.current = null;
        if (blob.size > 0) setLocalMedia(new File([blob], loopMode ? "nexora-story-loop.webm" : "nexora-story-video.webm", { type: blob.type }));
        else setCameraError("A gravação terminou sem gerar um arquivo de vídeo.");
      };
      recorder.onerror = () => { setRecording(false); setCameraError("O navegador encontrou um erro durante a gravação."); };
      recorderRef.current = recorder;
      recorder.start(250);
      if (loopMode) loopCaptureTimerRef.current = window.setTimeout(() => { if (recorder.state !== "inactive") recorder.stop(); }, 1800);
      setRecording(true);
      setCameraError("");
    } catch {
      setCameraError("Não foi possível iniciar a gravação neste dispositivo.");
    }
  }
  function beginRecordHold() {
    if (!cameraActive || recording) return;
    longPressTriggeredRef.current = false;
    recordHoldTimerRef.current = window.setTimeout(() => {
      longPressTriggeredRef.current = true;
      toggleRecording();
    }, 450);
  }
  function endRecordHold() {
    if (recordHoldTimerRef.current !== null) {
      window.clearTimeout(recordHoldTimerRef.current);
      recordHoldTimerRef.current = null;
    }
    if (longPressTriggeredRef.current && recorderRef.current && recorderRef.current.state !== "inactive") {
      recorderRef.current.stop();
    }
  }
  function handleShutterClick() {
    if (longPressTriggeredRef.current) {
      longPressTriggeredRef.current = false;
      return;
    }
    if (!cameraActive) { startCamera(); return; }
    capturePhoto();
  }

  async function capturePhoto(openTextAfter = false) {
    const video = cameraVideoRef.current;
    const stream = cameraStreamRef.current;
    if (!video || !stream || !video.videoWidth || !video.videoHeight) {
      setCameraError("A câmera ainda está iniciando. Aguarde a imagem aparecer e tente novamente.");
      return;
    }
    setBusy(true);
    try {
      if (timerSeconds > 0) {
        for (let remaining = timerSeconds; remaining > 0; remaining -= 1) {
          setCountdown(remaining);
          setCameraError(`Foto em ${remaining}...`);
          await new Promise(resolve => window.setTimeout(resolve, 1000));
        }
      }
      setCountdown(0);
      const blob = await captureNexoraPhoto(video, stream);
      setLocalMedia(new File([blob], "nexora-story.jpg", { type: blob.type || "image/jpeg" }));
      if (openTextAfter) setEditorTool("text");
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "A captura não pôde ser concluída.");
    } finally {
      setCountdown(0);
      setBusy(false);
    }
  }
  function drawStoryOverlays(context: CanvasRenderingContext2D, width: number, height: number) {
    if (caption.trim()) {
      const fontSize = Math.max(22, Math.round(height * 0.045));
      context.save();
      context.font = `800 ${fontSize}px system-ui, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.fillStyle = "#ffffff";
      context.shadowColor = "#000000";
      context.shadowBlur = Math.max(5, fontSize * 0.35);
      const words = caption.trim().split(/\s+/);
      const lines: string[] = [];
      let line = "";
      const maxWidth = width * 0.82;
      for (const word of words) {
        const candidate = line ? line + " " + word : word;
        if (line && context.measureText(candidate).width > maxWidth) {
          lines.push(line);
          line = word;
        } else line = candidate;
      }
      if (line) lines.push(line);
      const lineHeight = fontSize * 1.2;
      const startY = height * 0.48 - ((lines.length - 1) * lineHeight) / 2;
      lines.forEach((item, index) => context.fillText(item, width / 2, startY + index * lineHeight, maxWidth));
      context.restore();
    }
    if (sticker) {
      context.save();
      context.font = `${Math.round(height * 0.12)}px system-ui, sans-serif`;
      context.textAlign = "center";
      context.textBaseline = "middle";
      context.shadowColor = "#000000";
      context.shadowBlur = 12;
      context.fillText(sticker, width / 2, height * 0.32);
      context.restore();
    }
  }

  async function downloadStory(publishToFeed = false) {
    if (!mediaUrl || !mediaFile) { setCameraError("Capture uma foto ou escolha uma mídia antes de continuar."); return; }
    if (busy) return;
    setBusy(true);
    setCameraError("");
    try {
      let output: Blob;
      let filename: string;
      const baseName = mediaFile.name.replace(/\.[^.]+$/, "") || "nexora-story";
      if (mediaType.startsWith("image/")) {
        const image = new Image();
        image.src = mediaUrl;
        await new Promise<void>((resolve, reject) => {
          image.onload = () => resolve();
          image.onerror = () => reject(new Error("Não foi possível abrir a imagem importada."));
        });
        const canvas = document.createElement("canvas");
        canvas.width = image.naturalWidth;
        canvas.height = image.naturalHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Não foi possível preparar a imagem para aplicar o efeito.");
        if (audioUrl) {
          if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream || !window.AudioContext) {
            throw new Error("Este navegador não oferece exportação de Story com música. Remova o áudio ou use outro navegador compatível.");
          }
          const music = new Audio(audioUrl);
          music.loop = true;
          music.volume = 0.85;
          await new Promise<void>(resolve => {
            if (music.readyState >= HTMLMediaElement.HAVE_METADATA) resolve();
            else { music.onloadedmetadata = () => resolve(); music.onerror = () => resolve(); }
          });
          if (music.error) throw new Error("Não foi possível carregar o áudio selecionado.");
          const audioContext = new AudioContext();
          const destination = audioContext.createMediaStreamDestination();
          const musicNode = audioContext.createMediaElementSource(music);
          musicNode.connect(destination);
          const canvasStream = canvas.captureStream(30);
          const stream = new MediaStream([...canvasStream.getVideoTracks(), ...destination.stream.getAudioTracks()]);
            const recorder = new MediaRecorder(stream, getNexoraRecorderOptions(stream, ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]));
          const chunks: Blob[] = [];
          const duration = Number.isFinite(music.duration) && music.duration > 0 ? Math.min(music.duration, 15) : 15;
          output = await new Promise<Blob>(async (resolve, reject) => {
            let frame = 0;
            let timer = 0;
            const cleanup = () => {
              if (frame) cancelAnimationFrame(frame);
              if (timer) window.clearTimeout(timer);
              canvasStream.getTracks().forEach(track => track.stop());
              destination.stream.getTracks().forEach(track => track.stop());
              music.pause();
              musicNode.disconnect();
              if (audioContext.state !== "closed") void audioContext.close();
            };
            recorder.ondataavailable = event => { if (event.data.size) chunks.push(event.data); };
            recorder.onerror = () => { cleanup(); reject(new Error("O navegador encontrou um erro ao criar o Story com música.")); };
            recorder.onstop = () => {
              cleanup();
              const result = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
              if (result.size) resolve(result);
              else reject(new Error("A exportação do Story com música ficou vazia."));
            };
            const draw = () => {
              context.save();
              context.filter = filter;
              context.drawImage(image, 0, 0, canvas.width, canvas.height);
              context.restore();
              drawStoryOverlays(context, canvas.width, canvas.height);
              frame = requestAnimationFrame(draw);
            };
            try {
              await audioContext.resume();
              await music.play();
              recorder.start(250);
              draw();
              timer = window.setTimeout(() => { if (recorder.state !== "inactive") recorder.stop(); }, duration * 1000);
            } catch {
              cleanup();
              reject(new Error("Não foi possível iniciar a música para exportar o Story."));
            }
          });
          filename = baseName + "-com-musica." + (output.type.includes("mp4") ? "mp4" : "webm");
        } else {
          context.save();
          context.filter = filter;
          context.drawImage(image, 0, 0, canvas.width, canvas.height);
          context.restore();
          drawStoryOverlays(context, canvas.width, canvas.height);
          output = await new Promise<Blob>((resolve, reject) => canvas.toBlob(blob => blob ? resolve(blob) : reject(new Error("Não foi possível gerar a imagem com o efeito.")), "image/png"));
          filename = baseName + "-com-efeito.png";
        }
      } else if (mediaType.startsWith("video/")) {
        if (typeof MediaRecorder === "undefined" || !HTMLCanvasElement.prototype.captureStream) {
          throw new Error("Este navegador não oferece exportação de vídeo com filtros. Tente salvar uma foto ou use outro navegador compatível.");
        }
        const video = document.createElement("video");
        video.src = mediaUrl;
        video.playsInline = true;
        video.preload = "auto";
        video.muted = false;
        await new Promise<void>((resolve, reject) => {
          video.onloadedmetadata = () => resolve();
          video.onerror = () => reject(new Error("Não foi possível abrir o vídeo importado."));
        });
        if (!video.videoWidth || !video.videoHeight) throw new Error("O vídeo não possui dimensões válidas para exportação.");
        const canvas = document.createElement("canvas");
        canvas.width = video.videoWidth;
        canvas.height = video.videoHeight;
        const context = canvas.getContext("2d");
        if (!context) throw new Error("Não foi possível preparar o vídeo para aplicar o efeito.");
        const canvasStream = canvas.captureStream(30);
        const capturableVideo = video as HTMLVideoElement & { captureStream?: () => MediaStream; webkitCaptureStream?: () => MediaStream };
        const sourceStream = typeof capturableVideo.captureStream === "function" ? capturableVideo.captureStream() : typeof capturableVideo.webkitCaptureStream === "function" ? capturableVideo.webkitCaptureStream() : null;
        let audioContext: AudioContext | null = null;
        let audioDestination: MediaStreamAudioDestinationNode | null = null;
        let musicElement: HTMLAudioElement | null = null;
        let musicSource: MediaElementAudioSourceNode | null = null;
        let videoAudioSource: MediaElementAudioSourceNode | null = null;
        if (audioUrl) {
          const AudioContextConstructor = window.AudioContext;
          if (!AudioContextConstructor) throw new Error("Este navegador não oferece mixagem de áudio para exportação.");
          audioContext = new AudioContextConstructor();
          audioDestination = audioContext.createMediaStreamDestination();
          videoAudioSource = audioContext.createMediaElementSource(video);
          videoAudioSource.connect(audioDestination);
          musicElement = new Audio(audioUrl);
          musicElement.loop = true;
          musicElement.volume = 0.72;
          musicSource = audioContext.createMediaElementSource(musicElement);
          musicSource.connect(audioDestination);
          await audioContext.resume();
          await musicElement.play();
        }
        const outputStream = new MediaStream([
          ...canvasStream.getVideoTracks(),
          ...(audioDestination?.stream.getAudioTracks() ?? sourceStream?.getAudioTracks() ?? []),
        ]);
        const recorder = new MediaRecorder(outputStream, getNexoraRecorderOptions(outputStream, ["video/mp4;codecs=avc1.42E01E,mp4a.40.2", "video/mp4", "video/webm;codecs=vp9,opus", "video/webm;codecs=vp8,opus", "video/webm"]));
        const chunks: Blob[] = [];
        output = await new Promise<Blob>((resolve, reject) => {
          let stopped = false;
          let settled = false;
          let frame = 0;
          let failure: Error | null = null;
          let loopRepeats = loopMode ? 2 : 0;
          const stopTracks = () => {
            canvasStream.getTracks().forEach(track => track.stop());
            sourceStream?.getTracks().forEach(track => track.stop());
            audioDestination?.stream.getTracks().forEach(track => track.stop());
            musicElement?.pause();
            musicSource?.disconnect();
            videoAudioSource?.disconnect();
            if (audioContext && audioContext.state !== "closed") void audioContext.close();
            video.pause();
          };
          const finish = (error?: Error) => {
            if (error && !failure) failure = error;
            if (stopped) return;
            stopped = true;
            if (frame) cancelAnimationFrame(frame);
            if (recorder.state !== "inactive") {
              try { recorder.stop(); } catch { stopTracks(); }
            } else {
              stopTracks();
              if (!settled) {
                settled = true;
                reject(failure ?? new Error("A gravação não foi iniciada."));
              }
            }
          };
          recorder.ondataavailable = event => { if (event.data.size > 0) chunks.push(event.data); };
          recorder.onerror = () => finish(new Error("O navegador encontrou um erro ao renderizar o vídeo com efeito."));
          recorder.onstop = () => {
            stopTracks();
            if (settled) return;
            settled = true;
            if (failure) { reject(failure); return; }
            const result = new Blob(chunks, { type: recorder.mimeType || "video/webm" });
            if (result.size) resolve(result);
            else reject(new Error("A renderização terminou sem gerar um vídeo."));
          };
          const drawFrame = () => {
            if (video.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA) {
              context.save();
              context.filter = filter;
              context.drawImage(video, 0, 0, canvas.width, canvas.height);
              context.restore();
              drawStoryOverlays(context, canvas.width, canvas.height);
            }
            if (!stopped) frame = requestAnimationFrame(drawFrame);
          };
          video.onended = () => {
            if (loopRepeats > 0) {
              loopRepeats -= 1;
              video.currentTime = 0;
              void video.play().catch(() => finish(new Error("Não foi possível repetir o vídeo no modo Loop.")));
            } else finish();
          };
          video.onerror = () => finish(new Error("A leitura do vídeo foi interrompida."));
          try {
            video.currentTime = 0;
            void video.play().then(() => {
              if (stopped) return;
              try {
                recorder.start(250);
                drawFrame();
              } catch {
                finish(new Error("Este navegador não conseguiu iniciar a gravação do vídeo processado."));
              }
            }).catch(() => finish(new Error("Não foi possível iniciar a renderização deste vídeo neste navegador.")));
          } catch {
            finish(new Error("Não foi possível iniciar a renderização deste vídeo neste navegador."));
          }
        });
        const extension = output.type.includes("mp4") ? "mp4" : "webm";
        filename = baseName + "-com-efeito." + extension;
      } else {
        throw new Error("Este formato de mídia não é compatível com a exportação de efeitos.");
      }
      if (publishToFeed) {
        const exportedFile = new File([output], filename, { type: output.type || mediaType });
        const mediaRef = await saveProfileMedia(exportedFile);
        const resolvedMedia = await resolveProfileMedia(mediaRef);
        if (!resolvedMedia) throw new Error("O Story foi preparado, mas a mídia local não pôde ser recuperada.");
        const createdAt = Date.now();
        const storyCaption = [caption.trim(), sticker].filter(Boolean).join(" · ").slice(0, 180);
        const localStory = {
          name: "Licinhosz.bb",
          own: true,
          image: resolvedMedia,
          mediaType: output.type.startsWith("video/") ? "video" as const : "image" as const,
          caption: storyCaption,
          id: "local-" + createdAt,
          createdAt,
          audience,
        };
        const stored = JSON.parse(localStorage.getItem("nexora-local-stories-v1") || "[]");
        const activeExisting = Array.isArray(stored) ? stored.filter((item: { image?: string; createdAt?: number }) =>
          item && typeof item.image === "string" && isIndexedProfileMedia(item.image) &&
          typeof item.createdAt === "number" && Date.now() - item.createdAt < 24 * 60 * 60 * 1000
        ) : [];
        localStorage.setItem("nexora-local-stories-v1", JSON.stringify([{ ...localStory, image: mediaRef }, ...activeExisting].slice(0, 20)));
        setCameraError("Story publicado no Feed deste dispositivo por 24 horas. A distribuição entre contas e a privacidade por público serão ativadas na integração final.");
        window.setTimeout(() => window.location.assign("/"), 900);
      } else {
        const url = URL.createObjectURL(output);
        const anchor = document.createElement("a");
        anchor.href = url;
        anchor.download = filename;
        anchor.click();
        window.setTimeout(() => URL.revokeObjectURL(url), 60000);
        setCameraError("Arquivo com o efeito aplicado preparado para salvar.");
      }
    } catch (error) {
      setCameraError(error instanceof Error ? error.message : "Não foi possível salvar a mídia com o efeito aplicado.");
    } finally {
      setBusy(false);
    }
  }
  useEffect(() => {
    try {
      const raw = window.sessionStorage.getItem("nexora-story-share-draft-v1");
      if (!raw) {
        if (!autoCameraRequestedRef.current) {
          autoCameraRequestedRef.current = true;
          void startCamera();
        }
        return;
      }
      window.sessionStorage.removeItem("nexora-story-share-draft-v1");
      const payload = JSON.parse(raw) as { title?: string; description?: string; link?: string };
      const escapeXml = (value: string) => value.replace(/[&<>"']/g, character => ({
        "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&apos;",
      }[character] || character));
      const title = escapeXml(String(payload.title || "Uma novidade na Nexora").slice(0, 28));
      const description = escapeXml(String(payload.description || "Confira esta novidade").slice(0, 120));
      const link = escapeXml(String(payload.link || window.location.origin).slice(0, 65));
      const svg = `<svg xmlns="http://www.w3.org/2000/svg" width="1080" height="1920" viewBox="0 0 1080 1920"><defs><linearGradient id="bg" x1="0" y1="0" x2="1" y2="1"><stop stop-color="#071321"/><stop offset=".55" stop-color="#17204a"/><stop offset="1" stop-color="#35143f"/></linearGradient><radialGradient id="glow"><stop stop-color="#35dfff" stop-opacity=".45"/><stop offset="1" stop-color="#35dfff" stop-opacity="0"/></radialGradient></defs><rect width="1080" height="1920" fill="url(#bg)"/><circle cx="850" cy="350" r="520" fill="url(#glow)"/><circle cx="170" cy="1500" r="500" fill="#9a4cff" opacity=".13"/><rect x="76" y="270" width="928" height="1380" rx="58" fill="#0b1223" stroke="#66ddff" stroke-opacity=".5" stroke-width="3"/><text x="130" y="410" fill="#75eaff" font-family="Arial,sans-serif" font-size="42" font-weight="700" letter-spacing="12">NEXORA · VITRINE</text><text x="130" y="700" fill="#ffffff" font-family="Arial,sans-serif" font-size="72" font-weight="800">${title}</text><foreignObject x="130" y="790" width="820" height="420"><div xmlns="http://www.w3.org/1999/xhtml" style="font-family:Arial,sans-serif;color:#d8e5f6;font-size:42px;line-height:1.45;overflow-wrap:anywhere">${description}</div></foreignObject><text x="130" y="1450" fill="#75eaff" font-family="Arial,sans-serif" font-size="32">DESCUBRA · CONECTE · COMPARTILHE</text><text x="130" y="1530" fill="#b7c7dc" font-family="Arial,sans-serif" font-size="26">${link}</text><text x="130" y="1600" fill="#ffffff" font-family="Arial,sans-serif" font-size="34" font-weight="700">NEXORA</text></svg>`;
      setLocalMedia(new File([svg], "nexora-compartilhamento.svg", { type: "image/svg+xml" }));
    } catch {
      setCameraError("Não foi possível preparar o conteúdo compartilhado. Você ainda pode criar um Story normalmente.");
    }
  }, []);

  useEffect(() => {
    if (!cameraActive || !cameraVideoRef.current || !cameraStreamRef.current) return;
    cameraVideoRef.current.srcObject = cameraStreamRef.current;
    cameraVideoRef.current.play().catch(() => setCameraError("A câmera foi ativada, mas a prévia não iniciou. Tente novamente."));
  }, [cameraActive]);
  useEffect(() => {
    if (stage !== "preview" || !mediaType.startsWith("video/")) stopStoryPreviewPlayback();
  }, [stage, mediaType, mediaUrl]);

  useEffect(() => {
    if (!audioFile) { setAudioUrl(""); return; }
    const url = URL.createObjectURL(audioFile);
    setAudioUrl(url);
    return () => URL.revokeObjectURL(url);
  }, [audioFile]);

  useEffect(() => {
    mountedRef.current = true;
    return () => {
      mountedRef.current = false;
      stopStoryPreviewPlayback();
      if (recordHoldTimerRef.current !== null) window.clearTimeout(recordHoldTimerRef.current);
      if (loopCaptureTimerRef.current !== null) window.clearTimeout(loopCaptureTimerRef.current);
      cameraStreamRef.current?.getTracks().forEach(track => track.stop());
      cameraStreamRef.current = null;
      if (mediaUrlRef.current) URL.revokeObjectURL(mediaUrlRef.current);
    };
  }, []);

  return (
    <div className="cs-story-stage">
      <div className={"cs-story-device cs-story-device-" + stage}>
        <input ref={galleryInputRef} className="cs-hidden-file-input" type="file" accept="image/*,video/*" onChange={event => { const file = event.target.files?.[0]; if (file) setLocalMedia(file); event.currentTarget.value = ""; }} /><input ref={layoutInputRef} className="cs-hidden-file-input" type="file" accept="image/*" multiple onChange={event => { void createStoryLayout(event.target.files); event.currentTarget.value = ""; }} />
        {stage === "camera" ? <>
          <div className="cs-story-camera-top">
            <button type="button" aria-label="Fechar câmera" onClick={() => { stopCamera(); window.location.assign("/"); }}>×</button>
            <div>
              <button type="button" aria-label="Alternar flash" aria-pressed={torchEnabled} onClick={() => void toggleTorch()}>ϟ</button>
              <button type="button" className={nightMode ? "is-active" : ""} aria-label="Modo noturno" aria-pressed={nightMode} onClick={() => void toggleNightMode()}>☾</button>
              <button type="button" aria-label="Configurações da câmera" aria-expanded={cameraSettingsOpen} onClick={() => setCameraSettingsOpen(value => !value)}>⚙</button>
            </div>
          </div>
          <div className="cs-story-camera-view">
            {cameraActive ? <video ref={cameraVideoRef} className="cs-story-live-media" autoPlay muted playsInline style={{ filter: nightMode ? `${filter} brightness(1.16) contrast(1.08)` : filter }} /> : (
              <button type="button" className="cs-story-camera-start" onClick={() => void startCamera()}>
                <span>◎</span><b>Ativar câmera</b><small>Permita o acesso para visualizar a câmera em tempo real</small>
              </button>
            )}
            {showGrid && <div className="cs-story-camera-grid" aria-hidden="true"><i/><i/><i/><i/></div>}
            {countdown > 0 && <div className="cs-story-countdown" aria-live="assertive">{countdown}</div>}
            {effectsOpen && <div className="cs-story-effects-panel" role="dialog" aria-label="Efeitos de câmera"><div><b>Efeitos</b><button type="button" onClick={() => setEffectsOpen(false)} aria-label="Fechar efeitos">×</button></div><div className="cs-story-effect-picker">{["Original","P&B","Quente","Frio","Contraste"].map(item => <button type="button" key={item} className={effect === item ? "active" : ""} onClick={() => { setEffect(item); setEffectsOpen(false); }}>{item}</button>)}</div></div>}
            {cameraSettingsOpen && <div className="cs-story-camera-settings"><b>Configurações da câmera</b><small>Qualidade real negociada: {cameraResolution}</small><button type="button" onClick={switchCamera}>Alternar câmera · {facingMode === "environment" ? "Traseira" : "Frontal"}</button><button type="button" aria-pressed={cameraQuality === "maximum"} onClick={() => { setCameraQuality("maximum"); if (cameraActive) void startCamera(facingMode, "maximum"); }}>Máxima disponível</button><button type="button" aria-pressed={cameraQuality === "1080p"} onClick={() => { setCameraQuality("1080p"); if (cameraActive) void startCamera(facingMode, "1080p"); }}>Alta · 1080p</button><button type="button" aria-pressed={cameraQuality === "720p"} onClick={() => { setCameraQuality("720p"); if (cameraActive) void startCamera(facingMode, "720p"); }}>Econômica · 720p</button><button type="button" onClick={() => setShowGrid(value => !value)}>{showGrid ? "Ocultar grade" : "Mostrar grade"}</button><button type="button" onClick={() => void toggleTorch()}>{torchEnabled ? "Desligar flash" : "Ligar flash"}</button><button type="button" onClick={() => setTimerSeconds(value => value === 0 ? 3 : value === 3 ? 5 : 0)}>Temporizador · {timerSeconds === 0 ? "Desligado" : `${timerSeconds}s`}</button><button type="button" onClick={switchCamera}>Trocar câmera</button><button type="button" onClick={() => setCameraSettingsOpen(false)}>Concluir</button></div>}
            <div className="cs-story-vertical-tools">
              <button type="button" aria-label="Capturar e adicionar texto" onClick={() => cameraActive ? void capturePhoto(true) : setCameraError("Ative a câmera para capturar uma foto e adicionar texto.")}>Aa</button>
              <button type="button" className={loopMode ? "is-active" : ""} aria-label="Ativar modo Loop" aria-pressed={loopMode} onClick={() => { setLoopMode(value => !value); setCameraError(loopMode ? "Modo Loop desativado." : "Modo Loop ativado: o próximo vídeo será capturado em um clipe curto e repetido na edição."); }}>∞</button>
              <button type="button" className={showGrid ? "is-active" : ""} aria-label="Grade de enquadramento" aria-pressed={showGrid} onClick={() => setShowGrid(value => !value)}>▦</button>
              <button type="button" aria-label="Layout com múltiplas fotos" onClick={() => layoutInputRef.current?.click()}>▧</button>
            </div>
            <div className="cs-story-camera-hint">{recording ? "GRAVANDO" : loopMode ? "MODO LOOP" : cameraActive ? "CÂMERA ATIVA" : "CÂMERA NEXORA"} · {effect.toUpperCase()}</div>
          </div>
          {cameraError && <p className="cs-story-feedback" role="status">{cameraError}</p>}
          <div className="cs-story-capture-controls">
            <button type="button" className="cs-story-gallery" onClick={() => galleryInputRef.current?.click()} aria-label="Abrir galeria"><span>▧</span></button>
            <button type="button" className={"cs-story-shutter" + (recording ? " is-recording" : "")} onClick={handleShutterClick} onPointerDown={beginRecordHold} onPointerUp={endRecordHold} onPointerLeave={endRecordHold} onPointerCancel={endRecordHold} disabled={busy} aria-label={!cameraActive ? "Ativar câmera" : recording ? "Parar gravação" : "Capturar foto"}><i /></button>
            <button type="button" className={"cs-story-effects" + (effectsOpen ? " is-active" : "")} onClick={() => setEffectsOpen(value => !value)} aria-label="Abrir efeitos" aria-expanded={effectsOpen}><span>✧</span></button>
          </div>
          <div className="cs-story-mode-picker">
            {["POST", "STORY", "REEL", "LIVE"].map(item => <button type="button" key={item} className={mode === item ? "active" : ""} onClick={() => {
              if (item === "LIVE") { stopCamera(); window.location.assign("/creator-studio/live"); return; }
              setMode(item); setCameraError("");
              if (item === "POST" || item === "REEL") { stopCamera(); onOpenEditor(item === "POST" ? "POST" : "REELS"); }
            }}>{item}</button>)}
          </div>
        </> : stage === "preview" ? <>
          <div className="cs-story-edit-top">
            <button type="button" aria-label="Voltar para câmera" onClick={() => { setStage("camera"); setCameraError(""); }}>‹</button>
            <div>
              <button type="button" aria-label="Adicionar texto" onClick={() => setEditorTool("text")}>Aa</button>
              <button type="button" aria-label="Figurinhas" onClick={() => setEditorTool("stickers")}>☻</button>
              <button type="button" aria-label="Efeitos" onClick={() => setEditorTool("effects")}>✣</button>
              <button type="button" aria-label="Música" onClick={() => setEditorTool("music")}>♫</button>
              <button type="button" aria-label="Mais opções" onClick={() => setStage("share")}>•••</button>
            </div>
          </div>
          <div className="cs-story-edit-canvas">
            {mediaUrl ? (mediaType.startsWith("video/") ? <video className="cs-story-edit-media" src={mediaUrl} controls playsInline preload="none" onPlay={event => requestStoryPreviewPlayback(event.currentTarget)} onPause={handleStoryPreviewPause} onEnded={stopStoryPreviewPlayback} style={{ filter }} /> : <img className="cs-story-edit-media" src={mediaUrl} alt="Prévia do Story" style={{ filter }} />) : null}
            {caption && <span className="cs-story-caption-overlay">{caption}</span>}
            {sticker && <span className="cs-story-sticker-overlay">{sticker}</span>}
          </div>
          {editorTool && <div className="cs-story-tool-sheet" role="dialog" aria-label="Ferramentas de edição do Story">
            <div className="cs-story-tool-head"><b>{editorTool === "text" ? "Texto" : editorTool === "stickers" ? "Figurinhas" : editorTool === "effects" ? "Efeitos" : "Música"}</b><button type="button" onClick={() => setEditorTool(null)} aria-label="Fechar ferramenta">×</button></div>
            {editorTool === "text" && <><textarea autoFocus value={caption} onChange={event => setCaption(event.target.value)} placeholder="Digite seu texto..." aria-label="Texto do Story"/><small>O texto aparece sobre a mídia na prévia.</small></>}
            {editorTool === "stickers" && <div className="cs-story-sticker-picker">{["❤️","✨","😂","🔥","🌙","⭐","🦋","💜","☀️","🎉","📍","💫"].map(item => <button type="button" key={item} onClick={() => { setSticker(item); setEditorTool(null); }}>{item}</button>)}<button type="button" onClick={() => { setSticker(""); setEditorTool(null); }}>Remover</button></div>}
            {editorTool === "effects" && <div className="cs-story-effect-picker">{["Original","P&B","Quente","Frio","Contraste"].map(item => <button type="button" key={item} className={effect === item ? "active" : ""} onClick={() => setEffect(item)}>{item}</button>)}</div>}
            {editorTool === "music" && <div className="cs-story-music-picker"><p>Escolha um áudio do seu dispositivo para ouvir como referência.</p><input ref={audioInputRef} type="file" accept="audio/*" onChange={event => setAudioFile(event.target.files?.[0] ?? null)}/>{audioFile && <><b>{audioFile.name}</b>{audioUrl && <audio controls src={audioUrl}/>}</>}<small>O áudio é apenas pré-visualizado nesta etapa; ainda não é incorporado ao arquivo final nem publicado.</small></div>}
            <button type="button" className="cs-story-tool-done" onClick={() => setEditorTool(null)}>Concluir</button>
          </div>}
          {cameraError && <p className="cs-story-feedback" role="status">{cameraError}</p>}
          <div className="cs-story-share-controls">
            <button type="button" className={audience === "Seu Story" ? "selected" : ""} onClick={() => setAudience("Seu Story")}><span>◉</span> Seu Story</button>
            <button type="button" className={audience === "Amigos Próximos" ? "selected close-friends" : "close-friends"} onClick={() => setAudience("Amigos Próximos")}><span>✦</span> Amigos Próximos</button>
            <button type="button" className="cs-story-share-next" onClick={() => { setEditorTool(null); setStage("share"); }} aria-label="Avançar para compartilhar">›</button>
          </div>
          <p className="cs-story-local-note">Prévia local · escolha o público e avance para revisar o compartilhamento.</p>
        </> : <>
          <div className="cs-story-edit-top"><button type="button" aria-label="Voltar à edição" onClick={() => setStage("preview")}>‹</button><b className="cs-story-share-title">Compartilhar Story</b><button type="button" aria-label="Voltar à câmera" onClick={() => { setStage("camera"); setCameraError(""); }}>×</button></div>
          <div className="cs-story-share-summary">
            {mediaUrl && (mediaType.startsWith("video/") ? <video src={mediaUrl} muted playsInline /> : <img src={mediaUrl} alt="Mídia selecionada para o Story"/>)}
            <div><b>Seu Story está pronto para revisão</b><small>{mediaFile?.name ?? "Mídia selecionada"} · {audience}</small></div>
          </div>
          <div className="cs-story-audience-screen"><b>Quem pode ver?</b><button type="button" className={audience === "Seu Story" ? "selected" : ""} onClick={() => setAudience("Seu Story")}><span>◉</span><span><strong>Seu Story</strong><small>Compartilhar com seus seguidores</small></span><i>{audience === "Seu Story" ? "✓" : ""}</i></button><button type="button" className={audience === "Amigos Próximos" ? "selected close-friends" : ""} onClick={() => setAudience("Amigos Próximos")}><span>✦</span><span><strong>Amigos Próximos</strong><small>Compartilhar apenas com sua lista</small></span><i>{audience === "Amigos Próximos" ? "✓" : ""}</i></button></div>
          {cameraError && <p className="cs-story-feedback" role="status">{cameraError}</p>}
          <div className="cs-story-final-actions"><button type="button" onClick={() => setStage("preview")}>Voltar à edição</button><button type="button" onClick={() => void downloadStory(false)} disabled={busy}>{busy ? "Preparando..." : "Salvar mídia"}</button><button type="button" onClick={() => void downloadStory(true)} disabled={busy}>{busy ? "Publicando..." : "Publicar Story"}</button></div>
          <p className="cs-story-local-note">O botão Publicar Story salva o conteúdo no Feed local deste dispositivo por 24 horas. A publicação entre contas e o controle real de audiência entram na integração final.</p>
        </>}
        <div className="cs-story-home-indicator" />
      </div>
    </div>
  );
}
type EditorClip = { id: string; file: File; url: string; start: number; end: number };
type EditorFilter = "Nenhum" | "P&B" | "Quente" | "Frio" | "Contraste";
function MediaEditor({ initialFormat = "REELS" }: { initialFormat?: "POST" | "REELS" }) {
  const [format, setFormat] = useState<"POST" | "REELS">(initialFormat);
  const [clips, setClips] = useState<EditorClip[]>([]);
  const [selectedId, setSelectedId] = useState("");
  const [playhead, setPlayhead] = useState(0);
  const [duration, setDuration] = useState(0);
  const [playing, setPlaying] = useState(false);
  const [filter, setFilter] = useState<EditorFilter>("Nenhum");
  const [overlayText, setOverlayText] = useState("");
  const [volume, setVolume] = useState(1);
  const [speed, setSpeed] = useState(1);
  const [audioFile, setAudioFile] = useState<File | null>(null);
  const [audioUrl, setAudioUrl] = useState("");
  const [notice, setNotice] = useState("Importe fotos ou vídeos para começar.");
  const videoRef = useRef<HTMLVideoElement>(null);
  const objectUrlsRef = useRef<Set<string>>(new Set());
  function createLocalUrl(file: File) {
    const url = URL.createObjectURL(file);
    objectUrlsRef.current.add(url);
    return url;
  }
  useEffect(() => () => {
    objectUrlsRef.current.forEach(url => URL.revokeObjectURL(url));
    objectUrlsRef.current.clear();
  }, []);
  const selected = clips.find(clip => clip.id === selectedId) ?? clips[0];
  useEffect(() => {
    const video = videoRef.current;
    if (!playing || !selected || !selected.file.type.startsWith("video/") || !video) {
      video?.pause();
      return;
    }
    const controller = new AbortController();
    let release: (() => void) | null = null;
    void acquireMediaSlot(controller.signal).then(slot => {
      if (!slot) return;
      if (controller.signal.aborted || videoRef.current !== video || !video.isConnected) {
        slot();
        return;
      }
      release = slot;
      void video.play().catch(() => {
        release?.();
        release = null;
        setPlaying(false);
        setNotice("Não foi possível reproduzir este vídeo.");
      });
    });
    return () => {
      controller.abort();
      video.pause();
      release?.();
      release = null;
    };
  }, [playing, selected?.id, selected?.url]);
  const filterStyle = filter === "P&B" ? "grayscale(1)" : filter === "Quente" ? "sepia(.35) saturate(1.25)" : filter === "Frio" ? "hue-rotate(12deg) saturate(.85)" : filter === "Contraste" ? "contrast(1.3) saturate(1.1)" : "none";
  function importMedia(files: FileList | null) {
    if (!files?.length) return;
    const accepted = Array.from(files).filter(file => file.type.startsWith("image/") || file.type.startsWith("video/"));
    if (!accepted.length) { setNotice("Formato não suportado. Escolha imagens ou vídeos."); return; }
    const added = accepted.map(file => ({ id: crypto.randomUUID(), file, url: createLocalUrl(file), start: 0, end: 0 }));
    setClips(current => [...current, ...added]); setSelectedId(added[0].id); setPlayhead(0);
    setNotice(accepted.length + " arquivo(s) importado(s) localmente. Ainda não foram enviados para a Nexora.");
  }
  function updateClip(id: string, patch: Partial<EditorClip>) { setClips(current => current.map(clip => clip.id === id ? { ...clip, ...patch } : clip)); }
  function removeSelected() { if (!selected) return; const remaining=clips.filter(clip=>clip.id!==selected.id); setClips(remaining); setSelectedId(remaining[0]?.id??""); setPlayhead(0); setPlaying(false); setNotice("Clipe removido da sequência."); }
  function duplicateSelected() { if (!selected) return; const copy={...selected,id:crypto.randomUUID(),url:createLocalUrl(selected.file)}; const index=clips.findIndex(clip=>clip.id===selected.id); setClips(current=>[...current.slice(0,index+1),copy,...current.slice(index+1)]); setNotice("Clipe duplicado na sequência."); }
  function splitSelected() { if (!selected || selected.file.type.startsWith("image/")) { setNotice("A divisão está disponível para vídeos."); return; } const point=Math.max(selected.start+.2,Math.min(playhead,selected.end-.2)); if(point<=selected.start||point>=selected.end){setNotice("Posicione a reprodução no interior do clipe para dividi-lo.");return;} const left={...selected,id:crypto.randomUUID(),end:point}; const right={...selected,id:crypto.randomUUID(),start:point}; const index=clips.findIndex(clip=>clip.id===selected.id); setClips(current=>[...current.slice(0,index),left,right,...current.slice(index+1)]); setSelectedId(right.id); setNotice("Clipe dividido em dois segmentos."); }
  function moveSelected(direction: -1 | 1) { if(!selected)return; const index=clips.findIndex(clip=>clip.id===selected.id), target=index+direction; if(target<0||target>=clips.length)return; const next=[...clips]; [next[index],next[target]]=[next[target],next[index]]; setClips(next); }
  function downloadOriginal() { if(!selected)return; const anchor=document.createElement("a"); anchor.href=selected.url; anchor.download=selected.file.name; anchor.click(); setNotice("Download do arquivo original iniciado. As edições ainda não são renderizadas."); }
  const selectedIsVideo=Boolean(selected?.file.type.startsWith("video/"));
  return <div className="cs-real-editor">
    <div className="cs-real-editor-head"><div><span className="cs-kicker">EDITOR COMPARTILHADO</span><h3>{format==="POST"?"Editar publicação":"Editar Reel"}</h3><p>Um único conjunto de ferramentas para os dois formatos.</p></div><div className="cs-speed-options"><button className={format==="POST"?"active":""} onClick={()=>setFormat("POST")}>POST</button><button className={format==="REELS"?"active":""} onClick={()=>setFormat("REELS")}>REELS</button></div></div>
    <div className="cs-real-editor-grid">
      <section className="cs-real-preview-panel"><div className={"cs-real-preview "+(format==="REELS"?"vertical":"post")}>
        {selected ? (selectedIsVideo ? <video ref={videoRef} key={selected.id} src={selected.url} playsInline style={{filter:filterStyle}} onLoadedMetadata={event=>{const video=event.currentTarget;const end=selected.end||video.duration;setDuration(end-selected.start);updateClip(selected.id,{end});video.currentTime=selected.start;video.volume=volume;video.playbackRate=speed;}} onTimeUpdate={event=>{const video=event.currentTarget;setPlayhead(video.currentTime);if(selected.end&&video.currentTime>=selected.end){video.pause();setPlaying(false);}}}/> : <img src={selected.url} alt={selected.file.name} style={{filter:filterStyle}}/>) : <div className="cs-empty-preview"><span>＋</span><b>Sua prévia aparecerá aqui</b><small>Adicione fotos ou vídeos para começar</small></div>}
        {overlayText&&selected&&<span className="cs-preview-overlay">{overlayText}</span>}</div>
      <div className="cs-real-playbar"><span>{selected?selected.file.name:"Nenhuma mídia selecionada"}</span>{selectedIsVideo&&<><input aria-label="Posição do vídeo" type="range" min={selected?.start??0} max={selected?.end||duration||1} step=".05" value={Math.min(playhead,selected?.end||duration||1)} onChange={event=>{const value=Number(event.target.value);setPlayhead(value);if(videoRef.current)videoRef.current.currentTime=value;}}/><button onClick={()=>{if(!videoRef.current)return;setPlaying(value=>!value);}}>{playing?"Pausar":"Reproduzir"}</button></>}</div>
      <div className="cs-real-timeline-head"><b>Linha do tempo</b><small>{clips.length} clipe(s)</small></div><div className="cs-real-timeline">{clips.map((clip,index)=><button key={clip.id} className={clip.id===selected?.id?"selected":""} onClick={()=>{setSelectedId(clip.id);setPlayhead(clip.start);setPlaying(false);}}><b>{index+1}. {clip.file.name}</b><small>{clip.file.type.startsWith("video/")?"Vídeo":"Imagem"}{clip.end>clip.start?" · "+(clip.end-clip.start).toFixed(1)+"s":""}</small></button>)}</div></section>
      <section className="cs-real-tools-panel"><label className="cs-media-picker">＋ Importar fotos e vídeos<input type="file" accept="image/*,video/*" multiple onChange={event=>importMedia(event.target.files)}/></label>
        <div className="cs-tool-group"><b>Clipe selecionado</b><div className="cs-tool-buttons"><button disabled={!selected} onClick={duplicateSelected}>Duplicar</button><button disabled={!selected||!selectedIsVideo} onClick={splitSelected}>Dividir no cursor</button><button disabled={!selected} onClick={()=>moveSelected(-1)}>Mover ←</button><button disabled={!selected} onClick={()=>moveSelected(1)}>Mover →</button><button disabled={!selected} className="danger" onClick={removeSelected}>Excluir</button></div></div>
        <div className="cs-tool-group"><b>Texto sobre a mídia</b><input className="cs-editor-text-input" value={overlayText} onChange={event=>setOverlayText(event.target.value)} placeholder="Digite o texto da publicação"/></div>
        <div className="cs-tool-group"><b>Filtros de prévia</b><div className="cs-tool-buttons">{(["Nenhum","P&B","Quente","Frio","Contraste"] as EditorFilter[]).map(item=><button key={item} className={filter===item?"active":""} onClick={()=>setFilter(item)}>{item}</button>)}</div></div>
        <div className="cs-tool-group"><label>Volume <strong>{Math.round(volume*100)}%</strong></label><input type="range" min="0" max="1" step=".05" value={volume} onChange={event=>{const value=Number(event.target.value);setVolume(value);if(videoRef.current)videoRef.current.volume=value;}}/></div>
        <div className="cs-tool-group"><label>Velocidade <strong>{speed.toFixed(2)}×</strong></label><input type="range" min=".25" max="2" step=".25" value={speed} onChange={event=>{const value=Number(event.target.value);setSpeed(value);if(videoRef.current)videoRef.current.playbackRate=value;}}/></div>
        <label className="cs-audio-picker">＋ Adicionar faixa de áudio<input type="file" accept="audio/*" onChange={event=>{const file=event.target.files?.[0]??null;setAudioFile(file);setAudioUrl(file?createLocalUrl(file):"");}}/></label>{audioFile&&<div className="cs-audio-file"><b>Áudio selecionado:</b> {audioFile.name}<audio controls src={audioUrl}/></div>}
        <button className="cs-export-original" disabled={!selected} onClick={downloadOriginal}>Baixar arquivo original selecionado</button><p className="cs-editor-notice" role="status">{notice}</p><small className="cs-editor-disclaimer">A edição e a prévia são locais. Renderização final, salvamento e publicação exigem integração de mídia e servidor.</small></section>
    </div></div>;
}
function MiniChart({ title, value, kind = "line" }: { title: string; value: string; kind?: "line" | "bars" }) {
  return <div className="cs-chart-card"><div className="cs-chart-head"><span>{title}</span><b>{value}</b></div>{kind === "line" ? <svg viewBox="0 0 300 90" role="img" aria-label={title}><path d="M0 72 C20 64 24 48 42 55 S70 22 90 40 S120 18 142 36 S170 49 190 26 S220 42 240 18 S275 28 300 8" fill="none" stroke="url(#cs-line)" strokeWidth="3"/><defs><linearGradient id="cs-line"><stop stopColor="#39d9ff"/><stop offset="1" stopColor="#a56bff"/></linearGradient></defs><path d="M0 72 C20 64 24 48 42 55 S70 22 90 40 S120 18 142 36 S170 49 190 26 S220 42 240 18 S275 28 300 8 L300 90 L0 90Z" fill="url(#cs-fill)" opacity=".18"/><defs><linearGradient id="cs-fill" x2="0" y2="1"><stop stopColor="#6e75ff"/><stop offset="1" stopColor="#6e75ff" stopOpacity="0"/></linearGradient></defs></svg> : <div className="cs-bars">{Array.from({length:18},(_,i)=><i key={i} style={{height:(20+((i*17)%63))+"%"}} />)}</div>}</div>;
}

function InsightsStudio() {
  const [period, setPeriod] = useState("7 dias");
  return <div className="cs-dashboard">
    <div className="cs-dashboard-heading"><div><span className="cs-kicker">CREATOR ANALYTICS</span><h3>Visão geral</h3><p>Indicadores demonstrativos de interface</p></div><select value={period} onChange={e=>setPeriod(e.target.value)}><option>7 dias</option><option>30 dias</option><option>90 dias</option></select></div>
    <div className="cs-metric-grid">{metricsByPeriod[period].map(m=><div className="cs-metric" key={m.label}><span>{m.label}</span><b>{m.value}</b><small>{m.change} <em>vs. período anterior</em></small></div>)}</div>
    <div className="cs-insights-grid"><MiniChart title="Retenção de audiência" value={period==="7 dias"?"68%":period==="30 dias"?"71%":"74%"} /><MiniChart title="Visualizações no período" value={metricsByPeriod[period][0].value} kind="bars" /><MiniChart title="Engajamento por conteúdo" value={metricsByPeriod[period][1].value} /><MiniChart title="Origem do tráfego" value={period==="7 dias"?"Distribuição semanal":period==="30 dias"?"Distribuição mensal":"Distribuição trimestral"} kind="bars" /></div>
    <div className="cs-audience-row"><div><span className="cs-kicker">AUDIÊNCIA · DADOS DE EXEMPLO</span><h4>Conheça quem acompanha seu conteúdo</h4><p>Localização, atividade e evolução do público.</p></div><div className="cs-donut"><span>{period==="7 dias"?"72%":period==="30 dias"?"76%":"79%"}<small>atividade</small></span></div></div>
  </div>;
}

type ScheduledDraft = { id: string; date: string; time: string; format: string; caption: string; mediaName: string };
function CalendarStudio() {
  const today = new Date();
  const toDateKey = (date: Date) => [date.getFullYear(), String(date.getMonth()+1).padStart(2,"0"), String(date.getDate()).padStart(2,"0")].join("-");
  const [monthKey, setMonthKey] = useState(toDateKey(new Date(today.getFullYear(), today.getMonth(), 1)).slice(0,7));
  const [selectedDate, setSelectedDate] = useState(toDateKey(today));
  const [caption, setCaption] = useState("");
  const [time, setTime] = useState("18:00");
  const [format, setFormat] = useState("POST");
  const [media, setMedia] = useState<File | null>(null);
  const [drafts, setDrafts] = useState<ScheduledDraft[]>([]);
  const [draftsHydrated, setDraftsHydrated] = useState(false);
  const [notice, setNotice] = useState("Os agendamentos ficam nesta sessão do navegador; não serão publicados automaticamente.");
  const [showAll, setShowAll] = useState(false);
  const [mediaPreview, setMediaPreview] = useState("");
  const [mediaPreviewType, setMediaPreviewType] = useState("");
  const mediaPreviewRef = useRef("");
  const [mediaInputKey, setMediaInputKey] = useState(0);
  const [yearText, monthText] = monthKey.split("-").map(Number);
  const firstDay = new Date(yearText, monthText - 1, 1).getDay();
  const daysInMonth = new Date(yearText, monthText, 0).getDate();
  const monthLabel = new Date(yearText, monthText - 1, 1).toLocaleDateString("pt-BR", { month: "long", year: "numeric" });
  const calendarCells = Array.from({length:firstDay+daysInMonth},(_,index)=>index<firstDay?0:index-firstDay+1);
  const selectedDrafts = drafts.filter(item=>item.date===selectedDate).sort((x,y)=>x.time.localeCompare(y.time));
  const visibleDrafts = showAll ? [...drafts].sort((x,y)=>(x.date+x.time).localeCompare(y.date+y.time)) : selectedDrafts;
  useEffect(() => {
    try {
      const saved = window.localStorage.getItem("nexora-creator-calendar-v1");
      if (saved) {
        const parsed = JSON.parse(saved) as ScheduledDraft[];
        if (Array.isArray(parsed)) setDrafts(parsed.filter(item => item && typeof item.id === "string" && typeof item.date === "string" && typeof item.time === "string"));
      }
    } catch {
      setNotice("Não foi possível recuperar os rascunhos locais salvos neste navegador.");
    } finally {
      setDraftsHydrated(true);
    }
  }, []);
  useEffect(() => {
    if (!draftsHydrated) return;
    try {
      window.localStorage.setItem("nexora-creator-calendar-v1", JSON.stringify(drafts));
    } catch {
      setNotice("O armazenamento do navegador está indisponível ou cheio; os rascunhos podem não persistir.");
    }
  }, [drafts, draftsHydrated]);
  useEffect(() => () => {
    if (mediaPreviewRef.current) URL.revokeObjectURL(mediaPreviewRef.current);
  }, []);
  function changeMonth(offset:number) {
    const next=new Date(yearText,monthText-1+offset,1);
    const key=toDateKey(next).slice(0,7);
    setMonthKey(key);
    const nextDate=toDateKey(new Date(next.getFullYear(),next.getMonth(),1));
    setSelectedDate(nextDate);
  }
  function addDraft(event:FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if(!caption.trim()&&!media){setNotice("Adicione uma legenda ou selecione um arquivo de mídia antes de salvar.");return;}
    if(!selectedDate||!time){setNotice("Escolha uma data e um horário válidos.");return;}
    setDrafts(current=>[...current,{id:crypto.randomUUID(),date:selectedDate,time,format,caption:caption.trim(),mediaName:media?.name??""}]);
    setNotice("Rascunho adicionado ao calendário local. Nenhuma publicação foi enviada.");
    setCaption("");
    setMedia(null);
    if (mediaPreviewRef.current) URL.revokeObjectURL(mediaPreviewRef.current);
    mediaPreviewRef.current = "";
    setMediaPreview("");
    setMediaPreviewType("");
    setMediaInputKey(value=>value+1);
  }
  function removeDraft(id:string) {
    setDrafts(current=>current.filter(item=>item.id!==id));
    setNotice("Agendamento removido do calendário local.");
  }
  function selectDay(day:number) {
    const date=new Date(yearText,monthText-1,day);
    setSelectedDate(toDateKey(date));
    setShowAll(false);
  }
  return <div className="cs-calendar-grid">
    <div className="cs-calendar-panel">
      <div className="cs-calendar-head">
        <div><span className="cs-kicker">PLANEJAMENTO</span><h3>Calendário editorial</h3></div>
        <div className="cs-month-controls"><button type="button" onClick={()=>changeMonth(-1)} aria-label="Mês anterior">‹</button><b>{monthLabel}</b><button type="button" onClick={()=>changeMonth(1)} aria-label="Próximo mês">›</button></div>
      </div>
      <div className="cs-calendar-days">{["D","S","T","Q","Q","S","S"].map((x,i)=><span key={i}>{x}</span>)}{calendarCells.map((day,index)=>day===0?<i key={"blank-"+index}/>:<button type="button" key={day} className={selectedDate===toDateKey(new Date(yearText,monthText-1,day))?"selected":""} onClick={()=>selectDay(day)}>{day}{drafts.some(item=>item.date===toDateKey(new Date(yearText,monthText-1,day)))&&<i/>}</button>)}</div>
      <div className="cs-schedule-list">
        <div className="cs-schedule-list-head"><b>{new Date(selectedDate+"T12:00:00").toLocaleDateString("pt-BR",{day:"numeric",month:"long",year:"numeric"})}</b><button type="button" onClick={()=>setShowAll(value=>!value)}>{showAll?"Ver dia":"Ver todos"}</button></div>
        {visibleDrafts.length===0?<p className="cs-empty-schedule">Nenhum rascunho neste período.</p>:visibleDrafts.map(item=><div className="cs-scheduled-item" key={item.id}><div><b>{item.time} · {item.format}</b><p>{item.caption||item.mediaName||"Publicação sem legenda"}</p>{item.mediaName&&<small>Arquivo: {item.mediaName}</small>}{showAll&&<small>{new Date(item.date+"T12:00:00").toLocaleDateString("pt-BR")}</small>}</div><button type="button" onClick={()=>removeDraft(item.id)} aria-label="Excluir agendamento">×</button></div>)}
      </div>
    </div>
    <form className="cs-compose-panel" onSubmit={addDraft}>
      <span className="cs-kicker">NOVA PUBLICAÇÃO</span><h3>Criar rascunho e planejar</h3>
      <label className="cs-calendar-field">Data<input type="date" value={selectedDate} onChange={event=>{setSelectedDate(event.target.value);setMonthKey(event.target.value.slice(0,7));setShowAll(false);}} required/></label>
      <label className="cs-calendar-field">Horário<input type="time" value={time} onChange={event=>setTime(event.target.value)} required/></label>
      <label className="cs-calendar-field">Formato<select value={format} onChange={event=>setFormat(event.target.value)}><option>POST</option><option>REELS</option><option>STORY</option></select></label>
      <label className="cs-upload-box cs-calendar-upload">＋<span>{media?media.name:"Adicionar foto ou vídeo"}</span><input key={mediaInputKey} type="file" accept="image/*,video/*" onChange={event=>{const file=event.target.files?.[0]??null;setMedia(file);if(mediaPreviewRef.current)URL.revokeObjectURL(mediaPreviewRef.current);const url=file?URL.createObjectURL(file):"";mediaPreviewRef.current=url;setMediaPreview(url);setMediaPreviewType(file?.type??"");}}/></label>
      {mediaPreview&&<div className="cs-calendar-media-preview">{mediaPreviewType.startsWith("video/")?<video src={mediaPreview} controls/>:<img src={mediaPreview} alt="Mídia selecionada para o rascunho"/>}<button type="button" onClick={()=>{setMedia(null);if(mediaPreviewRef.current)URL.revokeObjectURL(mediaPreviewRef.current);mediaPreviewRef.current="";setMediaPreview("");setMediaPreviewType("");setMediaInputKey(value=>value+1);}}>Remover mídia</button></div>}
      <textarea value={caption} onChange={event=>setCaption(event.target.value)} placeholder="Adicione uma legenda ou observações..." />
      <button className="cs-primary-action" type="submit">Salvar no calendário</button>
      <p className="cs-calendar-notice" role="status">{notice}</p>
      <small className="cs-editor-disclaimer">Planejamento local desta sessão. A publicação automática e a sincronização entre dispositivos ainda não estão conectadas.</small>
    </form>
  </div>;
}
function CommentsStudio() {
  const [comment,setComment]=useState("");
  const [replyTo,setReplyTo]=useState("");
  const [liked,setLiked]=useState<string[]>([]);
  const [items,setItems]=useState(["True fashion begins with the confidence to wear your vision.","When you wear love unapologetically, you’re already winning at style.","Sharp, sleek, and just the right shade of iconic."]);
  function submitComment(event: FormEvent<HTMLFormElement>) { event.preventDefault(); if(!comment.trim())return; const text=(replyTo?"↳ Resposta para "+replyTo+": ":"")+comment.trim(); setItems(current=>[...current,text]); setComment(""); setReplyTo(""); }
  return <div className="cs-comments-layout"><div className="cs-comment-content"><div className="cs-comment-art">N<span>CONTEÚDO</span></div></div><div className="cs-comments-sheet"><div className="cs-sheet-handle"/><h3>Comentários <small>{items.length}</small></h3><div className="cs-comment-list">{items.map((x,i)=>{const id=String(i);const author=["Ava Monroe","John Brooks","Zoey Hart","Mia Cruz"][i%4];const isLiked=liked.includes(id);return <div className="cs-comment" key={id}><div className="cs-avatar">{["A","J","Z","N"][i%4]}</div><div><b>{author}</b><p>{x}</p><small><button type="button" onClick={()=>{setReplyTo(author);setComment("@"+author+" ");}}>Responder</button>　<button type="button" className={isLiked?"liked":""} onClick={()=>setLiked(current=>isLiked?current.filter(value=>value!==id):[...current,id])}>{isLiked?"Curtido":"Curtir"}</button></small></div><button type="button" aria-label={isLiked?"Remover curtida":"Curtir comentário"} className={isLiked?"liked":""} onClick={()=>setLiked(current=>isLiked?current.filter(value=>value!==id):[...current,id])}>{isLiked?"♥":"♡"}</button></div>;})}</div><form onSubmit={submitComment}><span>↗</span><input value={comment} onChange={e=>setComment(e.target.value)} placeholder={replyTo?"Responder a "+replyTo:"Adicione um comentário..."} aria-label="Novo comentário ou resposta"/><button type="submit" disabled={!comment.trim()}>➤</button></form><small className="cs-comment-local-note">Interações demonstrativas nesta sessão; ainda não sincronizadas com a conta.</small></div></div>;
}
export default function CreatorStudioPage() {
  const [active, setActive] = useState<StudioSection>("story");
  useEffect(() => {
    const requested = new URLSearchParams(window.location.search).get("section");
    const allowed: StudioSection[] = ["story"];
    if (requested && allowed.includes(requested as StudioSection)) setActive(requested as StudioSection);
  }, []);
  const title = useMemo(() => sections.find(s=>s.id===active)?.label ?? "Creator Studio",[active]);
  return <main className={"cs-app" + (active === "story" ? " cs-app-story" : "")}>
    <header className="cs-header"><a className="cs-brand" href="/"><span>N</span>NEXORA <i>CREATOR</i></a><div className="cs-header-actions"><span className="cs-status"><i/> Ambiente independente</span><button className="cs-profile">L</button></div></header>
    <div className="cs-shell"><aside className="cs-sidebar"><div className="cs-side-label">ESTÚDIO</div>{sections.map(s=><button key={s.id} className={active===s.id?"active":""} onClick={()=>setActive(s.id)}><span>{s.icon}</span>{s.label}</button>)}<div className="cs-side-foot"><span>WORKSPACE</span><b>Nexora Creator</b><small>Prévia independente</small></div></aside><section className="cs-main"><div className="cs-page-heading"><div><span className="cs-kicker">NEXORA / CREATOR STUDIO</span><h1>{title}</h1></div><span className="cs-demo-badge">AMBIENTE DE PRÉVIA</span></div>{active==="story"&&<StoryStudio onOpenEditor={format => { if (format === "REELS") { window.location.assign("/creator-studio/reels"); return; } setActive("post"); }} />}{active==="post"&&<div className="cs-empty-state"><h2>Novo estúdio de publicações</h2><p>A criação antiga foi retirada deste fluxo. A nova experiência será planejada separadamente.</p></div>}{active==="reels"&&<div className="cs-empty-state"><h2>Nexora Reels Studio</h2><p>A nova Central de Criação está disponível.</p><a href="/creator-studio/reels">Abrir Central de Criação</a></div>}{active==="insights"&&<InsightsStudio/>}{active==="calendar"&&<CalendarStudio/>}{active==="comments"&&<CommentsStudio/>}</section></div>
  </main>;
}
