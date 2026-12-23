import { useState, useRef, useEffect, useCallback } from 'react';
import { Box, Typography, IconButton, Tooltip, Slider } from '@mui/material';
import { ZoomIn, ZoomOut, Fullscreen, FullscreenExit, CenterFocusStrong, Info } from '@mui/icons-material';

/*
  Interactive Anatomy Illustration Viewer
  Inspired by innerbody.com — uses high-quality anatomical illustrations
  with zoom, pan, and interactive controls.
*/

/* ── System-to-Image mapping ── */
const ANATOMY_IMAGES = {
  cardiovascular: { src: '/anatomy/heart.webp', label: 'Cardiovascular System', description: 'Heart, arteries, veins & blood vessels' },
  nervous:        { src: '/anatomy/brain.webp', label: 'Nervous System', description: 'Brain, spinal cord & peripheral nerves' },
  respiratory:    { src: '/anatomy/lungs.webp', label: 'Respiratory System', description: 'Lungs, trachea, bronchi & diaphragm' },
  skeletal:       { src: '/anatomy/skeleton.webp', label: 'Skeletal System', description: '206 bones forming the structural framework' },
  muscular:       { src: '/anatomy/muscles.webp', label: 'Muscular System', description: '600+ muscles enabling movement' },
  digestive:      { src: '/anatomy/digestive.webp', label: 'Digestive System', description: 'Stomach, liver, intestines & GI tract' },
  urinary:        { src: '/anatomy/kidney.webp', label: 'Urinary System', description: 'Kidneys, ureters & bladder' },
  endocrine:      { src: '/anatomy/endocrine.webp', label: 'Endocrine System', description: 'Thyroid, pancreas & hormone glands' },
  reproductive:   { src: '/anatomy/reproductive.webp', label: 'Reproductive System', description: 'Reproductive organs & structures' },
};

const SYSTEM_COLORS = {
  cardiovascular: '#F44336',
  digestive: '#FF9800',
  respiratory: '#00BCD4',
  nervous: '#9C27B0',
  muscular: '#E91E63',
  skeletal: '#3F51B5',
  endocrine: '#4CAF50',
  urinary: '#FFC107',
  reproductive: '#E91E63',
};

