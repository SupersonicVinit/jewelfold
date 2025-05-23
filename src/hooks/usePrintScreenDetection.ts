
import { useEffect, useRef } from "react";
import { toast } from "sonner";

// Custom hook: Detect Print Screen on desktop, show warning & blur for 2s
export function usePrintScreenDetection({
  onDetected,
  blurPage = false
}: {
  onDetected?: () => void;
  blurPage?: boolean;
} = {}) {
  const blurTimeout = useRef<number | null>(null);

  useEffect(() => {
    function keyListener(e: KeyboardEvent) {
      // Only listen for desktop Print Screen
      if (e.code === "PrintScreen" || e.key === "PrintScreen") {
        toast.warning("Screenshots are not allowed on this protected page.");
        if (onDetected) onDetected();
        if (blurPage) {
          document.body.classList.add("screenshot-blur");
          blurTimeout.current = window.setTimeout(() => {
            document.body.classList.remove("screenshot-blur");
          }, 1800);
        }
      }
    }
    window.addEventListener("keydown", keyListener);
    return () => {
      window.removeEventListener("keydown", keyListener);
      if (blurTimeout.current) {
        document.body.classList.remove("screenshot-blur");
        clearTimeout(blurTimeout.current);
      }
    };
  }, [onDetected, blurPage]);
}
