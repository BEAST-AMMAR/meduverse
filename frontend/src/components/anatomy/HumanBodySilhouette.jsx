import { useState } from 'react';
import { Box, Typography, useTheme } from '@mui/material';
import { motion, AnimatePresence } from 'framer-motion';

/* 
  Interactive Human Body Silhouette — inspired by innerbody.com
  An SVG-based clickable body map where each region highlights an organ system.
*/

const BODY_REGIONS = [
  { id: 'nervous', label: 'Brain & Nervous System', x: 185, y: 28, w: 50, h: 35, icon: '🧠', color: '#9C27B0' },
  { id: 'endocrine', label: 'Endocrine System', x: 178, y: 80, w: 55, h: 22, icon: '🧬', color: '#4CAF50' },
  { id: 'respiratory', label: 'Respiratory System', x: 165, y: 110, w: 82, h: 50, icon: '🫁', color: '#00BCD4' },
  { id: 'cardiovascular', label: 'Cardiovascular System', x: 195, y: 125, w: 30, h: 35, icon: '❤️', color: '#F44336' },
  { id: 'digestive', label: 'Digestive System', x: 170, y: 165, w: 75, h: 55, icon: '🫃', color: '#FF9800' },
  { id: 'muscular', label: 'Muscular System', x: 120, y: 120, w: 40, h: 80, icon: '💪', color: '#E91E63' },
  { id: 'urinary', label: 'Urinary System', x: 180, y: 220, w: 55, h: 35, icon: '🫘', color: '#FFC107' },
  { id: 'skeletal', label: 'Skeletal System', x: 250, y: 120, w: 40, h: 80, icon: '🦴', color: '#3F51B5' },
  { id: 'reproductive', label: 'Reproductive System', x: 185, y: 255, w: 45, h: 30, icon: '🧪', color: '#E91E63' },
];

