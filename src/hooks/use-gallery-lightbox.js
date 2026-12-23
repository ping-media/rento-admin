import { useCallback, useEffect, useRef } from "react";
import PhotoSwipeLightbox from "photoswipe/lightbox";
import "photoswipe/style.css";

export const useGalleryLightbox = () => {
  const lightboxRef = useRef(null);

  useEffect(() => {
    const lightbox = new PhotoSwipeLightbox({
      pswpModule: () => import("photoswipe"),
      showHideAnimationType: "fade",
    });
    lightbox.init();
    lightboxRef.current = lightbox;

    return () => {
      lightbox.destroy();
      lightboxRef.current = null;
    };
  }, []);

  // use as onClickCapture on the gallery wrapper
  return useCallback((event) => {
    const link = event.target.closest("a");
    if (!link || event.ctrlKey || event.metaKey || event.shiftKey) return;

    // stop PhotoView's own one-image lightbox
    event.preventDefault();
    event.stopPropagation();

    const links = Array.from(event.currentTarget.querySelectorAll("a"));
    const slides = links.map((a) => {
      const img = a.querySelector("img");
      return {
        src: a.href,
        width: img?.naturalWidth,
        height: img?.naturalHeight,
        alt: img?.alt,
      };
    });

    lightboxRef.current?.loadAndOpen(links.indexOf(link), slides);
  }, []);
};
