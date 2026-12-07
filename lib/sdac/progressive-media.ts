type NetworkHints = Navigator & {
  connection?: { saveData?: boolean; effectiveType?: string };
};

type ProgressiveMediaOptions = {
  rootMargin?: string;
  constrainedRootMargin?: string;
  selector?: string;
};

/**
 * Prepares only media close to the viewport. The browser remains responsible
 * for downloading/decoding; SDAC merely raises priority for the next content
 * and avoids eagerly fetching the whole feed.
 */
export function observeProgressiveMedia(
  root: ParentNode,
  options: ProgressiveMediaOptions = {},
): () => void {
  if (typeof IntersectionObserver === "undefined") return () => undefined;

  const network = typeof navigator === "undefined" ? null : navigator as NetworkHints;
  const constrained = network?.connection?.saveData === true
    || network?.connection?.effectiveType === "slow-2g"
    || network?.connection?.effectiveType === "2g"
    || network?.connection?.effectiveType === "3g";

  const observer = new IntersectionObserver((entries) => {
    for (const entry of entries) {
      const media = entry.target;
      if (entry.isIntersecting) {
        if (media instanceof HTMLImageElement) {
          // Promote just-in-time images without competing with the visible post.
          media.loading = "eager";
          media.fetchPriority = "low";
          void media.decode().catch(() => undefined);
        } else if (media instanceof HTMLVideoElement && !constrained) {
          // Metadata is enough to prepare the next video; playback stays under
          // the shared SDAC media scheduler.
          if (media.preload === "none") media.preload = "metadata";
        }
      } else if (media instanceof HTMLVideoElement && media.paused) {
        // Release speculative network work once a video is well outside view.
        media.preload = "none";
      }
    }
  }, {
    root: null,
    rootMargin: constrained
      ? options.constrainedRootMargin ?? "420px 0px"
      : options.rootMargin ?? "1100px 0px",
    threshold: 0.01,
  });

  const media = root.querySelectorAll(options.selector ?? "img.post-image, video.nx-post-video");
  media.forEach((element) => observer.observe(element));

  return () => observer.disconnect();
}
