import { getSpeakerTone, WarfareTone } from '../components/warfare/warfareUtils';

export interface TransmissionBeat {
  id: string;
  speaker: string;
  tone: WarfareTone;
  text: string;
}

export interface ParsedProblemNarrative {
  hasTransmission: boolean;
  channelLabel: string;
  beats: TransmissionBeat[];
  taskMarkdown: string;
}

function stripForbiddenMarkers(input: string): string {
  return input
    .replace(/\s*\/\/\s*/g, ' ')
    .replace(/\[?\b\d{2}:\d{2}(?::\d{2})?\b\]?/g, '')
    .replace(/\s{2,}/g, ' ')
    .trim();
}

function stripOuterQuotes(input: string): string {
  const trimmed = input.trim();
  if (
    (trimmed.startsWith('"') && trimmed.endsWith('"')) ||
    (trimmed.startsWith("'") && trimmed.endsWith("'"))
  ) {
    return trimmed.slice(1, -1).trim();
  }
  return trimmed;
}

function truncateCleanly(text: string, maxLen: number): string {
  const clean = stripForbiddenMarkers(text);
  if (clean.length <= maxLen) return clean;
  const slice = clean.slice(0, maxLen - 1);
  const lastSpace = slice.lastIndexOf(' ');
  const cut = lastSpace > Math.floor(maxLen * 0.55) ? slice.slice(0, lastSpace) : slice;
  return `${cut.replace(/[,:;—-]+$/, '').trim()}…`;
}

function splitSentences(text: string): string[] {
  const clean = stripForbiddenMarkers(text);
  if (!clean) return [];
  const matches = clean.match(/[^.!?]+(?:[.!?]+|$)/g);
  if (!matches) return [clean];
  return matches.map((s) => s.trim()).filter(Boolean);
}

function extractDialoguePrefix(raw: string): { speaker: string; body: string } | null {
  const match = raw.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  if (!match) return null;
  const [, rawSpeaker, body] = match;
  return {
    speaker: stripForbiddenMarkers(rawSpeaker),
    body: stripOuterQuotes(stripForbiddenMarkers(body)),
  };
}

function inferSpeakerFromProse(text: string, fallback: string): string {
  const upper = text.toUpperCase();
  if (upper.includes('VANCE')) return 'CPT. VANCE';
  if (upper.includes('ARIA')) return 'LT. ARIA';
  if (upper.includes('KNOX')) return 'SGT. KNOX';
  if (upper.includes('KANE') || upper.includes('OBSIDIAN ECLIPSE')) return 'OVERWATCH';
  return fallback;
}

function buildScenarioBeats(
  scenarioText: string,
  hookSpeaker: string | null,
  hookBody: string | null
): TransmissionBeat[] {
  const paragraphs = scenarioText
    .split(/\r?\n\s*\r?\n/)
    .map((p) => p.replace(/\r?\n/g, ' ').trim())
    .filter(Boolean);

  const rawChunks: string[] = [];
  for (const para of paragraphs) {
    const sentences = splitSentences(para);
    if (sentences.length <= 2) {
      rawChunks.push(para);
    } else {
      const mid = Math.ceil(sentences.length / 2);
      rawChunks.push(sentences.slice(0, mid).join(' '));
      rawChunks.push(sentences.slice(mid).join(' '));
    }
  }

  const beats: TransmissionBeat[] = [];
  const defaultSpeaker = hookSpeaker || 'IRONHORIZON OPS';

  if (hookBody && hookSpeaker) {
    const hookPrefix = hookBody.slice(0, 32).toLowerCase();
    const alreadyInScenario = rawChunks.some((c) => c.toLowerCase().includes(hookPrefix));
    if (!alreadyInScenario) {
      beats.push({
        id: 'beat-hook',
        speaker: hookSpeaker,
        tone: getSpeakerTone(hookSpeaker),
        text: truncateCleanly(hookBody, 200),
      });
    }
  }

  for (let i = 0; i < rawChunks.length && beats.length < 3; i++) {
    const chunk = rawChunks[i];
    const parsed = extractDialoguePrefix(chunk);
    const speaker = parsed ? parsed.speaker : inferSpeakerFromProse(chunk, defaultSpeaker);
    const text = truncateCleanly(parsed ? parsed.body : chunk, 205);
    if (!text) continue;
    beats.push({
      id: `beat-${beats.length}`,
      speaker,
      tone: getSpeakerTone(speaker),
      text,
    });
  }

  if (beats.length === 1 && beats[0].text.length > 155) {
    const sentences = splitSentences(beats[0].text);
    if (sentences.length >= 2) {
      const mid = Math.ceil(sentences.length / 2);
      const firstHalf = sentences.slice(0, mid).join(' ');
      const secondHalf = sentences.slice(mid).join(' ');
      return [
        { ...beats[0], id: 'beat-0', text: firstHalf },
        {
          id: 'beat-1',
          speaker: inferSpeakerFromProse(secondHalf, beats[0].speaker),
          tone: getSpeakerTone(inferSpeakerFromProse(secondHalf, beats[0].speaker)),
          text: secondHalf,
        },
      ];
    }
  }

  return beats.slice(0, 3);
}

