import { useCallback, useLayoutEffect, useRef, useState } from "react";
import { X } from "lucide-react";
import { createPortal } from "react-dom";

function getPosition(anchor, width, cardHeight) {
  const rect = anchor.getBoundingClientRect();
  const margin = 12;
  const gap = 10;
  const viewportWidth = document.documentElement.clientWidth || window.innerWidth;
  const safeWidth = Math.min(width, Math.max(0, viewportWidth - margin * 2));
  const maxLeft = Math.max(margin, viewportWidth - safeWidth - margin);
  const left = Math.min(Math.max(margin, rect.left), maxLeft);
  const safeHeight = Math.min(cardHeight, window.innerHeight - margin * 2);
  const belowSpace = window.innerHeight - rect.bottom - gap - margin;
  const aboveSpace = rect.top - gap - margin;
  const placeAbove = belowSpace < safeHeight && aboveSpace > belowSpace;
  const availableSpace = Math.max(0, placeAbove ? aboveSpace : belowSpace);
  const maxHeight = Math.min(window.innerHeight - margin * 2, availableSpace);
  const visibleHeight = Math.min(safeHeight, maxHeight);
  const top = placeAbove
    ? rect.top - gap - visibleHeight
    : Math.min(rect.bottom + gap, window.innerHeight - visibleHeight - margin);

  return {
    top: Math.max(margin, top),
    left,
    maxHeight,
    width: safeWidth,
  };
}

function isSamePosition(a, b) {
  return a &&
    Math.round(a.top) === Math.round(b.top) &&
    Math.round(a.left) === Math.round(b.left) &&
    Math.round(a.width) === Math.round(b.width) &&
    Math.round(a.maxHeight) === Math.round(b.maxHeight);
}

export function HoverCardTrigger({
  anchorRef,
  children,
  className,
  onActivate,
  onClick,
  onDismiss,
  role = "button",
  tabIndex = 0,
  triggerProps = {},
}) {
  return (
    <span
      ref={anchorRef}
      className={className}
      onClick={onClick ?? ((event) => {
        event.preventDefault();
        event.stopPropagation();
        onActivate?.(event);
      })}
      onKeyDown={(event) => {
        if (event.target !== event.currentTarget) return;
        if (event.key === "Escape") onDismiss?.(event);
        if (event.key === "Enter" || event.key === " ") {
          event.preventDefault();
          event.stopPropagation();
          onActivate?.(event);
        }
      }}
      {...triggerProps}
      {...(role ? { role, tabIndex } : {})}
    >
      {children}
    </span>
  );
}

export function HoverCardCloseButton({ onClose }) {
  return (
    <button
      type="button"
      className="ui-compact-action hover-card-close"
      aria-label="닫기"
      onClick={(event) => {
        event.preventDefault();
        event.stopPropagation();
        onClose();
      }}
    >
      <X size={17} aria-hidden="true" />
    </button>
  );
}

export default function HoverPortal({
  anchorRef,
  open,
  className,
  children,
  width = 360,
  estimatedHeight = 280,
  portalRef,
}) {
  const [position, setPosition] = useState(null);
  const cardRef = useRef(null);
  const setCardNode = useCallback((node) => {
    cardRef.current = node;
    if (!portalRef) return;
    if (typeof portalRef === "function") portalRef(node);
    else portalRef.current = node;
  }, [portalRef]);

  useLayoutEffect(() => {
    if (!open || typeof document === "undefined") {
      setPosition(null);
      return undefined;
    }

    const update = () => {
      if (!anchorRef.current) {
        setPosition(null);
        return;
      }
      const measuredHeight = cardRef.current?.getBoundingClientRect().height || estimatedHeight;
      const nextPosition = getPosition(anchorRef.current, width, measuredHeight);
      setPosition((current) => (isSamePosition(current, nextPosition) ? current : nextPosition));
    };

    update();
    const frameId = window.requestAnimationFrame(update);
    window.addEventListener("resize", update);
    window.addEventListener("scroll", update, true);

    return () => {
      window.cancelAnimationFrame(frameId);
      window.removeEventListener("resize", update);
      window.removeEventListener("scroll", update, true);
    };
  }, [anchorRef, estimatedHeight, open, width]);

  if (!open || typeof document === "undefined") return null;

  const measuringStyle = {
    top: 0,
    left: 0,
    width: Math.min(width, Math.max(0, (document.documentElement.clientWidth || window.innerWidth) - 24)),
    maxHeight: "calc(100vh - 24px)",
    visibility: "hidden",
    pointerEvents: "none",
  };

  return createPortal(
    <span
      ref={setCardNode}
      aria-hidden={position ? undefined : true}
      className={className}
      role="tooltip"
      style={position ? {
        "--hover-anchor-top": `${position.top}px`,
        "--hover-anchor-left": `${position.left}px`,
        "--hover-anchor-height": `${position.maxHeight}px`,
        width: position.width,
      } : measuringStyle}
    >
      {children}
    </span>,
    document.body,
  );
}