export default function OrganModel3D({ systemId, isDark }) {
  const [zoom, setZoom] = useState(1);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [isDragging, setIsDragging] = useState(false);
  const [dragStart, setDragStart] = useState({ x: 0, y: 0 });
  const [isFullscreen, setIsFullscreen] = useState(false);
  const [imageLoaded, setImageLoaded] = useState(false);
  const [showInfo, setShowInfo] = useState(true);
  const containerRef = useRef(null);
  const imageRef = useRef(null);

  const data = ANATOMY_IMAGES[systemId];
  const accentColor = SYSTEM_COLORS[systemId] || '#4fc3f7';

  // Reset state when system changes
  useEffect(() => {
    setZoom(1);
    setPosition({ x: 0, y: 0 });
    setImageLoaded(false);
    setShowInfo(true);
    const timer = setTimeout(() => setShowInfo(false), 4000);
    return () => clearTimeout(timer);
  }, [systemId]);

  // Zoom handlers
  const handleZoomIn = useCallback(() => setZoom(z => Math.min(z + 0.25, 4)), []);
  const handleZoomOut = useCallback(() => setZoom(z => Math.max(z - 0.25, 0.5)), []);
  const handleReset = useCallback(() => { setZoom(1); setPosition({ x: 0, y: 0 }); }, []);

  // Mouse wheel zoom
  const handleWheel = useCallback((e) => {
    e.preventDefault();
    const delta = e.deltaY > 0 ? -0.15 : 0.15;
    setZoom(z => Math.max(0.5, Math.min(4, z + delta)));
  }, []);

  // Pan/drag handlers
  const handleMouseDown = useCallback((e) => {
    if (zoom <= 1) return;
    setIsDragging(true);
    setDragStart({ x: e.clientX - position.x, y: e.clientY - position.y });
  }, [zoom, position]);

  const handleMouseMove = useCallback((e) => {
    if (!isDragging) return;
    setPosition({
      x: e.clientX - dragStart.x,
      y: e.clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  const handleMouseUp = useCallback(() => setIsDragging(false), []);

  // Touch support
  const handleTouchStart = useCallback((e) => {
    if (zoom <= 1 || e.touches.length !== 1) return;
    setIsDragging(true);
    setDragStart({ x: e.touches[0].clientX - position.x, y: e.touches[0].clientY - position.y });
  }, [zoom, position]);

  const handleTouchMove = useCallback((e) => {
    if (!isDragging || e.touches.length !== 1) return;
    e.preventDefault();
    setPosition({
      x: e.touches[0].clientX - dragStart.x,
      y: e.touches[0].clientY - dragStart.y,
    });
  }, [isDragging, dragStart]);

  // Fullscreen toggle
  const toggleFullscreen = useCallback(() => {
    if (!containerRef.current) return;
    if (!isFullscreen) {
      containerRef.current.requestFullscreen?.();
    } else {
      document.exitFullscreen?.();
    }
  }, [isFullscreen]);

  useEffect(() => {
    const handleFSChange = () => setIsFullscreen(!!document.fullscreenElement);
    document.addEventListener('fullscreenchange', handleFSChange);
    return () => document.removeEventListener('fullscreenchange', handleFSChange);
  }, []);

  // Keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === '+' || e.key === '=') handleZoomIn();
      if (e.key === '-') handleZoomOut();
      if (e.key === '0') handleReset();
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [handleZoomIn, handleZoomOut, handleReset]);

  if (!data) {
    return (
      <Box sx={{ display: 'flex', alignItems: 'center', justifyContent: 'center', height: '100%', color: isDark ? '#94A3B8' : '#64748B' }}>
        <Typography variant="body2">Image not available for this system</Typography>
      </Box>
    );
  }

  return (
    <Box
      ref={containerRef}
      onWheel={handleWheel}
      onMouseDown={handleMouseDown}
      onMouseMove={handleMouseMove}
      onMouseUp={handleMouseUp}
      onMouseLeave={handleMouseUp}
      onTouchStart={handleTouchStart}
      onTouchMove={handleTouchMove}
      onTouchEnd={handleMouseUp}
      sx={{
        position: 'relative',
        width: '100%',
        height: '100%',
        overflow: 'hidden',
        cursor: zoom > 1 ? (isDragging ? 'grabbing' : 'grab') : 'default',
        bgcolor: isDark ? '#0a0f1a' : '#0d1117',
        userSelect: 'none',
      }}
    >
      {/* Subtle background grid pattern */}
      <Box sx={{
        position: 'absolute', inset: 0,
        backgroundImage: isDark
          ? 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.03) 1px, transparent 0)'
          : 'radial-gradient(circle at 1px 1px, rgba(255,255,255,0.05) 1px, transparent 0)',
        backgroundSize: '24px 24px',
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Radial glow behind the image */}
      <Box sx={{
        position: 'absolute',
        top: '50%', left: '50%',
        transform: 'translate(-50%, -50%)',
        width: '70%', height: '70%',
        background: `radial-gradient(ellipse, ${accentColor}15 0%, transparent 70%)`,
        pointerEvents: 'none',
        zIndex: 0,
      }} />

      {/* Loading skeleton */}
      {!imageLoaded && (
        <Box sx={{
          position: 'absolute', inset: 0, zIndex: 5,
          display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
          gap: 2, bgcolor: isDark ? '#0a0f1a' : '#0d1117',
        }}>
          <Box sx={{
            width: 50, height: 50, borderRadius: '50%',
            border: `3px solid ${accentColor}30`,
            borderTopColor: accentColor,
            animation: 'spin 1s linear infinite',
            '@keyframes spin': { '100%': { transform: 'rotate(360deg)' } },
          }} />
          <Typography variant="caption" sx={{ color: '#64748B', fontWeight: 600, letterSpacing: 1 }}>
            LOADING ANATOMY
          </Typography>
        </Box>
      )}

      {/* Main anatomy image */}
      <Box
        sx={{
          position: 'absolute', inset: 0,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          transition: isDragging ? 'none' : 'transform 0.2s ease-out',
          transform: `translate(${position.x}px, ${position.y}px) scale(${zoom})`,
          zIndex: 1,
        }}
      >
        <img
          ref={imageRef}
          src={data.src}
          alt={data.label}
          onLoad={() => setImageLoaded(true)}
          style={{
            maxWidth: '92%',
            maxHeight: '92%',
            objectFit: 'contain',
            filter: `drop-shadow(0 0 30px ${accentColor}30) drop-shadow(0 8px 32px rgba(0,0,0,0.5))`,
            opacity: imageLoaded ? 1 : 0,
            transition: 'opacity 0.6s ease-in-out, filter 0.3s',
          }}
          draggable={false}
        />
      </Box>

      {/* Zoom level indicator */}
      {zoom !== 1 && (
        <Box sx={{
          position: 'absolute', top: 10, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, px: 1.5, py: 0.4,
          borderRadius: '8px',
          bgcolor: 'rgba(0,0,0,0.6)',
          backdropFilter: 'blur(8px)',
          border: '1px solid rgba(255,255,255,0.1)',
        }}>
          <Typography variant="caption" sx={{ color: '#E2E8F0', fontWeight: 700, fontSize: '0.7rem' }}>
            {Math.round(zoom * 100)}%
          </Typography>
        </Box>
      )}

      {/* Info badge (shows briefly on load) */}
      {showInfo && imageLoaded && (
        <Box sx={{
          position: 'absolute', bottom: 50, left: '50%', transform: 'translateX(-50%)',
          zIndex: 10, px: 2, py: 1,
          borderRadius: '12px',
          bgcolor: 'rgba(0,0,0,0.7)',
          backdropFilter: 'blur(12px)',
          border: `1px solid ${accentColor}40`,
          animation: 'fadeInUp 0.5s ease-out',
          '@keyframes fadeInUp': {
            from: { opacity: 0, transform: 'translateX(-50%) translateY(10px)' },
            to: { opacity: 1, transform: 'translateX(-50%) translateY(0)' },
          },
          textAlign: 'center',
          maxWidth: '80%',
        }}>
          <Typography variant="caption" sx={{ color: accentColor, fontWeight: 800, fontSize: '0.75rem', display: 'block' }}>
            {data.label}
          </Typography>
          <Typography variant="caption" sx={{ color: '#94A3B8', fontSize: '0.65rem' }}>
            {data.description}
          </Typography>
        </Box>
      )}

      {/* Floating Controls Toolbar */}
      <Box sx={{
        position: 'absolute', right: 10, top: '50%', transform: 'translateY(-50%)',
        zIndex: 10, display: 'flex', flexDirection: 'column', gap: 0.5,
      }}>
        {[
          { icon: <ZoomIn sx={{ fontSize: 17 }} />, label: 'Zoom In (+)', onClick: handleZoomIn },
          { icon: <ZoomOut sx={{ fontSize: 17 }} />, label: 'Zoom Out (-)', onClick: handleZoomOut },
          { icon: <CenterFocusStrong sx={{ fontSize: 17 }} />, label: 'Reset View (0)', onClick: handleReset },
          { icon: isFullscreen ? <FullscreenExit sx={{ fontSize: 17 }} /> : <Fullscreen sx={{ fontSize: 17 }} />, label: isFullscreen ? 'Exit Fullscreen' : 'Fullscreen', onClick: toggleFullscreen },
        ].map((btn, i) => (
          <Tooltip key={i} title={btn.label} placement="left" arrow>
            <IconButton
              onClick={btn.onClick}
              size="small"
              sx={{
                bgcolor: 'rgba(0,0,0,0.5)',
                backdropFilter: 'blur(8px)',
                color: '#CBD5E1',
                border: '1px solid rgba(255,255,255,0.08)',
                width: 32, height: 32,
                '&:hover': { bgcolor: 'rgba(0,0,0,0.8)', color: accentColor, borderColor: `${accentColor}50` },
                transition: 'all 0.2s',
              }}
            >
              {btn.icon}
            </IconButton>
          </Tooltip>
        ))}
      </Box>

      {/* Bottom attribution bar */}
      <Box sx={{
        position: 'absolute', bottom: 0, left: 0, right: 0,
        zIndex: 10, px: 2, py: 0.8,
        background: 'linear-gradient(transparent, rgba(0,0,0,0.7))',
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
      }}>
        <Typography variant="caption" sx={{ color: '#64748B', fontSize: '0.6rem', fontWeight: 500 }}>
          Medical Illustration • {data.label}
        </Typography>
        <Typography variant="caption" sx={{ color: '#475569', fontSize: '0.6rem' }}>
          Scroll to zoom • Drag to pan
        </Typography>
      </Box>
    </Box>
  );
}