export default function HumanBodySilhouette({ onSystemSelect, selectedSystem, isDark }) {
  const [hoveredRegion, setHoveredRegion] = useState(null);
  const theme = useTheme();

  return (
    <Box sx={{ position: 'relative', width: '100%', height: '100%', display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
      <svg
        viewBox="0 0 420 520"
        style={{ width: '100%', maxWidth: 400, height: 'auto' }}
      >
        <defs>
          {/* Glow filter for hover effects */}
          <filter id="glow">
            <feGaussianBlur stdDeviation="4" result="coloredBlur" />
            <feMerge>
              <feMergeNode in="coloredBlur" />
              <feMergeNode in="SourceGraphic" />
            </feMerge>
          </filter>
          {/* Body gradient */}
          <linearGradient id="bodyGrad" x1="0%" y1="0%" x2="0%" y2="100%">
            <stop offset="0%" style={{ stopColor: isDark ? '#2D3748' : '#CBD5E0', stopOpacity: 0.9 }} />
            <stop offset="100%" style={{ stopColor: isDark ? '#1A202C' : '#A0AEC0', stopOpacity: 0.9 }} />
          </linearGradient>
          <radialGradient id="aura" cx="50%" cy="50%" r="50%">
            <stop offset="0%" style={{ stopColor: isDark ? '#4FC3F7' : '#1565C0', stopOpacity: 0.15 }} />
            <stop offset="100%" style={{ stopColor: isDark ? '#4FC3F7' : '#1565C0', stopOpacity: 0 }} />
          </radialGradient>
        </defs>

        {/* Background aura */}
        <ellipse cx="210" cy="260" rx="180" ry="250" fill="url(#aura)" />

        {/* Human body silhouette */}
        <g transform="translate(210, 260)">
          {/* Head */}
          <ellipse cx="0" cy="-215" rx="28" ry="32" fill="url(#bodyGrad)" stroke={isDark ? '#4A5568' : '#718096'} strokeWidth="1.5" />
          {/* Neck */}
          <rect x="-10" y="-185" width="20" height="20" rx="5" fill="url(#bodyGrad)" stroke={isDark ? '#4A5568' : '#718096'} strokeWidth="1" />
          {/* Torso */}
          <path
            d="M-45,-165 C-55,-160 -60,-120 -55,-80 L-50,-30 C-48,-10 -45,10 -40,30 L-30,55 C-25,60 25,60 30,55 L40,30 C45,10 48,-10 50,-30 L55,-80 C60,-120 55,-160 45,-165 Z"
            fill="url(#bodyGrad)"
            stroke={isDark ? '#4A5568' : '#718096'}
            strokeWidth="1.5"
          />
          {/* Left arm */}
          <path
            d="M-45,-160 C-65,-145 -80,-110 -85,-70 L-90,-20 C-92,10 -88,30 -82,50 L-75,80"
            fill="none"
            stroke={isDark ? '#4A5568' : '#718096'}
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Right arm */}
          <path
            d="M45,-160 C65,-145 80,-110 85,-70 L90,-20 C92,10 88,30 82,50 L75,80"
            fill="none"
            stroke={isDark ? '#4A5568' : '#718096'}
            strokeWidth="18"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Left leg */}
          <path
            d="M-25,55 C-28,90 -30,140 -32,180 L-35,230"
            fill="none"
            stroke={isDark ? '#4A5568' : '#718096'}
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.6"
          />
          {/* Right leg */}
          <path
            d="M25,55 C28,90 30,140 32,180 L35,230"
            fill="none"
            stroke={isDark ? '#4A5568' : '#718096'}
            strokeWidth="22"
            strokeLinecap="round"
            opacity="0.6"
          />
        </g>

        {/* Interactive organ regions */}
        {BODY_REGIONS.map((region) => {
          const isHovered = hoveredRegion === region.id;
          const isSelected = selectedSystem === region.id;

          return (
            <g key={region.id}>
              {/* Clickable region */}
              <rect
                x={region.x}
                y={region.y}
                width={region.w}
                height={region.h}
                rx={8}
                fill={isSelected ? region.color : isHovered ? `${region.color}40` : 'transparent'}
                stroke={isHovered || isSelected ? region.color : 'transparent'}
                strokeWidth={isSelected ? 2.5 : 1.5}
                strokeDasharray={isSelected ? 'none' : '4 2'}
                opacity={isSelected ? 0.35 : 0.8}
                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                filter={isHovered ? 'url(#glow)' : 'none'}
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => onSystemSelect(region.id)}
              />
              {/* Pulsing dot indicator */}
              <circle
                cx={region.x + region.w / 2}
                cy={region.y + region.h / 2}
                r={isSelected ? 6 : isHovered ? 5 : 3}
                fill={region.color}
                opacity={isSelected ? 1 : 0.8}
                style={{ cursor: 'pointer', transition: 'all 0.3s' }}
                onMouseEnter={() => setHoveredRegion(region.id)}
                onMouseLeave={() => setHoveredRegion(null)}
                onClick={() => onSystemSelect(region.id)}
              >
                {(isHovered || isSelected) && (
                  <animate attributeName="r" values={isSelected ? "5;8;5" : "4;6;4"} dur="1.5s" repeatCount="indefinite" />
                )}
              </circle>
            </g>
          );
        })}

        {/* Connection lines from regions to labels */}
        {BODY_REGIONS.map((region) => {
          const isHovered = hoveredRegion === region.id;
          const isSelected = selectedSystem === region.id;
          if (!isHovered && !isSelected) return null;

          const labelX = region.x > 210 ? region.x + region.w + 15 : region.x - 120;
          const labelY = region.y + region.h / 2;

          return (
            <g key={`label-${region.id}`}>
              <line
                x1={region.x + region.w / 2}
                y1={region.y + region.h / 2}
                x2={labelX + (region.x > 210 ? 0 : 115)}
                y2={labelY}
                stroke={region.color}
                strokeWidth="1.5"
                strokeDasharray="3 3"
                opacity="0.7"
              />
              <rect
                x={labelX}
                y={labelY - 14}
                width="115"
                height="28"
                rx="6"
                fill={isDark ? '#1E293B' : '#fff'}
                stroke={region.color}
                strokeWidth="1.5"
                opacity="0.95"
              />
              <text
                x={labelX + 22}
                y={labelY + 4}
                fill={region.color}
                fontSize="10"
                fontWeight="700"
                fontFamily="Inter, sans-serif"
              >
                {region.icon} {region.label.split(' ')[0]}
              </text>
            </g>
          );
        })}
      </svg>

      {/* Tooltip */}
      <AnimatePresence>
        {hoveredRegion && (
          <motion.div
            initial={{ opacity: 0, y: 5 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 5 }}
            style={{
              position: 'absolute',
              bottom: 12,
              left: '50%',
              transform: 'translateX(-50%)',
              padding: '8px 16px',
              borderRadius: 10,
              background: isDark ? 'rgba(15,23,42,0.95)' : 'rgba(255,255,255,0.95)',
              backdropFilter: 'blur(10px)',
              border: `1px solid ${BODY_REGIONS.find(r => r.id === hoveredRegion)?.color || '#666'}`,
              boxShadow: '0 4px 15px rgba(0,0,0,0.2)',
              whiteSpace: 'nowrap',
              zIndex: 10,
            }}
          >
            <Typography variant="caption" sx={{ fontWeight: 700, fontSize: '0.8rem', color: BODY_REGIONS.find(r => r.id === hoveredRegion)?.color }}>
              {BODY_REGIONS.find(r => r.id === hoveredRegion)?.icon}{' '}
              {BODY_REGIONS.find(r => r.id === hoveredRegion)?.label}
            </Typography>
            <Typography variant="caption" display="block" sx={{ color: isDark ? '#94A3B8' : '#64748B', fontSize: '0.7rem' }}>
              Click to explore →
            </Typography>
          </motion.div>
        )}
      </AnimatePresence>
    </Box>
  );
}
