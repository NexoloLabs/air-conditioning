"use client";

import { useEffect } from "react";

/** Enhance the static render only. Neither the form nor navigation depends on this controller. */
export function Motion() {
  useEffect(() => {
    const vane = document.querySelector<HTMLElement>(".indoor .vane");
    const indoor = document.querySelector<HTMLImageElement>(".indoor img");
    const diagram = document.querySelector<HTMLElement>("#installation .cutaway");
    const pipe = diagram?.querySelector<SVGGElement>(".draw");
    const request = document.querySelector<HTMLDialogElement>("#request");
    const reduce = matchMedia("(prefers-reduced-motion: reduce)");
    const desktop = matchMedia("(min-width: 761px) and (hover: hover) and (pointer: fine)");
    const scope = new AbortController();
    const { signal } = scope;
    const passive = { signal, passive: true };

    let frame = 0;
    let opening: Animation | undefined;
    let entered = false;
    let pointer = "";
    let suspended = false;
    let inside = true;
    const canDraw = () => !suspended && !document.hidden && !reduce.matches &&
      desktop.matches && pointer !== "touch";

    const finishEntrance = () => {
      entered = true;
      vane?.removeAttribute("data-waiting");
      opening?.cancel();
      opening = undefined;
    };

    // There is one hinge and one active surface. Keep the shadow on that same surface.
    async function openOnce() {
      if (!indoor || !vane || reduce.matches || document.hidden ||
          location.hash || window.scrollY > 4 || !vane.animate) {
        finishEntrance();
        return;
      }
      const selected = indoor.currentSrc || indoor.src;
      try {
        await indoor.decode();
      } catch {
        if (!signal.aborted) finishEntrance();
        return;
      }
      if (signal.aborted || entered) return;
      if (selected !== (indoor.currentSrc || indoor.src) || !indoor.naturalWidth ||
          document.hidden || request?.open || window.scrollY > 4 || reduce.matches ||
          indoor.getBoundingClientRect().top >= window.innerHeight) {
        finishEntrance();
        return;
      }
      entered = true;
      vane.removeAttribute("data-waiting");
      try {
        opening = vane.animate([
          { transform: "rotateZ(-2.25deg) rotateX(-3deg)", filter: "drop-shadow(0 1px 1px #0001) brightness(.98)" },
          { transform: "rotateZ(-2.25deg) rotateX(-43deg)", filter: "drop-shadow(0 4px 4px #0004) brightness(1.04)", offset: .58 },
          { transform: "rotateZ(-2.25deg) rotateX(-69deg)", filter: "drop-shadow(0 3px 4px #0003) brightness(1)" }
        ], { duration: desktop.matches ? 1210 : 850, delay: 95, easing: "cubic-bezier(.36,.03,.18,1)", fill: "backwards" });
        opening.onfinish = () => { opening = undefined; };
      } catch {
        finishEntrance();
      }
    }

    // Scrub the actual visible part of the pipe. Both ends run behind the housings.
    function draw() {
      frame = 0;
      if (!diagram || !pipe || !inside || signal.aborted) return;
      if (!canDraw()) {
        pipe.style.removeProperty("--undrawn");
        return;
      }
      const bounds = diagram.getBoundingClientRect();
      const screen = window.innerHeight;
      const axis = bounds.top + .60 * bounds.height;
      const t = (screen * .84 - axis) / (screen * .38);
      const reveal = t <= 0 ? 0 : t >= 1 ? 1 : .15 + .74 * t;
      pipe.style.setProperty("--undrawn", (1 - reveal).toFixed(4));
    }
    const queue = () => {
      if (inside && !frame && !signal.aborted && canDraw()) frame = requestAnimationFrame(draw);
    };
    const mode = () => {
      if (!canDraw() || pointer !== "mouse") document.body.removeAttribute("data-mouse");
      else document.body.setAttribute("data-mouse", "");
      if (!canDraw()) pipe?.style.removeProperty("--undrawn");
      else queue();
    };
    const onInput = (event: PointerEvent) => {
      if (pointer === event.pointerType) return;
      pointer = event.pointerType;
      mode();
    };
    const clearPointer = () => {
      pointer = "";
      document.body.removeAttribute("data-mouse");
    };
    const restore = () => {
      suspended = document.hidden;
      if (suspended) {
        if (frame) cancelAnimationFrame(frame);
        frame = 0;
        clearPointer();
        finishEntrance();
      } else mode();
    };
    const profileChanged = () => {
      clearPointer();
      finishEntrance();
      mode();
    };

    window.addEventListener("pointerover", onInput, passive);
    window.addEventListener("pointerdown", onInput, passive);
    window.addEventListener("pointermove", onInput, passive);
    window.addEventListener("pointerout", e => { if (!e.relatedTarget) clearPointer(); }, passive);
    window.addEventListener("blur", clearPointer, passive);
    window.addEventListener("scroll", queue, passive);
    window.addEventListener("resize", queue, passive);
    window.addEventListener("hashchange", queue, passive);
    window.addEventListener("pagehide", () => { suspended = true; finishEntrance(); clearPointer(); }, passive);
    window.addEventListener("pageshow", restore, passive);
    document.addEventListener("visibilitychange", restore, passive);
    request?.addEventListener("toggle", () => { if (request.open) finishEntrance(); else queue(); }, passive);
    reduce.addEventListener("change", profileChanged, passive);
    desktop.addEventListener("change", profileChanged, passive);

    const observer = diagram && typeof IntersectionObserver !== "undefined"
      ? new IntersectionObserver(([entry]) => { inside = entry.isIntersecting; queue(); }, { rootMargin: "160px 0px" })
      : null;
    const sizes = diagram && typeof ResizeObserver !== "undefined" ? new ResizeObserver(queue) : null;
    if (diagram) {
      observer?.observe(diagram);
      sizes?.observe(diagram);
      diagram.addEventListener("load", queue, { capture: true, signal });
    }
    void document.fonts.ready.then(queue);
    void openOnce();
    draw();

    return () => {
      scope.abort();
      observer?.disconnect();
      sizes?.disconnect();
      if (frame) cancelAnimationFrame(frame);
      finishEntrance();
      clearPointer();
      pipe?.style.removeProperty("--undrawn");
    };
  }, []);
  return null;
}
