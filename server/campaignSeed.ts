import { getDb } from './db.ts';
import { generateStarterBoilerplate } from './executor/codeHarness.ts';
import { Difficulty, FunctionSignature, ProblemType } from './types.ts';
import { getBattleTier } from './utils/battleTiers.ts';
import { WARFARE_SECTORS } from './warfareAgents.ts';
import { WARFARE_MISSIONS } from './warfareMissions.ts';
import { WARFARE_PLAYABLE_PROBLEMS } from './warfareProblems.ts';

interface CampaignSeedProblem {
  id: string;
  title: string;
  slug: string;
  difficulty: Difficulty;
  problemRating: number;
  complexityConstraint: string | null;
  category: string;
  tags: string[];
  timeLimitMs: number;
  memoryLimitMb: number;
  problemType: ProblemType;
  functionSignature: FunctionSignature;
  description: string;
  inputFormat: string;
  outputFormat: string;
  examples: Array<{ input: string; output: string; explanation?: string }>;
  constraints: string[];
  hints: string[];
  sampleTestCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    explanation?: string;
    matchAnyLine?: boolean;
  }>;
  hiddenTestCases: Array<{
    id: string;
    input: string;
    expectedOutput: string;
    matchAnyLine?: boolean;
  }>;
}

interface CampaignSectorSeed {
  id: string;
  code: string;
  orderIndex: number;
  title: string;
  subtitle: string;
  codename: string;
  storyBrief: string;
  topics: string[];
  prerequisites: string[];
  isSkippable: boolean;
  isMandatory: boolean;
  mapX: number;
  mapY: number;
  badgeTitle: string;
  themeColor: string;
}

interface CampaignMissionSeed {
  id: string;
  sectorId: string;
  problemId: string;
  orderIndex: number;
  missionType: 'main' | 'side_quest' | 'boss';
  codename: string;
  storyHook: string;
  xpReward: number;
}

