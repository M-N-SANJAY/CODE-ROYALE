import React, { memo } from 'react';

interface TacticalNodeEmblemProps {
  sectorId: string;
  color: string;
  isLocked?: boolean;
}

/**
 * Pure SVG geometric tactical emblems tailored per Operation IronHorizon division.
 * Coordinates live in [-16, 16] around local origin (0, 0) for crisp scaling inside map hex nodes.
 */
export const TacticalNodeEmblem: React.FC<TacticalNodeEmblemProps> = memo(
  ({ sectorId, color, isLocked = false }) => {
    const stroke = isLocked ? 'var(--map-emblem-locked)' : color;
    const accent = isLocked ? 'var(--map-emblem-locked)' : 'var(--map-emblem-accent)';

    const renderGlyph = () => {
      switch (sectorId) {
        case 'ARSENAL':
          return (
            <g>
              <circle cx={0} cy={0} r={9} fill="none" stroke={stroke} strokeWidth={1.5} />
              <circle cx={0} cy={0} r={3.2} fill={accent} />
              <path
                d="M0 -13 V-6 M0 6 V13 M-13 0 H-6 M6 0 H13"
                stroke={stroke}
                strokeWidth={1.5}
                strokeLinecap="round"
              />
            </g>
          );
        case 'N00':
          return (
            <g fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-8 -5 L0 -10 L8 -5" />
              <path d="M-8 1 L0 -4 L8 1" />
              <path d="M-8 7 L0 2 L8 7" stroke={accent} />
            </g>
          );
        case 'N01':
          return (
            <g fill="none" stroke={stroke} strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={0} r={10} strokeDasharray="3 2.5" />
              <path d="M-7 -4 H8 M-3.5 -4 V7 M3.5 -4 V7" stroke={accent} />
            </g>
          );
        case 'N02':
          return (
            <g>
              <rect
                x={-11}
                y={-5}
                width={5.5}
                height={10}
                rx={1.2}
                fill={stroke}
                fillOpacity={0.22}
                stroke={stroke}
                strokeWidth={1.5}
              />
              <rect
                x={-2.8}
                y={-9}
                width={5.5}
                height={14}
                rx={1.2}
                fill={accent}
                fillOpacity={0.22}
                stroke={accent}
                strokeWidth={1.5}
              />
              <rect
                x={5.4}
                y={-2}
                width={5.5}
                height={7}
                rx={1.2}
                fill={stroke}
                fillOpacity={0.22}
                stroke={stroke}
                strokeWidth={1.5}
              />
            </g>
          );
        case 'N03':
          return (
            <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round">
              <path d="M-9 -3 H9 M-9 3 H9" />
              <path d="M-3 -9 V9 M3 -9 V9" stroke={accent} />
            </g>
          );
        case 'N04':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-11 0 H-4 M-7 -4 L-3 0 L-7 4" stroke={accent} />
              <path d="M11 0 H4 M7 -4 L3 0 L7 4" stroke={stroke} />
            </g>
          );
        case 'N05':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <rect x={-11} y={-6} width={22} height={12} rx={2.5} stroke={stroke} strokeOpacity={0.5} />
              <rect x={-5} y={-8} width={11} height={16} rx={2} stroke={accent} fill={stroke} fillOpacity={0.16} />
            </g>
          );
        case 'N06':
          return (
            <g>
              <rect x={-8} y={5} width={16} height={3.5} rx={1} fill={stroke} />
              <rect x={-8} y={-0.5} width={16} height={3.5} rx={1} fill={stroke} fillOpacity={0.75} />
              <rect x={-6} y={-7.5} width={12} height={3.5} rx={1} fill={accent} />
            </g>
          );
        case 'N07':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={-8.5} cy={0} r={3.2} stroke={accent} />
              <circle cx={0} cy={0} r={3.2} stroke={stroke} />
              <circle cx={8.5} cy={0} r={3.2} stroke={accent} />
              <path d="M-5.2 0 H-3.2 M3.2 0 H5.2" stroke={stroke} />
            </g>
          );
        case 'N08':
          return (
            <g strokeWidth={1.5} strokeLinecap="round">
              <path d="M-10 -6 H10" stroke={accent} />
              <path d="M-7 0 H7" stroke={stroke} />
              <path d="M-4 6 H4" stroke={stroke} strokeOpacity={0.7} />
            </g>
          );
        case 'N09':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={-8} r={2.5} stroke={accent} />
              <circle cx={-7} cy={6} r={2.5} stroke={stroke} />
              <circle cx={7} cy={6} r={2.5} stroke={stroke} />
              <path d="M0 -5.5 V0 L-7 3.5 M0 0 L7 3.5" stroke={stroke} />
            </g>
          );
        case 'N10':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={0} r={8.5} stroke={stroke} />
              <path d="M0 -11.5 V11.5 M-11.5 0 H11.5" stroke={accent} strokeDasharray="3 3" />
              <circle cx={0} cy={0} r={2.2} fill={accent} stroke="none" />
            </g>
          );
        case 'N11':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-10 8 Q -2 -10 10 -6" stroke={accent} />
              <path d="M6 -9 L10.5 -6 L7 -2" stroke={accent} />
              <line x1={-10} y1={1} x2={10} y2={1} stroke={stroke} strokeDasharray="2.5 2.5" />
            </g>
          );
        case 'N12':
          return (
            <g fill="none" strokeWidth={1.5}>
              <circle cx={0} cy={0} r={8} stroke={accent} />
              <path d="M-8 0 H8 M0 -8 V8" stroke={stroke} />
            </g>
          );
        case 'N13':
          return (
            <g>
              <rect x={-9} y={-9} width={7} height={7} rx={1.2} fill={accent} fillOpacity={0.75} />
              <rect
                x={2}
                y={-9}
                width={7}
                height={7}
                rx={1.2}
                fill={stroke}
                fillOpacity={0.22}
                stroke={stroke}
                strokeWidth={1.2}
              />
              <rect
                x={-9}
                y={2}
                width={7}
                height={7}
                rx={1.2}
                fill={stroke}
                fillOpacity={0.22}
                stroke={stroke}
                strokeWidth={1.2}
              />
              <rect x={2} y={2} width={7} height={7} rx={1.2} fill={accent} fillOpacity={0.75} />
            </g>
          );
        case 'N14':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-8 8 V-2 H2 V-8 H9" stroke={stroke} />
              <path d="M-2 -2 V7 H7" stroke={accent} strokeDasharray="2.5 2.5" />
              <circle cx={9} cy={-8} r={2} fill={accent} stroke="none" />
            </g>
          );
        case 'N15':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={-7.5} r={2.6} fill={accent} stroke="none" />
              <circle cx={-7} cy={1} r={2.3} stroke={stroke} />
              <circle cx={7} cy={1} r={2.3} stroke={stroke} />
              <circle cx={-10} cy={8.5} r={1.8} stroke={accent} />
              <circle cx={-4} cy={8.5} r={1.8} stroke={accent} />
              <path d="M0 -5 L-6 -1 M0 -5 L6 -1 M-7 3.3 L-10 6.7 M-7 3.3 L-4 6.7" stroke={stroke} />
            </g>
          );
        case 'N16':
          return (
            <g fill="none" strokeWidth={1.5}>
              <polygon points="0,-10 10,0 0,10 -10,0" stroke={stroke} fill={stroke} fillOpacity={0.14} />
              <path d="M-4 0 H4 M0 -4 V4" stroke={accent} />
            </g>
          );
        case 'N17':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinejoin="round">
              <polygon points="0,-9.5 10,8 -10,8" stroke={stroke} fill={stroke} fillOpacity={0.15} />
              <path d="M-5.5 2 H5.5" stroke={accent} />
              <circle cx={0} cy={-9.5} r={2.2} fill={accent} stroke="none" />
            </g>
          );
        case 'N18':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-8 6 L0 -2 L8 6" stroke={stroke} />
              <path d="M-8 0 L0 -8 L8 0" stroke={accent} />
            </g>
          );
        case 'N19':
          return (
            <g fill="none" strokeWidth={1.5}>
              <circle cx={-7} cy={-5} r={2.4} fill={accent} stroke="none" />
              <circle cx={8} cy={-4} r={2.4} stroke={stroke} />
              <circle cx={-2} cy={8} r={2.4} stroke={stroke} />
              <path d="M-4.8 -4.8 L5.6 -4 M-6 -2.8 L-2.6 5.6 M6.6 -1.8 L-0.4 6.2" stroke={stroke} />
            </g>
          );
        case 'N20':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <circle cx={-9} cy={5} r={2.4} fill={accent} stroke="none" />
              <circle cx={0} cy={-7} r={2.4} stroke={stroke} />
              <circle cx={9} cy={3} r={2.4} fill={accent} stroke="none" />
              <path d="M-7 3.2 L-1.5 -5 M1.5 -5 L7 1.2" stroke={accent} />
            </g>
          );
        case 'N21':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-10 7 H-4 V2 H2 V-3 H8 V-8" stroke={accent} />
              <path d="M-10 10 H10" stroke={stroke} strokeOpacity={0.5} strokeWidth={1.2} />
            </g>
          );
        case 'N22':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinejoin="round">
              <rect x={-8} y={-4} width={16} height={12} rx={2.5} stroke={stroke} fill={stroke} fillOpacity={0.16} />
              <path d="M-4 -4 V-7 A4 4 0 0 1 4 -7 V-4" stroke={accent} />
              <line x1={-4} y1={2} x2={4} y2={2} stroke={accent} strokeLinecap="round" />
            </g>
          );
        case 'N23':
          return (
            <g fill="none" strokeWidth={1.5}>
              <rect x={-8.5} y={-8.5} width={17} height={17} rx={1.5} stroke={stroke} />
              <path
                d="M-8.5 -2.8 H8.5 M-8.5 2.8 H8.5 M-2.8 -8.5 V8.5 M2.8 -8.5 V8.5"
                stroke={stroke}
                strokeOpacity={0.5}
                strokeWidth={1.2}
              />
              <path d="M-5.5 -5.5 L0 0 L5.5 5.5" stroke={accent} strokeWidth={1.5} strokeLinecap="round" />
            </g>
          );
        case 'N24':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinejoin="round">
              <polygon points="-9,7 -9,-3 -4,2 0,-8 4,2 9,-3 9,7" stroke={accent} fill={stroke} fillOpacity={0.18} />
            </g>
          );
        case 'N25':
          return (
            <g fill="none" strokeWidth={1.5}>
              <rect x={-7} y={-7} width={14} height={14} rx={2} stroke={accent} />
              <path d="M-11 -3 H-7 M-11 3 H-7 M7 -3 H11 M7 3 H11 M-3 -11 V-7 M3 -11 V-7 M-3 7 V11 M3 7 V11" stroke={stroke} />
            </g>
          );
        case 'N26':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={-8.5} r={2.2} fill={accent} stroke="none" />
              <path d="M0 -6 V0 M-7 4 L0 0 L7 4 M-7 4 V9 M0 0 V9 M7 4 V9" stroke={stroke} />
            </g>
          );
        case 'N27':
          return (
            <g fill="none" strokeWidth={1.5}>
              <circle cx={-4.2} cy={0} r={6} stroke={stroke} />
              <circle cx={4.2} cy={0} r={6} stroke={accent} />
            </g>
          );
        case 'N28':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-11 0 H-6 L-3 -7 L0 7 L3 -4 L6 0 H11" stroke={accent} />
            </g>
          );
        case 'N29':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <circle cx={0} cy={0} r={9.5} stroke={stroke} />
              <circle cx={0} cy={0} r={5} stroke={stroke} strokeOpacity={0.55} />
              <path d="M0 0 L7 -6" stroke={accent} strokeWidth={1.5} />
              <circle cx={0} cy={0} r={2} fill={accent} stroke="none" />
            </g>
          );
        case 'V01':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-9 5 Q0 -6 9 5" stroke={accent} />
              <path d="M-9 5 H9" stroke={stroke} />
              <circle cx={-7} cy={5} r={2} fill={stroke} stroke="none" />
              <circle cx={7} cy={5} r={2} fill={stroke} stroke="none" />
              <path d="M0 -8 V-2 M-2.5 -5.5 L0 -8 L2.5 -5.5" stroke={accent} />
            </g>
          );
        case 'V02':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round">
              <rect x={-9} y={-8} width={18} height={3.5} rx={1} stroke={accent} />
              <rect x={-9} y={-1.5} width={8} height={3.5} rx={1} stroke={stroke} />
              <rect x={1} y={-1.5} width={8} height={3.5} rx={1} stroke={stroke} />
              <path d="M-9 6 H-5 M-3 6 H1 M3 6 H7" stroke={stroke} />
            </g>
          );
        case 'V03':
          return (
            <g fill="none" strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
              <path d="M-10 -4 H7 M4 -7 L8 -4 L4 -1" stroke={accent} />
              <path d="M10 4 H-7 M-4 1 L-8 4 L-4 7" stroke={stroke} />
            </g>
          );
        case 'V04':
        default:
          return (
            <g fill="none" strokeWidth={1.5} strokeLinejoin="round">
              <circle cx={0} cy={0} r={9.5} stroke={stroke} />
              <polygon points="0,-7 6,4 -6,4" stroke={accent} />
              <circle cx={0} cy={0.5} r={1.8} fill={accent} stroke="none" />
            </g>
          );
      }
    };

    return (
      <g pointerEvents="none" aria-hidden="true">
        {renderGlyph()}
      </g>
    );
  }
);
TacticalNodeEmblem.displayName = 'TacticalNodeEmblem';
