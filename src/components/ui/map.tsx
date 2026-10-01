import { useMemo, useRef, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import DottedMap from "dotted-map";
import proj4 from "proj4";
import { useTheme } from "../../lib/theme";

interface MapProps {
  dots?: Array<{
    start: { lat: number; lng: number; label?: string };
    end: { lat: number; lng: number; label?: string };
  }>;
  lineColor?: string;
  showLabels?: boolean;
  labelClassName?: string;
  animationDuration?: number;
  loop?: boolean;
}

export function WorldMap({
  dots = [],
  lineColor = "#00C6C1",
  showLabels = true,
  labelClassName = "text-sm",
  animationDuration = 2,
  loop = true,
}: MapProps) {
  const svgRef = useRef<SVGSVGElement>(null);
  const [hoveredLocation, setHoveredLocation] = useState<string | null>(null);
  const { theme } = useTheme();
  const isDark = theme === "dark";

  const map = useMemo(() => new DottedMap({ height: 100, grid: "diagonal" }), []);

  const svgMap = useMemo(
    () =>
      map.getSVG({
        radius: 0.22,
        // Bromote white section: understated navy dots on white in both app themes.
        color: isDark ? "#22396F38" : "#22396F2E",
        shape: "circle",
        backgroundColor: "white",
      }),
    [map, isDark],
  );

  // Marker layer shares the base map's exact coordinate frame: same
  // projection, same bounds, same viewBox dimensions. (DottedMap keeps
  // these private in its types, so read them structurally.)
  const frame = useMemo(() => {
    const m = map as unknown as {
      width: number;
      height: number;
      X_MIN: number;
      Y_MAX: number;
      X_RANGE: number;
      Y_RANGE: number;
      proj4String: string;
    };
    return {
      width: m.width,
      height: m.height,
      X_MIN: m.X_MIN,
      Y_MAX: m.Y_MAX,
      X_RANGE: m.X_RANGE,
      Y_RANGE: m.Y_RANGE,
      proj4String: m.proj4String,
    };
  }, [map]);

  // Exact (unsnapped) library projection: identical math to DottedMap.getPin
  // minus grid snapping, so markers sit on true geographic locations.
  const projectPoint = (lat: number, lng: number) => {
    const [projX, projY] = proj4(frame.proj4String, [lng, lat]);
    return {
      x: (frame.width * (projX - frame.X_MIN)) / frame.X_RANGE,
      y: (frame.height * (frame.Y_MAX - projY)) / frame.Y_RANGE,
    };
  };

  const createCurvedPath = (start: { x: number; y: number }, end: { x: number; y: number }) => {
    const midX = (start.x + end.x) / 2;
    const midY = Math.min(start.y, end.y) - 12.5;
    return `M ${start.x} ${start.y} Q ${midX} ${midY} ${end.x} ${end.y}`;
  };

  // Calculate animation timing
  const staggerDelay = 0.3;
  const totalAnimationTime = dots.length * staggerDelay + animationDuration;
  const pauseTime = 2; // Pause for 2 seconds when all paths are drawn
  const fullCycleDuration = totalAnimationTime + pauseTime;

  return (
    <div
      className="w-full rounded-lg relative font-sans overflow-hidden bg-white"
      style={{ aspectRatio: `${frame.width} / ${frame.height}` }}
    >
      <img
        src={`data:image/svg+xml;utf8,${encodeURIComponent(svgMap)}`}
        className="h-full w-full [mask-image:linear-gradient(to_bottom,transparent,white_10%,white_90%,transparent)] pointer-events-none select-none object-cover"
        alt="world map"
        height="495"
        width="1056"
        draggable={false}
      />
      <svg
        ref={svgRef}
        viewBox={`0 0 ${frame.width} ${frame.height}`}
        className="w-full h-full absolute inset-0 pointer-events-auto select-none"
        preserveAspectRatio="xMidYMid meet"
      >
        <defs>
          <linearGradient id="path-gradient" x1="0%" y1="0%" x2="100%" y2="0%">
            <stop offset="0%" stopColor="white" stopOpacity="0" />
            <stop offset="5%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="95%" stopColor={lineColor} stopOpacity="1" />
            <stop offset="100%" stopColor="white" stopOpacity="0" />
          </linearGradient>

          <filter id="glow" x="-20%" y="-20%" width="140%" height="140%">
            <feMorphology operator="dilate" radius="0.3" />
            <feGaussianBlur stdDeviation="0.6" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
        </defs>

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);

          // Calculate keyframe times for this specific path
          const startTime = (i * staggerDelay) / fullCycleDuration;
          const endTime = (i * staggerDelay + animationDuration) / fullCycleDuration;
          const resetTime = totalAnimationTime / fullCycleDuration;

          const pathD = createCurvedPath(startPoint, endPoint);

          return (
            <g key={`path-group-${i}`}>
              <motion.path
                d={pathD}
                fill="none"
                stroke="url(#path-gradient)"
                strokeWidth="0.25"
                initial={{ pathLength: 0 }}
                animate={
                  loop
                    ? {
                        pathLength: [0, 0, 1, 1, 0],
                      }
                    : {
                        pathLength: 1,
                      }
                }
                transition={
                  loop
                    ? {
                        duration: fullCycleDuration,
                        times: [0, startTime, endTime, resetTime, 1],
                        ease: "easeInOut",
                        repeat: Infinity,
                        repeatDelay: 0,
                      }
                    : {
                        duration: animationDuration,
                        delay: i * staggerDelay,
                        ease: "easeInOut",
                      }
                }
              />

              {loop && (
                <motion.circle
                  r="1"
                  fill={lineColor}
                  initial={{ offsetDistance: "0%", opacity: 0 } as never}
                  animate={
                    {
                      offsetDistance: [null, "0%", "100%", "100%", "100%"],
                      opacity: [0, 0, 1, 0, 0],
                    } as never
                  }
                  transition={{
                    duration: fullCycleDuration,
                    times: [0, startTime, endTime, resetTime, 1],
                    ease: "easeInOut",
                    repeat: Infinity,
                    repeatDelay: 0,
                  }}
                  style={{
                    offsetPath: `path('${pathD}')`,
                  }}
                />
              )}
            </g>
          );
        })}

        {dots.map((dot, i) => {
          const startPoint = projectPoint(dot.start.lat, dot.start.lng);
          const endPoint = projectPoint(dot.end.lat, dot.end.lng);

          return (
            <g key={`points-group-${i}`}>
              {/* Start Point */}
              <g key={`start-${i}`}>
                <motion.g
                  onHoverStart={() => setHoveredLocation(dot.start.label || `Location ${i}`)}
                  onHoverEnd={() => setHoveredLocation(null)}
                  className="cursor-pointer"
                  whileHover={{ scale: 1.2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <circle
                    cx={startPoint.x}
                    cy={startPoint.y}
                    r="0.75"
                    fill={lineColor}
                    filter="url(#glow)"
                    className="drop-shadow-lg"
                  />
                  <circle cx={startPoint.x} cy={startPoint.y} r="0.75" fill={lineColor} opacity="0.5">
                    <animate
                      attributeName="r"
                      from="0.75"
                      to="3"
                      dur="2s"
                      begin="0s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.6"
                      to="0"
                      dur="2s"
                      begin="0s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </motion.g>
              </g>

              {/* End Point */}
              <g key={`end-${i}`}>
                <motion.g
                  onHoverStart={() => setHoveredLocation(dot.end.label || `Destination ${i}`)}
                  onHoverEnd={() => setHoveredLocation(null)}
                  className="cursor-pointer"
                  whileHover={{ scale: 1.2 }}
                  transition={{ type: "spring", stiffness: 400, damping: 10 }}
                >
                  <circle
                    cx={endPoint.x}
                    cy={endPoint.y}
                    r="0.75"
                    fill={lineColor}
                    filter="url(#glow)"
                    className="drop-shadow-lg"
                  />
                  <circle cx={endPoint.x} cy={endPoint.y} r="0.75" fill={lineColor} opacity="0.5">
                    <animate
                      attributeName="r"
                      from="0.75"
                      to="3"
                      dur="2s"
                      begin="0.5s"
                      repeatCount="indefinite"
                    />
                    <animate
                      attributeName="opacity"
                      from="0.6"
                      to="0"
                      dur="2s"
                      begin="0.5s"
                      repeatCount="indefinite"
                    />
                  </circle>
                </motion.g>
              </g>
            </g>
          );
        })}
      </svg>

      {/* Location labels: HTML overlay positioned by map-frame percentages.
          Type stays crisp at every viewport; percentages track geography
          exactly because the container aspect matches the map frame. */}
      {showLabels &&
        dots.map((dot, i) => {
          const entries = [
            {
              key: `start-label-${i}`,
              point: projectPoint(dot.start.lat, dot.start.lng),
              label: dot.start.label,
              delay: 0.5 * i + 0.3,
            },
            {
              key: `end-label-${i}`,
              point: projectPoint(dot.end.lat, dot.end.lng),
              label: dot.end.label,
              delay: 0.5 * i + 0.5,
            },
          ].filter(
            (entry): entry is { key: string; point: { x: number; y: number }; label: string; delay: number } =>
              Boolean(entry.label),
          );
          return entries.map((entry) => {
            const xPct = entry.point.x / frame.width;
            const yPct = entry.point.y / frame.height;
            // Keep pills inside the map: side-anchor near the edges,
            // flip below the point near the top edge.
            const xAnchor = xPct < 0.15 ? "0" : xPct > 0.85 ? "-100%" : "-50%";
            const yAnchor = yPct < 0.18 ? "40%" : "-140%";
            return (
              <div
                key={entry.key}
                className="absolute pointer-events-none"
                style={{
                  left: `${xPct * 100}%`,
                  top: `${yPct * 100}%`,
                  transform: `translate(${xAnchor}, ${yAnchor})`,
                }}
              >
                <motion.span
                  initial={{ opacity: 0, y: 5 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: entry.delay, duration: 0.5 }}
                  className={`block whitespace-nowrap text-xs sm:text-sm font-medium px-2 py-0.5 rounded-md border border-[#22396F]/10 bg-white/95 text-[#22396F] shadow-sm ${labelClassName}`}
                >
                  {entry.label}
                </motion.span>
              </div>
            );
          });
        })}

      {/* Mobile Tooltip */}
      <AnimatePresence>
        {hoveredLocation && (
          <motion.div
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 10 }}
            className="absolute bottom-4 left-4 px-3 py-2 rounded-lg text-sm font-medium backdrop-blur-sm sm:hidden border border-[#22396F]/10 bg-white/90 text-[#22396F]"
          >
            {hoveredLocation}
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}