const CAMPAIGN_PROBLEMS: CampaignSeedProblem[] = [
  // SECTOR 0 — BOOTCAMP: ZERO-DAY ORIENTATION (Skippable Basics)
  {
    id: 'camp-boot-1',
    title: 'Bootcamp 01: First Signal (Hello World)',
    slug: 'bootcamp-first-signal-hello-world',
    difficulty: 'Easy',
    problemRating: 800,
    complexityConstraint: '<= O(1)',
    category: 'Bootcamp',
    tags: ['Basics', 'I/O', 'Bootcamp'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'stdio',
    functionSignature: { functionName: 'solve', params: [], returnType: 'void' },
    description:
      '### Field Scenario\n\n' +
      'Midnight frost rattles the blast shutters of Outpost Zero as Viktor Kane\'s sudden blackout attack plunges the whole base into darkness. Emergency red bulbs flicker back on across the command room while snow beats against the roof, and Captain Vance barks for an immediate comms check before Obsidian Eclipse scouts reach the valley. Across the console, Lt. Aria finishes hot-wiring Field Radio Alpha so we can reconnect with Relay Station Bravo and Command.\n\n' +
      'The dead screen finally blinks awake, waiting for one clean test signal to confirm our antenna is alive. No input comes in on this first drill—just send our exact startup greeting so Command locks onto Outpost Zero and opens our tactical channel for the night ahead.\n\n' +
      '### Your Task\n\n' +
      'Print the exact phrase `Hello, Code Royale!` to standard output.\n\n' +
      'Make sure every letter, capital letter, comma, single space, and exclamation mark matches exactly—do not print any extra words or blank lines around it.',
    inputFormat: 'There is no input for this mission.',
    outputFormat:
      'Print the exact single line `Hello, Code Royale!` to standard output (matching spelling, spaces, capitalization, and punctuation).',
    examples: [
      {
        input: '',
        output: 'Hello, Code Royale!',
        explanation:
          'No input is given. Printing the exact phrase "Hello, Code Royale!" confirms that the radio link is active.',
      },
    ],
    constraints: ['Time complexity: O(1)'],
    hints: [
      'In JavaScript use console.log("Hello, Code Royale!"), in Python use print("Hello, Code Royale!"), in Java use System.out.println("Hello, Code Royale!"), and in C++ use cout << "Hello, Code Royale!\\n".',
      'Double-check the comma after "Hello", the single spaces between words, the capital letters, and the exclamation mark at the end.',
    ],
    sampleTestCases: [
      {
        id: 'tc-boot-1-s1',
        input: '',
        expectedOutput: 'Hello, Code Royale!',
        explanation: 'Exact calibration beacon string.',
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-boot-1-h1',
        input: '',
        expectedOutput: 'Hello, Code Royale!',
      },
    ],
  },
  {
    id: 'camp-boot-2',
    title: 'Bootcamp 02: Supply Drop Calculator',
    slug: 'bootcamp-supply-drop-calculator',
    difficulty: 'Easy',
    problemRating: 820,
    complexityConstraint: '<= O(1)',
    category: 'Bootcamp',
    tags: ['Basics', 'Arithmetic', 'Variables'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'supplyTotal',
      params: [
        { name: 'a', type: 'int' },
        { name: 'b', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'With Field Radio Alpha humming again, heavy cargo parachutes snap open above the snowy landing zone just outside Outpost Zero\'s perimeter fence. Two emergency supply crates skid to a halt under the floodlights, and Sgt. Knox waves you over from the bunker doorway with a frost-covered clipboard while Captain Vance scans the dark ridge for incoming enemy patrols.\n\n' +
      'Before the squad packs up to move north, Knox needs an exact medical-kit headcount across both drops. Your `supplyTotal(a, b)` function receives two whole numbers `a` and `b` representing the kit counts (or negative adjustments for damaged gear) logged on each crate, and returning their combined total lets Knox finish loading our rucksacks on time.\n\n' +
      '### Your Task\n\n' +
      'You are given two whole numbers (integers), `a` and `b`, passed into the `supplyTotal(a, b)` function. Return their sum, `a + b`.\n\n' +
      'Note that either number can be positive, zero, or negative (for example, when missing or damaged kits are logged as a negative adjustment), so simply add them together as standard integers.',
    inputFormat: 'Two whole numbers (integers) `a` and `b` passed directly into `supplyTotal(a, b)`.',
    outputFormat: 'Return a single integer equal to `a + b`.',
    examples: [
      {
        input: '12\n18',
        output: '30',
        explanation: 'Adding the two crate counts gives 12 + 18 = 30 medical kits.',
      },
      {
        input: '0\n45',
        output: '45',
        explanation: 'The first crate has 0 kits and the second has 45, giving 0 + 45 = 45.',
      },
    ],
    constraints: ['-10^6 <= a, b <= 10^6'],
    hints: [
      'Use the addition operator (+) to add a and b, then return the resulting integer directly.',
    ],
    sampleTestCases: [
      { id: 'tc-boot-2-s1', input: '12\n18', expectedOutput: '30' },
      { id: 'tc-boot-2-s2', input: '0\n45', expectedOutput: '45' },
    ],
    hiddenTestCases: [
      { id: 'tc-boot-2-h1', input: '-15\n40', expectedOutput: '25' },
      { id: 'tc-boot-2-h2', input: '500\n750', expectedOutput: '1250' },
    ],
  },
  {
    id: 'camp-boot-3',
    title: 'Bootcamp 03: Threat Level Classifier',
    slug: 'bootcamp-threat-level-classifier',
    difficulty: 'Easy',
    problemRating: 850,
    complexityConstraint: '<= O(1)',
    category: 'Bootcamp',
    tags: ['Basics', 'Conditionals'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'classifyThreat',
      params: [{ name: 'score', type: 'int' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\n' +
      'Minutes after Knox hauls the supply crates indoors, radar alarms chirp across Outpost Zero\'s watchtower console as scout drones lift off into the freezing sky. Captain Vance leans over the glowing display while Lt. Aria patches in live heat scans from the northern ridge, where shadowy silhouettes are already testing our outer wire under Viktor Kane\'s orders.\n\n' +
      'Each drone sweep feeds back a single danger rating `score` from `0` to `100`, and Vance cannot afford to waste flare rounds on wind noise or miss a real raid. Running `score` through `classifyThreat(score)` turns the raw number into a clear threat label so the outpost knows whether to hold fire, ready weapons, or sound the full alarm.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `score`, return one of three uppercase labels using these exact rules:\n' +
      '- Return `"LOW"` if `score` is less than `40` (`0` through `39`).\n' +
      '- Return `"ELEVATED"` if `score` is at least `40` and at most `79` (`40` through `79`).\n' +
      '- Return `"CRITICAL"` if `score` is `80` or higher (`80` through `100`).\n\n' +
      'Watch the exact boundary numbers carefully (`40` is `"ELEVATED"` and `80` is `"CRITICAL"`), and make sure your returned word is in ALL CAPS.',
    inputFormat: 'A single integer `score` between `0` and `100` passed into `classifyThreat(score)`.',
    outputFormat: 'Return one of the exact uppercase strings: `"LOW"`, `"ELEVATED"`, or `"CRITICAL"`.',
    examples: [
      {
        input: '25',
        output: 'LOW',
        explanation: '25 is less than 40, so the threat label is "LOW".',
      },
      {
        input: '64',
        output: 'ELEVATED',
        explanation: '64 falls between 40 and 79 (inclusive), so the threat label is "ELEVATED".',
      },
      {
        input: '92',
        output: 'CRITICAL',
        explanation: '92 is 80 or greater, so the threat label is "CRITICAL".',
      },
    ],
    constraints: ['0 <= score <= 100'],
    hints: [
      'Use an if, else if, and else chain to test which range score falls into.',
      'Check your boundary comparisons (< vs <=) carefully so 39 returns "LOW", 40 returns "ELEVATED", and 80 returns "CRITICAL".',
    ],
    sampleTestCases: [
      { id: 'tc-boot-3-s1', input: '25', expectedOutput: 'LOW' },
      { id: 'tc-boot-3-s2', input: '64', expectedOutput: 'ELEVATED' },
    ],
    hiddenTestCases: [
      { id: 'tc-boot-3-h1', input: '39', expectedOutput: 'LOW' },
      { id: 'tc-boot-3-h2', input: '40', expectedOutput: 'ELEVATED' },
      { id: 'tc-boot-3-h3', input: '80', expectedOutput: 'CRITICAL' },
    ],
  },
  {
    id: 'camp-boot-4',
    title: 'Bootcamp 04: Beacon Countdown Sum',
    slug: 'bootcamp-beacon-countdown-sum',
    difficulty: 'Easy',
    problemRating: 880,
    complexityConstraint: '<= O(n)',
    category: 'Bootcamp',
    tags: ['Basics', 'Loops', 'Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'sumOneToN',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'A blinding snow squall slams into Outpost Zero, swallowing the outer guard posts in freezing static right as Bravo Squad\'s patrol misses its radio check-in. Sgt. Knox cranks open the rooftop rescue beacon while Captain Vance watches the backup power gauge flicker, determined to guide every stranded soldier back inside the fence before Viktor Kane\'s strike teams close in.\n\n' +
      'The beacon fires a series of `n` numbered signal pulses out into the storm, where pulse `1` has strength `1`, pulse `2` has strength `2`, and each pulse climbs by one up to pulse `n`. Calculating the combined strength in `sumOneToN(n)` lets Knox confirm the emergency generator can handle the full rescue broadcast without blowing our last fuse.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, calculate and return the total sum of all whole numbers from `1` through `n`: `1 + 2 + 3 + ... + n`.\n\n' +
      'If `n` is `0` (or negative), no pulses are fired, so return `0`.',
    inputFormat: 'A single integer `n` passed into `sumOneToN(n)`.',
    outputFormat: 'Return a single integer equal to the sum `1 + 2 + ... + n` (or `0` when `n <= 0`).',
    examples: [
      {
        input: '5',
        output: '15',
        explanation: 'Adding every whole number from 1 to 5 gives 1 + 2 + 3 + 4 + 5 = 15.',
      },
      {
        input: '10',
        output: '55',
        explanation: 'Adding every whole number from 1 to 10 gives 1 + 2 + 3 + 4 + 5 + 6 + 7 + 8 + 9 + 10 = 55.',
      },
    ],
    constraints: ['0 <= n <= 10^4'],
    hints: [
      'Start a running total at 0, then loop from 1 up to n and add each number to the total.',
      'Bonus shortcut: the sum of integers from 1 to n is always equal to n * (n + 1) / 2, which calculates the answer in one step.',
    ],
    sampleTestCases: [
      { id: 'tc-boot-4-s1', input: '5', expectedOutput: '15' },
      { id: 'tc-boot-4-s2', input: '10', expectedOutput: '55' },
    ],
    hiddenTestCases: [
      { id: 'tc-boot-4-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-boot-4-h2', input: '100', expectedOutput: '5050' },
    ],
  },
  {
    id: 'camp-boot-5',
    title: 'Bootcamp Side Quest: Radio Mirror Cipher',
    slug: 'bootcamp-radio-mirror-cipher',
    difficulty: 'Easy',
    problemRating: 900,
    complexityConstraint: '<= O(n)',
    category: 'Bootcamp',
    tags: ['Basics', 'Strings', 'Two Pointers'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'reverseCallsign',
      params: [{ name: 's', type: 'string' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\n' +
      'Just as Outpost Zero\'s perimeter holds steady, every speaker in the bunker spits harsh static and Viktor Kane\'s mocking voice breaks straight over our secured channel. Seconds later, a line of scrambled scout callsigns flashes onto Lt. Aria\'s screen—every word deliberately written backwards to slow our team down while Obsidian Eclipse fortifies the northern border highway.\n\n' +
      'Captain Vance signals you to strip away Kane\'s taunt before his scouts slip out of range. Passing the intercepted callsign `s` into `reverseCallsign(s)` flips the characters back into readable order, revealing where Kane\'s border patrols are digging in next so our squad can roll out for the Northern Border Wall.\n\n' +
      '### Your Task\n\n' +
      'Given a string `s`, return a new string with all of its characters in reverse order—so the last character becomes first, the second-to-last becomes second, and the first character moves to the very end.\n\n' +
      'Keep every character exactly as given, including capital letters, underscores, and symbols. If `s` has only one character, reversing it simply returns that same character.',
    inputFormat: 'A non-empty string `s` passed into `reverseCallsign(s)`.',
    outputFormat: 'Return a string containing the exact characters of `s` in backwards order.',
    examples: [
      {
        input: 'GHOST',
        output: 'TSOHG',
        explanation: 'Reading "GHOST" from right to left gives T, S, O, H, G, which forms "TSOHG".',
      },
      {
        input: 'VANGUARD',
        output: 'DRAUGNAV',
        explanation: 'Reading "VANGUARD" from right to left reverses every letter to give "DRAUGNAV".',
      },
    ],
    constraints: ['1 <= s.length <= 10^4'],
    hints: [
      'Start with an empty result string, then loop backwards from the last index down to index 0, adding each character one by one.',
      'Alternatively, put the characters into a list, swap characters from both ends moving toward the center, and join them back into a string.',
    ],
    sampleTestCases: [
      { id: 'tc-boot-5-s1', input: 'GHOST', expectedOutput: 'TSOHG' },
      { id: 'tc-boot-5-s2', input: 'ALPHA', expectedOutput: 'AHPLA' },
    ],
    hiddenTestCases: [
      { id: 'tc-boot-5-h1', input: 'CODE_ROYALE', expectedOutput: 'ELAYOR_EDOC' },
      { id: 'tc-boot-5-h2', input: 'X', expectedOutput: 'X' },
    ],
  },

  // SECTOR 1 — CIPHER PRIME: NUMBER THEORY (Mandatory Gatekeeper)
  {
    id: 'camp-nt-1',
    title: 'Channel Parity Gate',
    slug: 'nt-parity-radar-mod-2',
    difficulty: 'Easy',
    problemRating: 860,
    complexityConstraint: '<= O(1)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Math'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'checkParity',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'string',
    },
    description:
      '### Field Scenario\n\n' +
      'Our armored trucks roll into the frozen pines below the Northern Border Wall, where floodlit concrete towers and steel gates block the main road east. Huddled over the back bench, Lt. Aria splices into the perimeter fence\'s relay box while snow swirls through the headlights, warning Captain Vance that Obsidian Eclipse mixed decoy pings into every incoming radio stream.\n\n' +
      'Before the squad slips up to the outer gate, Aria spots the rule built into the border wiring: friendly squad channels always carry even channel IDs, while Viktor Kane\'s traps always use odd ones. Sorting each incoming integer ID `n` cleanly into `"EVEN"` or `"ODD"` keeps the fence alarms silent and opens our approach to the wall.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, return `"EVEN"` if `n` is even, or `"ODD"` if `n` is odd.\n\n' +
      'An **even** number divides into two equal whole parts with nothing left over (including `0` and negative even numbers like `-100`), while an **odd** number always leaves `1` left over (including negative odd numbers like `-7`). Make sure your returned word is in ALL CAPS.',
    inputFormat: 'A single integer `n` (positive, zero, or negative) passed into `checkParity(n)`.',
    outputFormat: 'Return the exact uppercase string `"EVEN"` or `"ODD"`.',
    examples: [
      {
        input: '42',
        output: 'EVEN',
        explanation: '42 splits evenly into 2 * 21 with nothing left over, so return "EVEN".',
      },
      {
        input: '17',
        output: 'ODD',
        explanation: '17 does not divide evenly by 2 (17 = 2 * 8 with 1 left over), so return "ODD".',
      },
      {
        input: '-7',
        output: 'ODD',
        explanation: 'A minus sign does not change whether a number is even or odd. Since 7 is odd, -7 is also "ODD".',
      },
    ],
    constraints: ['-10^9 <= n <= 10^9'],
    hints: [
      'Use the remainder operator (%) with 2. Checking whether n % 2 === 0 works cleanly for positive numbers, zero, and negative numbers alike.',
      'Be careful not to check n % 2 === 1 for odd numbers—in languages like JavaScript, Java, and C++, (-7) % 2 evaluates to -1 instead of 1.',
    ],
    sampleTestCases: [
      { id: 'tc-nt-1-s1', input: '42', expectedOutput: 'EVEN' },
      { id: 'tc-nt-1-s2', input: '17', expectedOutput: 'ODD' },
    ],
    hiddenTestCases: [
      { id: 'tc-nt-1-h1', input: '0', expectedOutput: 'EVEN' },
      { id: 'tc-nt-1-h2', input: '-7', expectedOutput: 'ODD' },
      { id: 'tc-nt-1-h3', input: '-100', expectedOutput: 'EVEN' },
    ],
  },
  {
    id: 'camp-nt-2',
    title: 'Terminal Digit Extractor',
    slug: 'nt-last-digit-interceptor',
    difficulty: 'Easy',
    problemRating: 900,
    complexityConstraint: '<= O(1)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Digits'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'lastDigit',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Crouched behind an abandoned snowplow beside the Northern Border Wall checkpoint, our squad watches armored Obsidian Eclipse supply trucks rumble past the heavy barriers toward the prime-locked gates. Lt. Aria pulls a burst of route sheets off a passing truck\'s short-range scanner, while Sgt. Knox frowns at the long, noisy ID numbers scrolling across his wrist screen.\n\n' +
      'Aria cracks Kane\'s disguise in seconds: almost every digit in a truck\'s integer ID `n` is meaningless clutter, and the vehicle\'s real drop-bay code is always hidden in the very last digit. Pulling out that single rightmost digit from `n` strips away the noise and shows Captain Vance which border bay holds the enemy\'s spare gate keys.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, extract and return its **last digit**—the single rightmost decimal digit in the ones place—as a non-negative integer from `0` to `9`.\n\n' +
      'If `n` is negative, ignore the minus sign so the returned digit is still positive or zero. For example, `-1204` has a last digit of `4` (not `-4`), and `0` has a last digit of `0`.',
    inputFormat: 'A single integer `n` (positive, zero, or negative) passed into `lastDigit(n)`.',
    outputFormat: 'Return a single integer from `0` to `9` representing the last digit of `|n|`.',
    examples: [
      {
        input: '4839',
        output: '9',
        explanation: 'Looking at 4839, the rightmost digit in the ones place is 9.',
      },
      {
        input: '-1204',
        output: '4',
        explanation: 'Ignoring the minus sign gives 1204, whose rightmost digit is 4.',
      },
    ],
    constraints: ['-10^9 <= n <= 10^9'],
    hints: [
      'First take the absolute value of n (such as Math.abs(n) in JavaScript or abs(n) in Python) so negative inputs become positive.',
      'The remainder when dividing a non-negative integer by 10 (abs(n) % 10) always gives its rightmost digit.',
    ],
    sampleTestCases: [
      { id: 'tc-nt-2-s1', input: '4839', expectedOutput: '9' },
      { id: 'tc-nt-2-s2', input: '-1204', expectedOutput: '4' },
    ],
    hiddenTestCases: [
      { id: 'tc-nt-2-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-nt-2-h2', input: '1000', expectedOutput: '0' },
      { id: 'tc-nt-2-h3', input: '7', expectedOutput: '7' },
    ],
  },
  {
    id: 'camp-nt-3',
    title: 'Warhead Integrity Checksum',
    slug: 'nt-checksum-core-sum-of-digits',
    difficulty: 'Easy',
    problemRating: 960,
    complexityConstraint: '<= O(log n)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Digits', 'Loops'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'sumOfDigits',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Inside a cramped maintenance bunker along the Northern Border Wall, Sgt. Knox kneels beside a captured warhead relay humming behind cracked glass, wire cutters hovering inches from the main bundle. Viktor Kane\'s engineers slipped fake arming codes alongside genuine service tags, hoping a rushed breach team will cut the wrong line and bring the whole checkpoint down.\n\n' +
      'Knox refuses to move a muscle until you verify the integer safety code `n` stamped across the casing. Every real code matches its **digit checksum**—the total you get by adding every single decimal digit of `n` together—so returning that sum lets Knox spot the trap, disarm the relay cleanly, and push our squad deeper along the border wall.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, compute and return the sum of all decimal digits of `n`.\n\n' +
      'If `n` is negative, ignore the minus sign and add its digits normally (for example, `-777` gives `7 + 7 + 7 = 21`). If `n` is `0`, its only digit is `0`, so return `0`.',
    inputFormat: 'A single integer `n` (positive, zero, or negative) passed into `sumOfDigits(n)`.',
    outputFormat: 'Return a single non-negative integer equal to the sum of all digits in `|n|`.',
    examples: [
      {
        input: '9045',
        output: '18',
        explanation: 'The digits of 9045 are 9, 0, 4, and 5. Adding them gives 9 + 0 + 4 + 5 = 18.',
      },
      {
        input: '-777',
        output: '21',
        explanation: 'Ignoring the minus sign leaves 777. Adding its digits gives 7 + 7 + 7 = 21.',
      },
    ],
    constraints: ['-10^9 <= n <= 10^9'],
    hints: [
      'Take the absolute value of n first so you only work with positive digits.',
      'Use a loop: grab the rightmost digit with x % 10, add it to your running sum, and remove that digit using integer division by 10 until x reaches 0.',
    ],
    sampleTestCases: [
      { id: 'tc-nt-3-s1', input: '9045', expectedOutput: '18' },
      { id: 'tc-nt-3-s2', input: '-777', expectedOutput: '21' },
    ],
    hiddenTestCases: [
      { id: 'tc-nt-3-h1', input: '0', expectedOutput: '0' },
      { id: 'tc-nt-3-h2', input: '123456', expectedOutput: '21' },
    ],
  },
  {
    id: 'camp-nt-4',
    title: 'Obsidian Perimeter Seal',
    slug: 'nt-prime-frequency-scanner',
    difficulty: 'Medium',
    problemRating: 1080,
    complexityConstraint: '< O(n)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Primes'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'isPrime',
      params: [{ name: 'n', type: 'int' }],
      returnType: 'boolean',
    },
    description:
      '### Field Scenario\n\n' +
      'Towering blast doors seal the main tunnel through the Northern Border Wall, watched over by twin rotary sentry turrets sweeping the frozen road. Viktor Kane\'s cold voice cuts straight into our earpieces, warning Ghost-7 that his prime frequency lock stands between our squad and Bunker One—and one bad code will spin those gun barrels up in an instant.\n\n' +
      'Captain Vance keeps the team pinned behind concrete dividers while Lt. Aria streams candidate key numbers onto your field laptop. Checking whether each integer `n` is truly a prime number lets you feed the genuine override into the Obsidian Perimeter Seal, shutting down the sentry guns and cracking the Northern Border Wall wide open.\n\n' +
      '### Your Task\n\n' +
      'Given an integer `n`, return `true` if `n` is a prime number, and `false` otherwise.\n\n' +
      'A **prime number** is a whole number of at least `2` that can only be divided evenly by `1` and itself (with no remainder). That means `2` is the smallest prime number, while `1`, `0`, and all negative numbers are **not** prime. Keep in mind that `n` can be as large as `1,000,000,000`, so your check needs to run fast.',
    inputFormat: 'A single integer `n` (from `-10^5` up to `10^9`) passed into `isPrime(n)`.',
    outputFormat: 'Return the boolean `true` if `n` is prime, or `false` if it is not.',
    examples: [
      {
        input: '29',
        output: 'true',
        explanation: '29 is at least 2 and its only exact divisors are 1 and 29, so it is prime.',
      },
      {
        input: '1',
        output: 'false',
        explanation: 'Prime numbers must be 2 or greater, so 1 is not prime.',
      },
      {
        input: '51',
        output: 'false',
        explanation: '51 divides evenly by 3 and 17 (3 * 17 = 51), so it is not prime.',
      },
    ],
    constraints: ['-10^5 <= n <= 10^9'],
    hints: [
      'Immediately return false whenever n < 2, and return true when n is 2.',
      'You do not need to test every number up to n - 1. If n is not prime, at least one of its factors is less than or equal to the square root of n—so only test divisors d while d * d <= n.',
    ],
    sampleTestCases: [
      { id: 'tc-nt-4-s1', input: '29', expectedOutput: 'true' },
      { id: 'tc-nt-4-s2', input: '51', expectedOutput: 'false' },
      { id: 'tc-nt-4-s3', input: '1', expectedOutput: 'false' },
    ],
    hiddenTestCases: [
      { id: 'tc-nt-4-h1', input: '2', expectedOutput: 'true' },
      { id: 'tc-nt-4-h2', input: '997', expectedOutput: 'true' },
      { id: 'tc-nt-4-h3', input: '1001', expectedOutput: 'false' },
    ],
  },
  {
    id: 'camp-nt-5',
    title: 'Twin-Clock Carrier Sync',
    slug: 'nt-boss-frequency-sync-gcd',
    difficulty: 'Medium',
    problemRating: 1180,
    complexityConstraint: '<= O(log n)',
    category: 'Number Theory',
    tags: ['Number Theory', 'GCD'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'computeGcd',
      params: [
        { name: 'a', type: 'int' },
        { name: 'b', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'High on the wind-scoured ridge above the Northern Border Wall, thick ice coats two allied relay dishes fighting to hold our tactical link open through Obsidian Eclipse jamming. Static starts chewing through Captain Vance\'s orders as Sgt. Knox climbs the frozen ladder, shouting that the twin satellite clocks have drifted out of step and will kill our signal on the next beat.\n\n' +
      'Both clocks tick along repeating cycles given by the integers `a` and `b`, and Knox can only lock them together again using the largest time unit that fits evenly into both cycles. Finding that shared unit from `a` and `b` steadies our encrypted radio link and keeps the squad connected to Command during the border assault.\n\n' +
      '### Your Task\n\n' +
      'Given two integers `a` and `b`, return their **Greatest Common Divisor (GCD)**—the largest positive whole number that divides both `|a|` and `|b|` evenly with no remainder.\n\n' +
      'Ignore any minus signs on `a` or `b` so the answer is never negative. If one of the numbers is `0`, every positive integer divides `0` evenly, so the GCD is simply the absolute value of the other number (and if both are `0`, return `0`).',
    inputFormat: 'Two integers `a` and `b` (positive, zero, or negative) passed into `computeGcd(a, b)`.',
    outputFormat: 'Return a single non-negative integer equal to the greatest common divisor of `|a|` and `|b|`.',
    examples: [
      {
        input: '48\n18',
        output: '6',
        explanation: 'The positive divisors of 48 are 1, 2, 3, 4, 6, 8, 12, 16, 24, 48, and for 18 they are 1, 2, 3, 6, 9, 18. The largest number in both lists is 6.',
      },
      {
        input: '0\n25',
        output: '25',
        explanation: 'Every positive integer divides 0 evenly, so the largest divisor shared by 0 and 25 is 25.',
      },
    ],
    constraints: ['-10^9 <= a, b <= 10^9'],
    hints: [
      'Convert both a and b to their absolute values first so you only work with non-negative numbers.',
      'Checking every divisor up to min(a, b) is too slow for numbers up to 10^9. Instead, use the Euclidean algorithm: repeatedly replace (a, b) with (b, a % b) until b reaches 0, then return a.',
    ],
    sampleTestCases: [
      { id: 'tc-nt-5-s1', input: '48\n18', expectedOutput: '6' },
      { id: 'tc-nt-5-s2', input: '0\n25', expectedOutput: '25' },
    ],
    hiddenTestCases: [
      { id: 'tc-nt-5-h1', input: '1071\n462', expectedOutput: '21' },
      { id: 'tc-nt-5-h2', input: '17\n31', expectedOutput: '1' },
    ],
  },
  {
    id: 'camp-nt-6',
    title: 'Phantom Prime Decoy',
    slug: 'nt-side-rogue-prime-beacon',
    difficulty: 'Easy',
    problemRating: 1020,
    complexityConstraint: '<= O(n log log n)',
    category: 'Number Theory',
    tags: ['Number Theory', 'Primes', 'Constructive'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'anyPrimeInRange',
      params: [
        { name: 'low', type: 'int' },
        { name: 'high', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Before our breach team sprints across the floodlit snow beneath the Northern Border Wall, Captain Vance spots two Obsidian Eclipse listening dishes swinging straight toward our hiding spot. Sgt. Knox props a spare portable transmitter behind a snowdrift, ready to drown Viktor Kane\'s scanners in false radio traffic and pull the guard searchlights down the far side of the valley.\n\n' +
      'Lt. Aria pins down a clean broadcast band stretching from `low` through `high`, warning that only a true prime channel will fool Kane\'s automated filters long enough to work. Picking any valid prime number inside that range lights up our phantom decoy beacon and buys the squad a quiet crossing window toward the main gate.\n\n' +
      '### Your Task\n\n' +
      'Given two integers `low` and `high`, find and return **any prime number** `p` inside the inclusive range from `low` to `high` (`low <= p <= high`). Remember that a prime number is a whole number of at least `2` that is only divisible by `1` and itself.\n\n' +
      '**Multiple Valid Answers:** You are guaranteed that at least one prime number exists in `[low, high]`. When more than one prime sits inside that range, returning **any one** of them is accepted.',
    inputFormat:
      'Two positive integers `low` and `high` (`low <= high`) passed into `anyPrimeInRange(low, high)`. At least one prime is guaranteed to exist in `[low, high]`.',
    outputFormat: 'Return any prime integer `p` such that `low <= p <= high`.',
    examples: [
      {
        input: '10\n20',
        output: '11',
        explanation: 'The prime numbers from 10 to 20 are 11, 13, 17, and 19. Returning 11 (or any of the other three) is accepted.',
      },
    ],
    constraints: ['1 <= low <= high <= 100'],
    hints: [
      'Write a small helper function that checks whether a single integer is prime.',
      'Loop from low up to high one number at a time, and return the very first number that passes your prime check.',
    ],
    sampleTestCases: [
      {
        id: 'tc-nt-6-s1',
        input: '10\n20',
        expectedOutput: '11\n13\n17\n19',
        explanation: 'Any prime in [10, 20] passes.',
        matchAnyLine: true,
      },
      {
        id: 'tc-nt-6-s2',
        input: '1\n10',
        expectedOutput: '2\n3\n5\n7',
        explanation: 'Any prime in [1, 10] passes.',
        matchAnyLine: true,
      },
    ],
    hiddenTestCases: [
      {
        id: 'tc-nt-6-h1',
        input: '20\n30',
        expectedOutput: '23\n29',
        matchAnyLine: true,
      },
      {
        id: 'tc-nt-6-h2',
        input: '90\n100',
        expectedOutput: '97',
        matchAnyLine: true,
      },
    ],
  },

  {
    id: 'camp-bs-1',
    title: 'Missile Bank Target Lock',
    slug: 'linear-front-radar-lock-binary-search',
    difficulty: 'Easy',
    problemRating: 1150,
    complexityConstraint: '<= O(log n)',
    category: 'Binary Search',
    tags: ['Binary Search', 'Array'],
    timeLimitMs: 1500,
    memoryLimitMb: 128,
    problemType: 'function',
    functionSignature: {
      functionName: 'binarySearch',
      params: [
        { name: 'nums', type: 'int[]' },
        { name: 'target', type: 'int' },
      ],
      returnType: 'int',
    },
    description:
      '### Field Scenario\n\n' +
      'Heavy blast doors slam shut behind our squad as we push deep into Fortress IronCore\'s subterranean corridor, where razor-thin crimson lasers crisscross the steel catwalk ahead of the missile bay. Warning sirens throb in the tunnel while Viktor Kane\'s launch countdown marches closer, and Captain Vance waves you straight to the wall console before the corridor defenses lock the room down.\n\n' +
      'Inside the firing bank, Lt. Aria pulls up the targeting frequency list `nums`, sorted cleanly from smallest to largest with no duplicate entries, along with the exact frequency `target` we need to kill. Pinpointing where `target` sits inside `nums` before the security sweep resets shuts off the laser grid and lets Sgt. Knox move the team into the silo chamber.\n\n' +
      '### Your Task\n\n' +
      'Given the sorted integer array `nums` (strictly ascending with no duplicates) and an integer `target`, locate `target` and return its **0-based index** (meaning the first element is at index `0`, the second at index `1`, and so on). If `target` does not appear anywhere in `nums`, return `-1`.\n\n' +
      'Because the corridor timer is running down, your solution should take advantage of the sorted order to find `target` quickly instead of checking every element one by one.',
    inputFormat:
      'A strictly increasing (sorted, no duplicates) integer array `nums` and an integer `target` passed into `binarySearch(nums, target)`.',
    outputFormat: 'Return the 0-based integer index of `target` inside `nums`, or `-1` if it is not found.',
    examples: [
      {
        input: '[-1,0,3,5,9,12]\n9',
        output: '4',
        explanation: 'Using 0-based positions: index 0 is -1, index 1 is 0, index 2 is 3, index 3 is 5, and index 4 is 9. Since 9 sits at index 4, return 4.',
      },
      {
        input: '[-1,0,3,5,9,12]\n2',
        output: '-1',
        explanation: 'The number 2 does not exist anywhere in [-1, 0, 3, 5, 9, 12], so return -1.',
      },
    ],
    constraints: ['1 <= nums.length <= 10^4', 'nums is strictly ascending'],
    hints: [
      'Use binary search: track the active search range with two pointers, lo = 0 and hi = nums.length - 1, and inspect the middle index mid = (lo + hi) / 2 using integer division.',
      'If nums[mid] equals target, return mid. If nums[mid] is smaller than target, move lo to mid + 1 to search the right half; otherwise move hi to mid - 1 to search the left half. If lo passes hi, return -1.',
    ],
    sampleTestCases: [
      { id: 'tc-bs-1-s1', input: '[-1,0,3,5,9,12]\n9', expectedOutput: '4' },
      { id: 'tc-bs-1-s2', input: '[-1,0,3,5,9,12]\n2', expectedOutput: '-1' },
    ],
    hiddenTestCases: [
      { id: 'tc-bs-1-h1', input: '[5]\n5', expectedOutput: '0' },
      { id: 'tc-bs-1-h2', input: '[2,4,6,8,10,12]\n12', expectedOutput: '5' },
    ],
  },
];

const CAMPAIGN_SECTORS: CampaignSectorSeed[] = [
  {
    id: 'sec-0',
    code: 'SECTOR 00',
    orderIndex: 0,
    title: 'Bootcamp: Zero-Day Orientation',
    subtitle: 'Foundations, I/O, Variables, Branches & Loops',
    codename: 'OP: FIRST SIGNAL',
    storyBrief:
      '04:00 ZULU. Satellite relay stations went dark across the perimeter. Complete basic combat-coding drills—standard I/O, variables, conditionals, loops, and string reversal—or activate Veteran Bypass to jump directly into Cipher Prime.',
    topics: ['Standard I/O', 'Variables', 'Conditionals', 'Loops', 'Strings'],
    prerequisites: [],
    isSkippable: true,
    isMandatory: false,
    mapX: 8,
    mapY: 50,
    badgeTitle: 'Bootcamp Graduate',
    themeColor: '#38bdf8',
  },
  {
    id: 'sec-1',
    code: 'SECTOR 01',
    orderIndex: 1,
    title: 'Cipher Prime: Number Theory',
    subtitle: 'Modulo Parity, Digit Extraction, Primes & GCD',
    codename: 'OP: CIPHER PRIME',
    storyBrief:
      'Mandatory Entry Gate. Hostile traffic masks itself behind numeric channel IDs and checksums. Master modulo % 2 parity, decimal digit extraction, prime radar sweeps, and Euclidean GCD to breach the outer firewall.',
    topics: ['Modulo (% 2)', 'Last Digit & Sum', 'Prime Scanning', 'Euclidean GCD', 'Match-Any Primes'],
    prerequisites: ['sec-0'],
    isSkippable: false,
    isMandatory: true,
    mapX: 23,
    mapY: 50,
    badgeTitle: 'Cipher Breaker',
    themeColor: '#f59e0b',
  },
  {
    id: 'sec-2',
    code: 'SECTOR 02',
    orderIndex: 2,
    title: 'Linear Front: Core Patterns',
    subtitle: 'Arrays, Prefix Sum, HashMap, Sorting, 2-Pointers, Sliding Window & Binary Search',
    codename: 'OP: IRON LINE',
    storyBrief:
      'Seven interconnected tactical disciplines guard the main highway. Pair HashMaps with Prefix Sums for instant lookups, lock sorted arrays with Two Pointers and Binary Search, and sweep live streams using Sliding Windows.',
    topics: ['Arrays', 'HashMap', 'Prefix Sum', 'Sorting', 'Two Pointers', 'Sliding Window', 'Binary Search'],
    prerequisites: ['sec-1'],
    isSkippable: false,
    isMandatory: true,
    mapX: 40,
    mapY: 50,
    badgeTitle: 'Frontline Tactician',
    themeColor: '#ef4444',
  },
  {
    id: 'sec-3',
    code: 'SECTOR 03',
    orderIndex: 3,
    title: 'Convoy Lines: Linked Lists',
    subtitle: 'Singly/Doubly Lists, Fast-Slow Pointers & Reversal',
    codename: 'OP: CHAIN BREAKER',
    storyBrief:
      'Supply convoys travel along dynamically linked nodes without contiguous memory indices. Master pointer rewiring, cycle detection, and in-place convoy reversal.',
    topics: ['Linked Lists', 'Dummy Head', 'Fast & Slow Pointers', 'In-Place Reversal'],
    prerequisites: ['sec-2'],
    isSkippable: false,
    isMandatory: false,
    mapX: 57,
    mapY: 22,
    badgeTitle: 'Convoy Marshal',
    themeColor: '#a855f7',
  },
  {
    id: 'sec-4',
    code: 'SECTOR 04',
    orderIndex: 4,
    title: 'Ammo Stacks: Stacks, Queues & Heaps',
    subtitle: 'Monotonic Stack, Deques & Priority Queues',
    codename: 'OP: LIFO PROTOCOL',
    storyBrief:
      'Weapon bays demand LIFO precision and prioritized dispatch. Validate balanced control sequences, maintain monotonic horizons, and schedule high-priority targets using Heaps.',
    topics: ['Stacks', 'Queues & Deques', 'Monotonic Stack', 'Priority Queues / Heaps'],
    prerequisites: ['sec-2'],
    isSkippable: false,
    isMandatory: false,
    mapX: 57,
    mapY: 50,
    badgeTitle: 'Quartermaster',
    themeColor: '#f97316',
  },
  {
    id: 'sec-5',
    code: 'SECTOR 05',
    orderIndex: 5,
    title: 'Command Hierarchy: Trees & Tries',
    subtitle: 'Binary Trees, DFS/BFS, BST, LCA & Prefix Tries',
    codename: 'OP: ROOT ACCESS',
    storyBrief:
      'Infiltrate the Citadel’s hierarchical command relay. Traverse deep recursion paths, synchronize level-by-level breadth sweeps, invert mirror nodes, and index callsigns with Tries.',
    topics: ['Binary Trees', 'DFS Traversals', 'Level-Order BFS', 'BST & LCA', 'Tries'],
    prerequisites: ['sec-3', 'sec-4'],
    isSkippable: false,
    isMandatory: false,
    mapX: 73,
    mapY: 32,
    badgeTitle: 'Tree Sentinel',
    themeColor: '#10b981',
  },
  {
    id: 'sec-6',
    code: 'SECTOR 06',
    orderIndex: 6,
    title: 'War Economy: Greedy & Dynamic Programming',
    subtitle: 'Backtracking, Greedy Choice, Memoization & Tabulation DP',
    codename: 'OP: ZERO REGRET',
    storyBrief:
      'Every ration and missile counts. Turn overlapping subproblems into crystal-clear state transitions—from linear DP and Interval Scheduling to Knapsack and Bitmask states.',
    topics: ['Recursion & Backtracking', 'Greedy Intervals', '1D / 2D DP', 'Knapsack', 'LCS / LIS'],
    prerequisites: ['sec-2'],
    isSkippable: false,
    isMandatory: false,
    mapX: 57,
    mapY: 78,
    badgeTitle: 'Grand Strategist',
    themeColor: '#eab308',
  },
  {
    id: 'sec-7',
    code: 'SECTOR 07',
    orderIndex: 7,
    title: 'Signal Network: Graphs & Shortest Paths',
    subtitle: 'Graph BFS/DFS, Topological Sort, DSU & Dijkstra',
    codename: 'OP: MESH STRIKE',
    storyBrief:
      'Recon Theater Online. Unify fragmented squadrons with Disjoint Set Union, schedule attack DAGs with Topological Sort, and compute minimum-latency routes across hostile terrain.',
    topics: ['Graph BFS / DFS', 'Topological Sort', 'Disjoint Set Union', 'Dijkstra / Bellman-Ford', 'MST'],
    prerequisites: ['sec-4', 'sec-5'],
    isSkippable: false,
    isMandatory: false,
    mapX: 84,
    mapY: 48,
    badgeTitle: 'Network Ghost',
    themeColor: '#06b6d4',
  },
  {
    id: 'sec-8',
    code: 'SECTOR 08',
    orderIndex: 8,
    title: 'Omega Citadel: Apex Warfare',
    subtitle: 'Segment Trees, Fenwick Trees, KMP & Network Flow',
    codename: 'OP: OMEGA ENDGAME',
    storyBrief:
      'The final stronghold. Range queries under fire, Fenwick trees, KMP pattern locks, bitmask state compression, and max-flow extraction await Commander deployment.',
    topics: ['Segment Trees', 'Fenwick (BIT)', 'KMP / Z-Algo', 'Bitmask DP', 'Max Flow'],
    prerequisites: ['sec-6', 'sec-7'],
    isSkippable: false,
    isMandatory: false,
    mapX: 93,
    mapY: 72,
    badgeTitle: 'Omega Apex',
    themeColor: '#ec4899',
  },
];

const CAMPAIGN_MISSIONS: CampaignMissionSeed[] = [
  // Sector 0: Bootcamp
  {
    id: 'mis-0-1',
    sectorId: 'sec-0',
    problemId: 'camp-boot-1',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Uplink Handshake',
    storyHook: 'Transmit the activation call to bring Relay Station Bravo online.',
    xpReward: 75,
  },
  {
    id: 'mis-0-2',
    sectorId: 'sec-0',
    problemId: 'camp-boot-2',
    orderIndex: 1,
    missionType: 'main',
    codename: 'Crate Tally',
    storyHook: 'Compute combined medical rations across dual extraction drops.',
    xpReward: 80,
  },
  {
    id: 'mis-0-3',
    sectorId: 'sec-0',
    problemId: 'camp-boot-3',
    orderIndex: 2,
    missionType: 'main',
    codename: 'Watchtower Triage',
    storyHook: 'Classify sensor threat thresholds before sounding perimeter alarms.',
    xpReward: 90,
  },
  {
    id: 'mis-0-4',
    sectorId: 'sec-0',
    problemId: 'camp-boot-4',
    orderIndex: 3,
    missionType: 'boss',
    codename: 'Pulse Cadence',
    storyHook: 'Sum escalating beacon harmonics cleanly via iterative loops.',
    xpReward: 120,
  },
  {
    id: 'mis-0-5',
    sectorId: 'sec-0',
    problemId: 'camp-boot-5',
    orderIndex: 4,
    missionType: 'side_quest',
    codename: 'Mirror Scramble',
    storyHook: 'Optional string drill: un-reverse an intercepted enemy callsign.',
    xpReward: 100,
  },

  // Sector 1: Mandatory Number Theory
  {
    id: 'mis-1-1',
    sectorId: 'sec-1',
    problemId: 'camp-nt-1',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Modulo Sentinel',
    storyHook: 'Filter hostile odd frequencies from allied even channels with % 2.',
    xpReward: 100,
  },
  {
    id: 'mis-1-2',
    sectorId: 'sec-1',
    problemId: 'camp-nt-2',
    orderIndex: 1,
    missionType: 'main',
    codename: 'Units Extraction',
    storyHook: 'Strip away trailing decimal noise to recover the routing digit.',
    xpReward: 110,
  },
  {
    id: 'mis-1-3',
    sectorId: 'sec-1',
    problemId: 'camp-nt-3',
    orderIndex: 2,
    missionType: 'main',
    codename: 'Telemetry Digest',
    storyHook: 'Verify warhead checksum signatures by folding every decimal digit.',
    xpReward: 125,
  },
  {
    id: 'mis-1-4',
    sectorId: 'sec-1',
    problemId: 'camp-nt-4',
    orderIndex: 3,
    missionType: 'main',
    codename: 'Stealth Primes',
    storyHook: 'Lock onto unjammable prime frequencies using O(sqrt(n)) validation.',
    xpReward: 150,
  },
  {
    id: 'mis-1-5',
    sectorId: 'sec-1',
    problemId: 'camp-nt-5',
    orderIndex: 4,
    missionType: 'boss',
    codename: 'BOSS: Cipher Warden',
    storyHook: 'Synchronize twin jammed oscillators via Euclid’s GCD algorithm.',
    xpReward: 220,
  },
  {
    id: 'mis-1-6',
    sectorId: 'sec-1',
    problemId: 'camp-nt-6',
    orderIndex: 5,
    missionType: 'side_quest',
    codename: 'Rogue Beacon',
    storyHook: 'Match-Any Side Op: broadcast ANY valid prime inside the target band.',
    xpReward: 140,
  },

  // Sector 2: Linear Front (Arrays, HashMap, Two Pointers, Sliding Window, Binary Search)
  {
    id: 'mis-2-1',
    sectorId: 'sec-2',
    problemId: 'prob-1',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Target Pair Lock',
    storyHook: 'HashMap + Complement lookup: locate two energy cells totaling target.',
    xpReward: 140,
  },
  {
    id: 'mis-2-2',
    sectorId: 'sec-2',
    problemId: 'prob-4',
    orderIndex: 1,
    missionType: 'main',
    codename: 'Convoy Merge',
    storyHook: 'Sorting + Sweep Line: consolidate overlapping air-corridor intervals.',
    xpReward: 180,
  },
  {
    id: 'mis-2-3',
    sectorId: 'sec-2',
    problemId: 'prob-3',
    orderIndex: 2,
    missionType: 'main',
    codename: 'Cache Outpost',
    storyHook: 'HashMap + Linked Ordering: build an O(1) tactical LRU cache.',
    xpReward: 220,
  },
  {
    id: 'mis-2-4',
    sectorId: 'sec-2',
    problemId: 'camp-bs-1',
    orderIndex: 3,
    missionType: 'side_quest',
    codename: 'Radar Lock',
    storyHook: 'Divide sorted frequency bands cleanly in O(log n) probes.',
    xpReward: 150,
  },
  {
    id: 'mis-2-5',
    sectorId: 'sec-2',
    problemId: 'prob-6',
    orderIndex: 4,
    missionType: 'boss',
    codename: 'BOSS: Stormwall Containment',
    storyHook: 'Two Pointers Heavy Siege: trap monsoon floodwaters between barricades.',
    xpReward: 320,
  },

  // Sector 3: Linked Lists
  {
    id: 'mis-3-1',
    sectorId: 'sec-3',
    problemId: 'prob-7',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Convoy U-Turn',
    storyHook: 'Reverse the supply convoy pointer chain in-place using O(1) memory.',
    xpReward: 160,
  },

  // Sector 4: Stacks & Queues
  {
    id: 'mis-4-1',
    sectorId: 'sec-4',
    problemId: 'prob-2',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Detonator Syntax',
    storyHook: 'Validate nested arming bracket protocols using a tactical LIFO Stack.',
    xpReward: 150,
  },

  // Sector 5: Trees
  {
    id: 'mis-5-1',
    sectorId: 'sec-5',
    problemId: 'prob-8',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Command Mirror',
    storyHook: 'Invert the Citadel hierarchy tree cleanly across every relay node.',
    xpReward: 170,
  },

  // Sector 6: DP & Greedy
  {
    id: 'mis-6-1',
    sectorId: 'sec-6',
    problemId: 'prob-5',
    orderIndex: 0,
    missionType: 'main',
    codename: 'Warhead Budget',
    storyHook: 'Classic 0/1 Knapsack DP optimization under strict payload capacity.',
    xpReward: 240,
  },
];

export function seedWarfareCampaign(): void {
  const db = getDb();
  const migrationKey = 'v4_warfare_campaign_seed';
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (already) return;

  const insertProb = db.prepare(`
    INSERT OR IGNORE INTO problems (
      id, title, slug, difficulty, category, tags_json,
      time_limit_ms, memory_limit_mb, acceptance_rate, likes, dislikes,
      description, input_format, output_format, examples_json, constraints_json,
      hints_json, boilerplate_json, problem_type, function_signature_json,
      complexity_constraint, problem_rating, battle_tier,
      created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTc = db.prepare(`
    INSERT OR IGNORE INTO test_cases (
      id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const now = new Date().toISOString();
  for (const p of CAMPAIGN_PROBLEMS) {
    const boilerplate = generateStarterBoilerplate(p.problemType, p.functionSignature);
    const tier = getBattleTier(p.problemRating).name;
    insertProb.run(
      p.id,
      p.title,
      p.slug,
      p.difficulty,
      p.category,
      JSON.stringify(p.tags),
      p.timeLimitMs,
      p.memoryLimitMb,
      0,
      100,
      0,
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.constraints),
      JSON.stringify(p.hints),
      JSON.stringify(boilerplate),
      p.problemType,
      JSON.stringify(p.functionSignature),
      p.complexityConstraint,
      p.problemRating,
      tier,
      'user-admin-2',
      now
    );

    db.prepare('DELETE FROM test_cases WHERE problem_id = ?').run(p.id);
    let orderIdx = 0;
    for (const tc of p.sampleTestCases) {
      insertTc.run(tc.id, p.id, tc.input, tc.expectedOutput, tc.explanation || null, 0, tc.matchAnyLine ? 1 : 0, orderIdx++);
    }
    for (const htc of p.hiddenTestCases) {
      insertTc.run(htc.id, p.id, htc.input, htc.expectedOutput, null, 1, htc.matchAnyLine ? 1 : 0, orderIdx++);
    }
  }

  const insertSector = db.prepare(`
    INSERT OR IGNORE INTO campaign_sectors (
      id, code, order_index, title, subtitle, codename, story_brief,
      topics_json, prerequisites_json, is_skippable, is_mandatory,
      map_x, map_y, badge_title, theme_color
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const s of CAMPAIGN_SECTORS) {
    insertSector.run(
      s.id,
      s.code,
      s.orderIndex,
      s.title,
      s.subtitle,
      s.codename,
      s.storyBrief,
      JSON.stringify(s.topics),
      JSON.stringify(s.prerequisites),
      s.isSkippable ? 1 : 0,
      s.isMandatory ? 1 : 0,
      s.mapX,
      s.mapY,
      s.badgeTitle,
      s.themeColor
    );
  }

  const insertMission = db.prepare(`
    INSERT OR IGNORE INTO campaign_missions (
      id, sector_id, problem_id, order_index, mission_type, codename, story_hook, xp_reward
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const m of CAMPAIGN_MISSIONS) {
    insertMission.run(
      m.id,
      m.sectorId,
      m.problemId,
      m.orderIndex,
      m.missionType,
      m.codename,
      m.storyHook,
      m.xpReward
    );
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(migrationKey, now);
}

export function seedExpandedWarfareCampaign(): void {
  const db = getDb();
  const migrationKey = 'v5_military_warfare_44_nodes';
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (already) return;

  const now = new Date().toISOString();

  const insertProb = db.prepare(`
    INSERT OR IGNORE INTO problems (
      id, title, slug, difficulty, category, tags_json,
      time_limit_ms, memory_limit_mb, acceptance_rate, likes, dislikes,
      description, input_format, output_format, examples_json, constraints_json,
      hints_json, boilerplate_json, problem_type, function_signature_json,
      complexity_constraint, problem_rating, battle_tier,
      created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  const insertTc = db.prepare(`
    INSERT OR IGNORE INTO test_cases (
      id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
  `);

  for (const p of WARFARE_PLAYABLE_PROBLEMS) {
    const boilerplate = generateStarterBoilerplate(p.problemType, p.functionSignature);
    const tier = getBattleTier(p.problemRating).name;
    insertProb.run(
      p.id,
      p.title,
      p.slug,
      p.difficulty,
      p.category,
      JSON.stringify(p.tags),
      p.timeLimitMs,
      p.memoryLimitMb,
      0,
      120,
      0,
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.constraints),
      JSON.stringify(p.hints),
      JSON.stringify(boilerplate),
      p.problemType,
      JSON.stringify(p.functionSignature),
      p.complexityConstraint,
      p.problemRating,
      tier,
      'user-admin-2',
      now
    );

    db.prepare('DELETE FROM test_cases WHERE problem_id = ?').run(p.id);
    let orderIdx = 0;
    for (const tc of p.sampleTestCases) {
      insertTc.run(tc.id, p.id, tc.input, tc.expectedOutput, tc.explanation || null, 0, tc.matchAnyLine ? 1 : 0, orderIdx++);
    }
    for (const htc of p.hiddenTestCases) {
      insertTc.run(htc.id, p.id, htc.input, htc.expectedOutput, null, 1, htc.matchAnyLine ? 1 : 0, orderIdx++);
    }
  }

  const upsertSector = db.prepare(`
    INSERT INTO campaign_sectors (
      id, code, order_index, tier, track, agent_name, agent_rank,
      title, subtitle, codename, story_brief,
      topics_json, prerequisites_json, is_skippable, is_mandatory,
      is_standalone, arsenal_required_count, map_x, map_y,
      badge_title, theme_color, case_file_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      order_index = excluded.order_index,
      tier = excluded.tier,
      track = excluded.track,
      agent_name = excluded.agent_name,
      agent_rank = excluded.agent_rank,
      title = excluded.title,
      subtitle = excluded.subtitle,
      codename = excluded.codename,
      story_brief = excluded.story_brief,
      topics_json = excluded.topics_json,
      prerequisites_json = excluded.prerequisites_json,
      is_skippable = excluded.is_skippable,
      is_mandatory = excluded.is_mandatory,
      is_standalone = excluded.is_standalone,
      arsenal_required_count = excluded.arsenal_required_count,
      map_x = excluded.map_x,
      map_y = excluded.map_y,
      badge_title = excluded.badge_title,
      theme_color = excluded.theme_color,
      case_file_json = excluded.case_file_json
  `);

  for (const s of WARFARE_SECTORS) {
    upsertSector.run(
      s.id,
      s.code,
      s.orderIndex,
      s.tier,
      s.track,
      s.agentName,
      s.agentRank,
      s.title,
      s.subtitle,
      s.codename,
      s.storyBrief,
      JSON.stringify(s.topics),
      JSON.stringify(s.prerequisites),
      s.isSkippable ? 1 : 0,
      s.isMandatory ? 1 : 0,
      s.isStandalone ? 1 : 0,
      s.arsenalRequiredCount,
      s.mapX,
      s.mapY,
      s.badgeTitle,
      s.themeColor,
      JSON.stringify(s.caseFile)
    );
  }

  // Preserve previous Bootcamp skip state cleanly under N00
  db.exec(`
    INSERT OR IGNORE INTO user_campaign_skips (user_id, sector_id, skipped_at)
    SELECT user_id, 'N00', skipped_at FROM user_campaign_skips WHERE sector_id = 'sec-0';

    DELETE FROM campaign_sectors
    WHERE id IN ('sec-0','sec-1','sec-2','sec-3','sec-4','sec-5','sec-6','sec-7','sec-8');
  `);

  const builtinProblemIds = new Set<string>([
    'prob-1', 'prob-2', 'prob-3', 'prob-4', 'prob-5', 'prob-6', 'prob-7', 'prob-8',
    ...CAMPAIGN_PROBLEMS.map((p) => p.id),
    ...WARFARE_PLAYABLE_PROBLEMS.map((p) => p.id),
  ]);
  const existingCustomBindings = db
    .prepare(`SELECT sector_id, planned_title, problem_id FROM campaign_missions WHERE id LIKE 'wfm-%' AND problem_id IS NOT NULL`)
    .all() as Array<{ sector_id: string; planned_title: string | null; problem_id: string }>;
  const preservedBindings = existingCustomBindings.filter((r) => !builtinProblemIds.has(r.problem_id));

  db.exec(`DELETE FROM campaign_missions WHERE id LIKE 'wfm-%';`);

  const upsertMission = db.prepare(`
    INSERT INTO campaign_missions (
      id, sector_id, problem_id, order_index, mission_type, codename, story_hook,
      xp_reward, required_sectors_json, is_boss_hidden, planned_title, planned_tags_json, planned_rating
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      sector_id = excluded.sector_id,
      problem_id = excluded.problem_id,
      order_index = excluded.order_index,
      mission_type = excluded.mission_type,
      codename = excluded.codename,
      story_hook = excluded.story_hook,
      xp_reward = excluded.xp_reward,
      required_sectors_json = excluded.required_sectors_json,
      is_boss_hidden = excluded.is_boss_hidden,
      planned_title = excluded.planned_title,
      planned_tags_json = excluded.planned_tags_json,
      planned_rating = excluded.planned_rating
  `);

  for (const m of WARFARE_MISSIONS) {
    upsertMission.run(
      m.id,
      m.sectorId,
      m.problemId,
      m.orderIndex,
      m.missionType,
      m.codename,
      m.storyHook,
      m.xpReward,
      JSON.stringify(m.requiredSectors),
      m.isBossHidden ? 1 : 0,
      m.plannedTitle,
      JSON.stringify(m.plannedTags),
      m.plannedRating
    );
  }

  const restoreStmt = db.prepare(
    `UPDATE campaign_missions SET problem_id = ? WHERE sector_id = ? AND planned_title = ? AND problem_id IS NULL`
  );
  for (const b of preservedBindings) {
    if (b.planned_title) {
      restoreStmt.run(b.problem_id, b.sector_id, b.planned_title);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(migrationKey, now);
}

export function syncWarfareCaseFiles(): void {
  const db = getDb();
  const migrationKey = 'v6_warfare_casefiles_enrich';
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (already) return;

  const stmt = db.prepare('UPDATE campaign_sectors SET case_file_json = ? WHERE id = ?');
  for (const s of WARFARE_SECTORS) {
    stmt.run(JSON.stringify(s.caseFile), s.id);
  }
  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationKey,
    new Date().toISOString()
  );
}

export function syncWarfareMapLayout(): void {
  const db = getDb();
  const migrationKey = 'v7_warfare_map_layout_spacing';
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (already) return;

  const stmt = db.prepare('UPDATE campaign_sectors SET map_x = ?, map_y = ? WHERE id = ?');
  for (const s of WARFARE_SECTORS) {
    stmt.run(s.mapX, s.mapY, s.id);
  }
  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationKey,
    new Date().toISOString()
  );
}

function runWarfareCatalogSync(migrationKey: string, cleanStaleSectors = false): void {
  const db = getDb();
  const already = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationKey);
  if (already) return;

  const now = new Date().toISOString();

  const upsertProb = db.prepare(`
    INSERT INTO problems (
      id, title, slug, difficulty, category, tags_json,
      time_limit_ms, memory_limit_mb, acceptance_rate, likes, dislikes,
      description, input_format, output_format, examples_json, constraints_json,
      hints_json, boilerplate_json, problem_type, function_signature_json, driver_code_json,
      complexity_constraint, problem_rating, battle_tier,
      created_by, created_at
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      title = excluded.title,
      difficulty = excluded.difficulty,
      category = excluded.category,
      tags_json = excluded.tags_json,
      description = excluded.description,
      input_format = excluded.input_format,
      output_format = excluded.output_format,
      examples_json = excluded.examples_json,
      constraints_json = excluded.constraints_json,
      hints_json = excluded.hints_json,
      boilerplate_json = excluded.boilerplate_json,
      problem_type = excluded.problem_type,
      function_signature_json = excluded.function_signature_json,
      driver_code_json = excluded.driver_code_json,
      complexity_constraint = excluded.complexity_constraint,
      problem_rating = excluded.problem_rating,
      battle_tier = excluded.battle_tier
  `);

  const upsertTc = db.prepare(`
    INSERT INTO test_cases (
      id, problem_id, input, expected_output, explanation, is_hidden, match_any_line, order_index
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      problem_id = excluded.problem_id,
      input = excluded.input,
      expected_output = excluded.expected_output,
      explanation = excluded.explanation,
      is_hidden = excluded.is_hidden,
      match_any_line = excluded.match_any_line,
      order_index = excluded.order_index
  `);

  for (const p of WARFARE_PLAYABLE_PROBLEMS) {
    const boilerplate = generateStarterBoilerplate(p.problemType, p.functionSignature);
    const tier = getBattleTier(p.problemRating).name;
    upsertProb.run(
      p.id,
      p.title,
      p.slug,
      p.difficulty,
      p.category,
      JSON.stringify(p.tags),
      p.timeLimitMs,
      p.memoryLimitMb,
      0,
      120,
      0,
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.constraints),
      JSON.stringify(p.hints),
      JSON.stringify(boilerplate),
      p.problemType,
      JSON.stringify(p.functionSignature),
      p.driverCode ? JSON.stringify(p.driverCode) : null,
      p.complexityConstraint,
      p.problemRating,
      tier,
      'user-admin-2',
      now
    );

    db.prepare('DELETE FROM test_cases WHERE problem_id = ?').run(p.id);
    let orderIdx = 0;
    for (const tc of p.sampleTestCases) {
      upsertTc.run(tc.id, p.id, tc.input, tc.expectedOutput, tc.explanation || null, 0, tc.matchAnyLine ? 1 : 0, orderIdx++);
    }
    for (const htc of p.hiddenTestCases) {
      upsertTc.run(htc.id, p.id, htc.input, htc.expectedOutput, null, 1, htc.matchAnyLine ? 1 : 0, orderIdx++);
    }
  }

  const upsertSector = db.prepare(`
    INSERT INTO campaign_sectors (
      id, code, order_index, tier, track, agent_name, agent_rank,
      title, subtitle, codename, story_brief,
      topics_json, prerequisites_json, is_skippable, is_mandatory,
      is_standalone, arsenal_required_count, map_x, map_y,
      badge_title, theme_color, case_file_json
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      code = excluded.code,
      order_index = excluded.order_index,
      tier = excluded.tier,
      track = excluded.track,
      agent_name = excluded.agent_name,
      agent_rank = excluded.agent_rank,
      title = excluded.title,
      subtitle = excluded.subtitle,
      codename = excluded.codename,
      story_brief = excluded.story_brief,
      topics_json = excluded.topics_json,
      prerequisites_json = excluded.prerequisites_json,
      is_skippable = excluded.is_skippable,
      is_mandatory = excluded.is_mandatory,
      is_standalone = excluded.is_standalone,
      arsenal_required_count = excluded.arsenal_required_count,
      map_x = excluded.map_x,
      map_y = excluded.map_y,
      badge_title = excluded.badge_title,
      theme_color = excluded.theme_color,
      case_file_json = excluded.case_file_json
  `);

  for (const s of WARFARE_SECTORS) {
    upsertSector.run(
      s.id,
      s.code,
      s.orderIndex,
      s.tier,
      s.track,
      s.agentName,
      s.agentRank,
      s.title,
      s.subtitle,
      s.codename,
      s.storyBrief,
      JSON.stringify(s.topics),
      JSON.stringify(s.prerequisites),
      s.isSkippable ? 1 : 0,
      s.isMandatory ? 1 : 0,
      s.isStandalone ? 1 : 0,
      s.arsenalRequiredCount,
      s.mapX,
      s.mapY,
      s.badgeTitle,
      s.themeColor,
      JSON.stringify(s.caseFile)
    );
  }

  const builtinProblemIds = new Set<string>([
    'prob-1', 'prob-2', 'prob-3', 'prob-4', 'prob-5', 'prob-6', 'prob-7', 'prob-8',
    ...CAMPAIGN_PROBLEMS.map((p) => p.id),
    ...WARFARE_PLAYABLE_PROBLEMS.map((p) => p.id),
  ]);
  const existingCustomBindings = db
    .prepare(`SELECT sector_id, planned_title, problem_id FROM campaign_missions WHERE id LIKE 'wfm-%' AND problem_id IS NOT NULL`)
    .all() as Array<{ sector_id: string; planned_title: string | null; problem_id: string }>;
  const preservedBindings = existingCustomBindings.filter((r) => !builtinProblemIds.has(r.problem_id));

  db.exec(`DELETE FROM campaign_missions WHERE id LIKE 'wfm-%';`);

  const upsertMission = db.prepare(`
    INSERT INTO campaign_missions (
      id, sector_id, problem_id, order_index, mission_type, codename, story_hook,
      xp_reward, required_sectors_json, is_boss_hidden, planned_title, planned_tags_json, planned_rating
    ) VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    ON CONFLICT(id) DO UPDATE SET
      sector_id = excluded.sector_id,
      problem_id = excluded.problem_id,
      order_index = excluded.order_index,
      mission_type = excluded.mission_type,
      codename = excluded.codename,
      story_hook = excluded.story_hook,
      xp_reward = excluded.xp_reward,
      required_sectors_json = excluded.required_sectors_json,
      is_boss_hidden = excluded.is_boss_hidden,
      planned_title = excluded.planned_title,
      planned_tags_json = excluded.planned_tags_json,
      planned_rating = excluded.planned_rating
  `);

  for (const m of WARFARE_MISSIONS) {
    upsertMission.run(
      m.id,
      m.sectorId,
      m.problemId,
      m.orderIndex,
      m.missionType,
      m.codename,
      m.storyHook,
      m.xpReward,
      JSON.stringify(m.requiredSectors),
      m.isBossHidden ? 1 : 0,
      m.plannedTitle,
      JSON.stringify(m.plannedTags),
      m.plannedRating
    );
  }

  const restoreStmt = db.prepare(
    `UPDATE campaign_missions SET problem_id = ? WHERE sector_id = ? AND planned_title = ? AND problem_id IS NULL`
  );
  for (const b of preservedBindings) {
    if (b.planned_title) {
      restoreStmt.run(b.problem_id, b.sector_id, b.planned_title);
    }
  }

  if (cleanStaleSectors && WARFARE_SECTORS.length > 0) {
    const validIds = WARFARE_SECTORS.map((s) => s.id);
    const placeholders = validIds.map(() => '?').join(',');
    db.prepare(`DELETE FROM campaign_sectors WHERE id NOT IN (${placeholders})`).run(...validIds);
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(migrationKey, now);
}

export function syncWarfareCatalogV8(): void {
  runWarfareCatalogSync('v8_warfare_consecutive_layout_and_catalog', false);
}

export function syncWarfareIronHorizonV9(): void {
  runWarfareCatalogSync('v9_operation_ironhorizon_interview_split', true);
}

export function syncWarfareIronHorizonV10(): void {
  runWarfareCatalogSync('v10_ironhorizon_lowercase_mission_types', true);
}

export function syncWarfareIronHorizonV11(): void {
  runWarfareCatalogSync('v11_ironhorizon_100pct_playable_catalog', true);
}

export function syncWarfareIronHorizonV12(): void {
  runWarfareCatalogSync('v12_ironhorizon_unique_testcase_ids', true);
}

export function syncWarfareIronHorizonV13(): void {
  runWarfareCatalogSync('v13_ironhorizon_clean_testcase_sync', true);
}

function composeScriptedDescription(
  baseDesc: string,
  sectorName: string,
  sceneLine: string,
  codename: string,
  storyHook: string
): string {
  let clean = baseDesc.trim();
  if (clean.startsWith('> **')) {
    const lines = clean.split('\n');
    let idx = 0;
    while (idx < lines.length && lines[idx].trim().startsWith('>')) {
      idx++;
    }
    while (idx < lines.length && lines[idx].trim() === '') {
      idx++;
    }
    clean = lines.slice(idx).join('\n').trim();
  }
  clean = clean.replace(/^\*\*Objective:\*\*\s*/i, '').trim();

  const cleanScene = sceneLine.replace(/^\[|\]$/g, '').trim();
  const speakerMatch = storyHook.trim().match(/^([A-Z0-9\s[\]-]{2,28}):\s*(.+)$/);
  const formattedHook = speakerMatch
    ? `**${speakerMatch[1]}:** ${speakerMatch[2]}`
    : storyHook.trim();

  const headerContext = cleanScene || sectorName;
  return `> **${codename}** · *${headerContext}*\n>\n> ${formattedHook}\n\n**Objective:** ${clean}`;
}

export function syncWarfareIronHorizonV14(): void {
  const db = getDb();
  const migrationId = 'v14_ironhorizon_theatrical_scripts';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v14_ironhorizon_theatrical_scripts_catalog', true);

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateProb = db.prepare('UPDATE problems SET description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? (sector.storyBrief.split('\n')[0] || '') : '';
    const scripted = composeScriptedDescription(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.codename,
      mission.storyHook
    );
    updateProb.run(scripted, mission.problemId);
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

function composeMissionProblemBrief(
  baseDesc: string,
  sectorName: string,
  sceneLine: string,
  codename: string,
  storyHook: string
): string {
  let clean = baseDesc.trim();
  if (clean.startsWith('> **')) {
    const lines = clean.split('\n');
    let idx = 0;
    while (idx < lines.length && lines[idx].trim().startsWith('>')) {
      idx++;
    }
    while (idx < lines.length && lines[idx].trim() === '') {
      idx++;
    }
    clean = lines.slice(idx).join('\n').trim();
  }
  clean = clean.replace(/^\*\*(?:Mission\s+)?Objective:\*\*\s*/i, '').trim();

  const cleanScene = sceneLine.replace(/^\[|\]$/g, '').trim();
  const speakerMatch = storyHook.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  const formattedDispatch = speakerMatch
    ? `**${speakerMatch[1].trim()}:** ${speakerMatch[2].trim()}`
    : storyHook.trim();

  const headerContext = cleanScene || sectorName;
  return `> **OPERATION IRONHORIZON : ${codename}**\n> *${headerContext}*\n>\n> ${formattedDispatch}\n\n**Mission Objective:** ${clean}`;
}

export function syncWarfareIronHorizonV15(): void {
  const db = getDb();
  const migrationId = 'v15_ironhorizon_campaign_sitrep_and_black_vault';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v15_ironhorizon_catalog_and_vault_v01', true);

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateProb = db.prepare('UPDATE problems SET description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeMissionProblemBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.codename,
      mission.storyHook
    );
    updateProb.run(briefed, mission.problemId);
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

export function syncWarfareIronHorizonV16(): void {
  const db = getDb();
  const migrationId = 'v16_ironhorizon_clean_titles_no_spoilers';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v16_ironhorizon_catalog_clean', true);

  // Sync updated spoiler-free CAMPAIGN_PROBLEMS descriptions, titles, examples, and hints
  const updateCampProb = db.prepare(
    'UPDATE problems SET title = ?, description = ?, examples_json = ?, hints_json = ?, tags_json = ? WHERE id = ?'
  );
  for (const cp of CAMPAIGN_PROBLEMS) {
    updateCampProb.run(
      cp.title,
      cp.description,
      JSON.stringify(cp.examples),
      JSON.stringify(cp.hints),
      JSON.stringify(cp.tags),
      cp.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeMissionProblemBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    // Keep Warfare-native problems cleanly titled with unique military names; preserve core prob-* titles for the main Problems tab
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

function composeSimpleMissionBrief(
  baseDesc: string,
  sectorName: string,
  sceneLine: string,
  missionTitle: string,
  storyHook: string
): string {
  let clean = baseDesc.trim();
  if (clean.startsWith('> **')) {
    const lines = clean.split('\n');
    let idx = 0;
    while (idx < lines.length && lines[idx].trim().startsWith('>')) {
      idx++;
    }
    while (idx < lines.length && lines[idx].trim() === '') {
      idx++;
    }
    clean = lines.slice(idx).join('\n').trim();
  }
  clean = clean
    .replace(/^(?:###\s+Your Task\s*\n+|\*\*(?:Mission\s+)?Objective:\*\*\s*)/i, '')
    .trim();

  const cleanScene = sceneLine.replace(/^\[|\]$/g, '').trim();
  const speakerMatch = storyHook.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  const formattedDispatch = speakerMatch
    ? `**${speakerMatch[1].trim()}:** ${speakerMatch[2].trim()}`
    : storyHook.trim();

  const headerContext = cleanScene || sectorName;
  return `> **${missionTitle}** · *${headerContext}*\n>\n> ${formattedDispatch}\n\n### Your Task\n\n${clean}`;
}

export function syncWarfareIronHorizonV17(
  coreSeedProblems: Array<{
    id: string;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
  }> = []
): void {
  const db = getDb();
  const migrationId = 'v17_ironhorizon_simple_clear_story_and_problems';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v17_ironhorizon_simple_clear_catalog', true);

  const updateProblemCopy = db.prepare(
    `UPDATE problems
     SET description = ?, input_format = ?, output_format = ?, examples_json = ?, hints_json = ?
     WHERE id = ?`
  );

  for (const p of [...CAMPAIGN_PROBLEMS, ...WARFARE_PLAYABLE_PROBLEMS, ...coreSeedProblems]) {
    updateProblemCopy.run(
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.hints),
      p.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeSimpleMissionBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

function composeStoryMissionBrief(
  baseDesc: string,
  sectorName: string,
  sceneLine: string,
  missionTitle: string,
  storyHook: string
): string {
  let clean = baseDesc.trim();
  if (clean.startsWith('> **')) {
    const lines = clean.split('\n');
    let idx = 0;
    while (idx < lines.length && lines[idx].trim().startsWith('>')) {
      idx++;
    }
    while (idx < lines.length && lines[idx].trim() === '') {
      idx++;
    }
    clean = lines.slice(idx).join('\n').trim();
  }

  const cleanScene = sceneLine.replace(/^\[|\]$/g, '').trim();
  const speakerMatch = storyHook.trim().match(/^([A-Z0-9.\s[\]-]{2,32}):\s*(.+)$/);
  const formattedDispatch = speakerMatch
    ? `**${speakerMatch[1].trim()}:** ${speakerMatch[2].trim()}`
    : storyHook.trim();

  const headerContext = cleanScene || sectorName;

  if (/^###\s+Field Scenario\b/i.test(clean)) {
    return `> **${missionTitle}** · *${headerContext}*\n>\n> ${formattedDispatch}\n\n${clean}`;
  }

  clean = clean
    .replace(/^(?:###\s+Your Task\s*\n+|\*\*(?:Mission\s+)?Objective:\*\*\s*)/i, '')
    .trim();
  return `> **${missionTitle}** · *${headerContext}*\n>\n> ${formattedDispatch}\n\n### Your Task\n\n${clean}`;
}

export function syncWarfareIronHorizonV18(
  coreSeedProblems: Array<{
    id: string;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
  }> = []
): void {
  const db = getDb();
  const migrationId = 'v18_ironhorizon_elaborative_story_and_problems';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v18_ironhorizon_elaborative_story_catalog', true);

  const updateProblemCopy = db.prepare(
    `UPDATE problems
     SET description = ?, input_format = ?, output_format = ?, examples_json = ?, hints_json = ?
     WHERE id = ?`
  );

  for (const p of [...CAMPAIGN_PROBLEMS, ...WARFARE_PLAYABLE_PROBLEMS, ...coreSeedProblems]) {
    updateProblemCopy.run(
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.hints),
      p.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeStoryMissionBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

export function syncWarfareIronHorizonV19(
  coreSeedProblems: Array<{
    id: string;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
  }> = []
): void {
  const db = getDb();
  const migrationId = 'v19_ironhorizon_dag_and_curriculum_upgrade';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v19_ironhorizon_dag_and_curriculum_catalog', true);

  const updateProblemCopy = db.prepare(
    `UPDATE problems
     SET description = ?, input_format = ?, output_format = ?, examples_json = ?, hints_json = ?
     WHERE id = ?`
  );

  for (const p of [...CAMPAIGN_PROBLEMS, ...WARFARE_PLAYABLE_PROBLEMS, ...coreSeedProblems]) {
    updateProblemCopy.run(
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.hints),
      p.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeStoryMissionBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

export function syncWarfareIronHorizonV20(
  coreSeedProblems: Array<{
    id: string;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
  }> = []
): void {
  const db = getDb();
  const migrationId = 'v20_ironhorizon_act1_act2_five_missions';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v20_ironhorizon_act1_act2_five_missions_catalog', true);

  const updateProblemCopy = db.prepare(
    `UPDATE problems
     SET description = ?, input_format = ?, output_format = ?, examples_json = ?, hints_json = ?
     WHERE id = ?`
  );

  for (const p of [...CAMPAIGN_PROBLEMS, ...WARFARE_PLAYABLE_PROBLEMS, ...coreSeedProblems]) {
    updateProblemCopy.run(
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.hints),
      p.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeStoryMissionBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}

export function syncWarfareIronHorizonV21(
  coreSeedProblems: Array<{
    id: string;
    description: string;
    inputFormat: string;
    outputFormat: string;
    examples: Array<{ input: string; output: string; explanation?: string }>;
    hints: string[];
  }> = []
): void {
  const db = getDb();
  const migrationId = 'v21_ironhorizon_final_curriculum_expansion';
  const applied = db.prepare('SELECT id FROM schema_migrations WHERE id = ?').get(migrationId);
  if (applied) return;

  runWarfareCatalogSync('v21_ironhorizon_final_curriculum_catalog', true);

  const updateProblemCopy = db.prepare(
    `UPDATE problems
     SET description = ?, input_format = ?, output_format = ?, examples_json = ?, hints_json = ?
     WHERE id = ?`
  );

  for (const p of [...CAMPAIGN_PROBLEMS, ...WARFARE_PLAYABLE_PROBLEMS, ...coreSeedProblems]) {
    updateProblemCopy.run(
      p.description,
      p.inputFormat,
      p.outputFormat,
      JSON.stringify(p.examples),
      JSON.stringify(p.hints),
      p.id
    );
  }

  const sectorById = new Map(WARFARE_SECTORS.map((s) => [s.id, s]));
  const readProb = db.prepare('SELECT description FROM problems WHERE id = ?');
  const updateDesc = db.prepare('UPDATE problems SET description = ? WHERE id = ?');
  const updateTitleAndDesc = db.prepare('UPDATE problems SET title = ?, description = ? WHERE id = ?');

  for (const mission of WARFARE_MISSIONS) {
    const row = readProb.get(mission.problemId) as { description: string } | undefined;
    if (!row) continue;
    const sector = sectorById.get(mission.sectorId);
    const sceneLine = sector ? sector.storyBrief.split('\n')[0] || '' : '';
    const briefed = composeStoryMissionBrief(
      row.description,
      sector?.agentName || mission.sectorId,
      sceneLine,
      mission.plannedTitle,
      mission.storyHook
    );
    if (
      mission.problemId.startsWith('wf-') ||
      mission.problemId.startsWith('ars-') ||
      mission.problemId.startsWith('camp-')
    ) {
      updateTitleAndDesc.run(mission.plannedTitle, briefed, mission.problemId);
    } else {
      updateDesc.run(briefed, mission.problemId);
    }
  }

  db.prepare('INSERT INTO schema_migrations (id, applied_at) VALUES (?, ?)').run(
    migrationId,
    new Date().toISOString()
  );
}