/**
 * Separates a problem's Field Scenario narrative into compact transmission beats
 * while keeping the exact `### Your Task` rules intact and unedited.
 */
export function parseProblemNarrative(
  description: string,
  opts?: { missionHook?: string; sectorCode?: string; missionCodename?: string }
): ParsedProblemNarrative {
  const sectorTag = opts?.sectorCode ? `SECTOR ${opts.sectorCode}` : 'FIELD BRIEF';
  const codenameTag = opts?.missionCodename
    ? stripForbiddenMarkers(opts.missionCodename)
    : '';
  const channelLabel = codenameTag
    ? `INCOMING TRANSMISSION · ${sectorTag}`
    : `INCOMING TRANSMISSION · ${sectorTag}`;

  const hookParsed = opts?.missionHook ? extractDialoguePrefix(opts.missionHook) : null;
  const hookSpeaker = hookParsed?.speaker ?? null;
  const hookBody = hookParsed?.body ?? (opts?.missionHook ? stripForbiddenMarkers(opts.missionHook) : null);

  const match = description.match(
    /(?:^|\r?\n)###\s*Field Scenario\s*\r?\n+([\s\S]*?)\r?\n+(###\s*Your Task[\s\S]*)$/i
  );

  if (match) {
    const [, scenarioRaw, taskMarkdown] = match;
    const beats = buildScenarioBeats(scenarioRaw, hookSpeaker, hookBody);
    if (beats.length > 0) {
      return {
        hasTransmission: true,
        channelLabel,
        beats,
        taskMarkdown: taskMarkdown.trim(),
      };
    }
  }

  if (hookBody) {
    const speaker = hookSpeaker || 'IRONHORIZON OPS';
    return {
      hasTransmission: true,
      channelLabel,
      beats: [
        {
          id: 'beat-hook-only',
          speaker,
          tone: getSpeakerTone(speaker),
          text: truncateCleanly(hookBody, 205),
        },
      ],
      taskMarkdown: description,
    };
  }

  return {
    hasTransmission: false,
    channelLabel: '',
    beats: [],
    taskMarkdown: description,
  };
}

/**
 * Converts a Warfare sector's `storyBrief` script into compact interactive transmission beats.
 */
export function parseSectorTransmission(
  storyBrief: string,
  sectorCode: string
): { channelLabel: string; beats: TransmissionBeat[] } {
  const lines = storyBrief
    .split(/\r?\n/)
    .map((l) => l.trim())
    .filter(Boolean);

  let channelLabel = `SECTOR ${sectorCode} · FIELD TRANSMISSION`;
  const beats: TransmissionBeat[] = [];

  for (const line of lines) {
    if (line.startsWith('[') && line.endsWith(']')) {
      const slug = stripForbiddenMarkers(line.slice(1, -1));
      if (slug) {
        channelLabel = `${sectorCode} · ${slug}`;
      }
      continue;
    }

    const parsed = extractDialoguePrefix(line);
    if (parsed) {
      beats.push({
        id: `sec-beat-${beats.length}`,
        speaker: parsed.speaker,
        tone: getSpeakerTone(parsed.speaker),
        text: truncateCleanly(parsed.body, 215),
      });
    } else {
      const clean = truncateCleanly(line, 215);
      if (clean) {
        beats.push({
          id: `sec-beat-${beats.length}`,
          speaker: 'IRONHORIZON OPS',
          tone: 'neutral',
          text: clean,
        });
      }
    }
  }

  if (beats.length > 4) {
    const head = beats.slice(0, 3);
    const tail = beats[beats.length - 1];
    return { channelLabel, beats: [...head, tail] };
  }

  return { channelLabel, beats };
}
