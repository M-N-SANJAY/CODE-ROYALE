import React, { memo, useEffect, useState } from 'react';
import { motion, AnimatePresence, useReducedMotion } from 'motion/react';
import { ArrowDown, ChevronLeft, ChevronRight, FastForward, Radio, RotateCcw } from 'lucide-react';
import { playNodeSelect } from '../../utils/tacticalAudio';
import { TransmissionBeat } from '../../utils/transmissionParser';
import { WarfareTone } from './warfareUtils';

interface TransmissionBriefingProps {
  transmissionKey: string;
  channelLabel: string;
  beats: TransmissionBeat[];
  mode: 'problem' | 'sector';
  defaultCollapsed?: boolean;
  skipLabel?: string;
  onSkipOrDeploy?: () => void;
  footerMeta?: React.ReactNode;
}

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const TONE_ACCENT: Record<WarfareTone, string> = {
  amber: 'var(--accent-amber)',
  success: 'var(--verdict-ac)',
  danger: 'var(--verdict-wa)',
  info: 'var(--accent-blue)',
  neutral: 'var(--text-secondary)',
};

const CallsignInsignia: React.FC<{ speaker: string; tone: WarfareTone }> = memo(
  ({ speaker, tone }) => {
    const stroke = TONE_ACCENT[tone] || 'var(--accent-amber)';
    const upper = speaker.toUpperCase();

    return (
      <svg
        width={22}
        height={22}
        viewBox="0 0 24 24"
        fill="none"
        aria-hidden="true"
        className="cr-tx-insignia"
      >
        {upper.includes('VANCE') ? (
          <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round" strokeLinejoin="round">
            <polygon points="12,2.5 21.5,12 12,21.5 2.5,12" />
            <path d="M8.5 13 L12 9.5 L15.5 13" />
          </g>
        ) : upper.includes('ARIA') ? (
          <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round">
            <circle cx={12} cy={12} r={8.5} />
            <path d="M12 2.5 V7 M12 17 V21.5 M2.5 12 H7 M17 12 H21.5" />
            <circle cx={12} cy={12} r={2} fill={stroke} stroke="none" />
          </g>
        ) : upper.includes('KNOX') ? (
          <g stroke={stroke} strokeWidth={1.5} strokeLinejoin="round" strokeLinecap="round">
            <polygon points="12,2.5 20,7 20,17 12,21.5 4,17 4,7" />
            <path d="M9 12 H15 M12 9 V15" />
          </g>
        ) : upper.includes('KANE') || upper.includes('ECLIPSE') ? (
          <g stroke={stroke} strokeWidth={1.5} strokeLinejoin="round">
            <polygon points="12,3 21,12 12,21 3,12" />
            <path d="M7.5 7.5 L16.5 16.5" strokeLinecap="round" />
          </g>
        ) : (
          <g stroke={stroke} strokeWidth={1.5} strokeLinecap="round">
            <circle cx={12} cy={12} r={8.5} strokeDasharray="4 3" />
            <circle cx={12} cy={12} r={3} />
          </g>
        )}
      </svg>
    );
  }
);
CallsignInsignia.displayName = 'CallsignInsignia';

interface TransmissionInnerProps {
  channelLabel: string;
  beats: TransmissionBeat[];
  mode: 'problem' | 'sector';
  defaultCollapsed: boolean;
  skipLabel: string;
  onSkipOrDeploy?: () => void;
  footerMeta?: React.ReactNode;
}

const TransmissionInner: React.FC<TransmissionInnerProps> = ({
  channelLabel,
  beats,
  mode,
  defaultCollapsed,
  skipLabel,
  onSkipOrDeploy,
  footerMeta,
}) => {
  const shouldReduceMotion = Boolean(useReducedMotion());
  const [isCollapsed, setIsCollapsed] = useState(defaultCollapsed);
  const [beatIndex, setBeatIndex] = useState(0);
  const [showAllBeats, setShowAllBeats] = useState(false);
  const [revealedChars, setRevealedChars] = useState(() =>
    shouldReduceMotion ? beats[0]?.text.length ?? 0 : 0
  );

  const safeBeatIdx = Math.min(beatIndex, Math.max(0, beats.length - 1));
  const currentBeat = beats[safeBeatIdx] || beats[0];
  const fullText = currentBeat?.text ?? '';
  const isTyping = !isCollapsed && !showAllBeats && !shouldReduceMotion && revealedChars < fullText.length;

  useEffect(() => {
    if (isCollapsed || showAllBeats || shouldReduceMotion) return;
    if (revealedChars >= fullText.length) return;

    const timer = window.setInterval(() => {
      setRevealedChars((prev) => {
        if (prev + 2 >= fullText.length) {
          window.clearInterval(timer);
          return fullText.length;
        }
        return prev + 2;
      });
    }, 24);

    return () => window.clearInterval(timer);
  }, [isCollapsed, showAllBeats, shouldReduceMotion, fullText, revealedChars]);

  const handleSelectBeat = (nextIdx: number) => {
    const clamped = Math.max(0, Math.min(beats.length - 1, nextIdx));
    playNodeSelect();
    setShowAllBeats(false);
    setBeatIndex(clamped);
    setRevealedChars(shouldReduceMotion ? beats[clamped]?.text.length ?? 0 : 0);
  };

  const handleSkipOrDeploy = () => {
    playNodeSelect();
    setIsCollapsed(true);
    setRevealedChars(fullText.length);
    onSkipOrDeploy?.();
  };

  const handleReplay = () => {
    playNodeSelect();
    setShowAllBeats(false);
    setBeatIndex(0);
    setRevealedChars(shouldReduceMotion ? beats[0]?.text.length ?? 0 : 0);
    setIsCollapsed(false);
  };

  if (!currentBeat) return null;

  return (
    <div className="cr-tx-wrapper">
      <AnimatePresence initial={false} mode="wait">
        {isCollapsed ? (
          <motion.div
            key="collapsed"
            initial={shouldReduceMotion ? false : { opacity: 0, y: -4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.14, ease: EASE_OUT_EXPO }}
            className="cr-tx-collapsed-bar"
          >
            <div className="cr-tx-collapsed-info">
              <Radio size={13} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
              <span className={`cr-wf-speaker-tag cr-wf-tone-${currentBeat.tone}`}>
                {currentBeat.speaker}
              </span>
              <span className="cr-tx-collapsed-preview">{beats[0].text}</span>
            </div>

            <button
              type="button"
              onClick={handleReplay}
              className="btn-ghost cr-btn-compact"
              style={{ flexShrink: 0, fontSize: '11.5px' }}
            >
              <RotateCcw size={12} strokeWidth={1.5} aria-hidden="true" />
              Replay Transmission
            </button>
          </motion.div>
        ) : (
          <motion.section
            key="expanded"
            aria-label="Incoming tactical transmission"
            initial={shouldReduceMotion ? false : { opacity: 0, y: 4 }}
            animate={{ opacity: 1, y: 0 }}
            exit={shouldReduceMotion ? undefined : { opacity: 0, y: -4 }}
            transition={{ duration: shouldReduceMotion ? 0 : 0.18, ease: EASE_OUT_EXPO }}
            className={`cr-tx-panel${isTyping ? ' is-streaming' : ''}`}
          >
            {/* Compact Header */}
            <div className="cr-tx-head">
              <div className="cr-tx-head-left">
                <CallsignInsignia speaker={currentBeat.speaker} tone={currentBeat.tone} />
                <span className={`cr-wf-speaker-tag cr-wf-tone-${currentBeat.tone}`}>
                  {currentBeat.speaker}
                </span>
                <span className="cr-mono cr-tx-channel">{channelLabel}</span>
                <span
                  className={`cr-tx-signal${isTyping ? ' is-active' : ''}`}
                  aria-hidden="true"
                >
                  <span className="cr-tx-signal-bar" />
                  <span className="cr-tx-signal-bar" />
                  <span className="cr-tx-signal-bar" />
                </span>
              </div>

              <div className="cr-tx-head-right">
                {beats.length > 1 && (
                  <span className="cr-mono cr-tabular cr-tx-beat-count">
                    {String(safeBeatIdx + 1).padStart(2, '0')} /{' '}
                    {String(beats.length).padStart(2, '0')}
                  </span>
                )}
                <button
                  type="button"
                  onClick={handleSkipOrDeploy}
                  className="btn-secondary cr-btn-compact"
                  style={{ fontSize: '11.5px' }}
                >
                  {mode === 'problem' ? (
                    <ArrowDown size={12} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
                  ) : (
                    <FastForward size={12} strokeWidth={1.5} className="cr-wf-text-amber" aria-hidden="true" />
                  )}
                  <span>{skipLabel}</span>
                </button>
              </div>
            </div>

            {/* Body (Zero-CLS Typewriter or All Beats View) */}
            <div className="cr-tx-body">
              {showAllBeats ? (
                <div className="cr-tx-all-beats">
                  {beats.map((b) => (
                    <div key={b.id} className="cr-wf-script-line">
                      <span className={`cr-wf-speaker-tag cr-wf-tone-${b.tone}`}>{b.speaker}</span>
                      <span style={{ color: 'var(--text-primary)' }}>{b.text}</span>
                    </div>
                  ))}
                </div>
              ) : (
                <div
                  className="cr-tx-typewrap"
                  onClick={() => {
                    if (isTyping) setRevealedChars(fullText.length);
                  }}
                  title={isTyping ? 'Click to reveal full line immediately' : undefined}
                >
                  <p className="cr-tx-sizer" aria-hidden="true">
                    {fullText}
                  </p>
                  <p className="cr-tx-live" aria-live="off">
                    {shouldReduceMotion ? fullText : fullText.slice(0, revealedChars)}
                    {isTyping && <span className="cr-tx-caret" aria-hidden="true" />}
                  </p>
                </div>
              )}
            </div>

            {/* Compact Footer Beat Controls & Optional Metadata */}
            {(beats.length > 1 || footerMeta) && (
              <div className="cr-tx-footer">
                {beats.length > 1 ? (
                  <div className="cr-tx-beat-controls">
                    <button
                      type="button"
                      disabled={safeBeatIdx === 0 || showAllBeats}
                      onClick={() => handleSelectBeat(safeBeatIdx - 1)}
                      aria-label="Previous transmission beat"
                      className="btn-ghost cr-btn-compact"
                      style={{ padding: '2px 6px', fontSize: '11.5px' }}
                    >
                      <ChevronLeft size={13} strokeWidth={1.5} aria-hidden="true" />
                      Prev
                    </button>

                    <div className="cr-tx-dots" role="tablist" aria-label="Transmission beats">
                      {beats.map((b, idx) => (
                        <button
                          key={b.id}
                          type="button"
                          role="tab"
                          aria-selected={!showAllBeats && idx === safeBeatIdx}
                          aria-label={`Beat ${idx + 1} (${b.speaker})`}
                          onClick={() => handleSelectBeat(idx)}
                          className="cr-tx-dot-btn"
                        />
                      ))}
                    </div>

                    <button
                      type="button"
                      disabled={safeBeatIdx >= beats.length - 1 || showAllBeats}
                      onClick={() => handleSelectBeat(safeBeatIdx + 1)}
                      aria-label="Next transmission beat"
                      className="btn-ghost cr-btn-compact"
                      style={{ padding: '2px 6px', fontSize: '11.5px' }}
                    >
                      Next
                      <ChevronRight size={13} strokeWidth={1.5} aria-hidden="true" />
                    </button>

                    <button
                      type="button"
                      aria-pressed={showAllBeats}
                      onClick={() => {
                        playNodeSelect();
                        setShowAllBeats((prev) => !prev);
                        setRevealedChars(fullText.length);
                      }}
                      className="btn-ghost cr-btn-compact"
                      style={{ padding: '2px 7px', fontSize: '11.5px' }}
                    >
                      {showAllBeats ? 'Single Beat' : 'All Beats'}
                    </button>
                  </div>
                ) : (
                  <span />
                )}

                {footerMeta && <div className="cr-tx-meta-slot">{footerMeta}</div>}
              </div>
            )}
          </motion.section>
        )}
      </AnimatePresence>
    </div>
  );
};

export const TransmissionBriefing: React.FC<TransmissionBriefingProps> = memo(
  ({
    transmissionKey,
    channelLabel,
    beats,
    mode,
    defaultCollapsed = false,
    skipLabel,
    onSkipOrDeploy,
    footerMeta,
  }) => {
    const resolvedSkipLabel =
      skipLabel ?? (mode === 'problem' ? 'Skip / Deploy to Problem' : 'Skip Brief');

    return (
      <TransmissionInner
        key={transmissionKey}
        channelLabel={channelLabel}
        beats={beats}
        mode={mode}
        defaultCollapsed={defaultCollapsed}
        skipLabel={resolvedSkipLabel}
        onSkipOrDeploy={onSkipOrDeploy}
        footerMeta={footerMeta}
      />
    );
  }
);
TransmissionBriefing.displayName = 'TransmissionBriefing';
