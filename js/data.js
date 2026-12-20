// Confusion Button — Seed Data & Portfolio Specifications

window.CB_DATA = {
  // Default subjects that teachers can freely switch between, edit, or add to
  subjects: [
    {
      id: 'hu103-design-thinking',
      code: 'HU103',
      name: 'Design Thinking',
      instructor: 'Debasmita Sen',
      room: '518',
      enrolled: 50,
      threshold: 5,
      currentTopic: 'Tools for design thinking',
      topics: [
        'Tools for design thinking',
        'Module 3'
      ],
      lectureDate: 'Today · 10:00 AM – 10:50 AM',
      // Default real-time status: Got it: 22 | Unsure: 8 | Confused: 5
      counts: {
        gotIt: 22,
        unsure: 8,
        confused: 5
      },
      // Fixed override metadata for the initial baseline snapshot; recalculates cleanly on live edits
      baselinePostClass: {
        mostConfusingSection: 'Tools for design thinking',
        peakConfusionTime: '10:21 AM',
        studentsAffectedPct: 63
      },
      timeline: [
        { time: '10:05', topic: 'Module 3', gotIt: 28, unsure: 4, confused: 1, spike: null },
        { time: '10:10', topic: 'Module 3', gotIt: 24, unsure: 7, confused: 2, spike: null },
        { time: '10:15', topic: 'Tools for design thinking', gotIt: 18, unsure: 9, confused: 6, spike: 'Spike started: Tools for design thinking framework confused 6 students' },
        { time: '10:18', topic: 'Tools for design thinking', gotIt: 16, unsure: 10, confused: 7, spike: null },
        { time: '10:21', topic: 'Tools for design thinking', gotIt: 13, unsure: 11, confused: 11, spike: 'Peak confusion: Applying Tools for design thinking (22 affected)' },
        { time: '10:25', topic: 'Tools for design thinking', gotIt: 17, unsure: 10, confused: 8, spike: null },
        { time: '10:30', topic: 'Module 3', gotIt: 20, unsure: 9, confused: 6, spike: 'Secondary dip during Module 3 activity walkthrough' },
        { time: '10:35', topic: 'Tools for design thinking', gotIt: 22, unsure: 8, confused: 5, spike: null }
      ],
      sectionBreakdown: [
        { topic: 'Tools for design thinking', affectedPct: 63, confused: 11, unsure: 11, gotIt: 13 },
        { topic: 'Module 3', affectedPct: 31, confused: 6, unsure: 9, gotIt: 20 }
      ]
    },
    {
      id: 'cs102-data-structures',
      code: 'CS102',
      name: 'Data Structures & Trees',
      instructor: 'Dr. Rohan Kulkarni',
      room: 'CS-108',
      enrolled: 45,
      threshold: 6,
      currentTopic: 'AVL Tree Rotations',
      topics: [
        'Binary Search Trees',
        'Tree Traversals',
        'AVL Tree Rotations',
        'Balance Factors',
        'Heapify Operations'
      ],
      lectureDate: 'Today · 11:15 AM – 12:05 PM',
      counts: {
        gotIt: 27,
        unsure: 10,
        confused: 8
      },
      baselinePostClass: null,
      timeline: [
        { time: '11:20', topic: 'Binary Search Trees', gotIt: 34, unsure: 5, confused: 2, spike: null },
        { time: '11:25', topic: 'Tree Traversals', gotIt: 31, unsure: 8, confused: 3, spike: null },
        { time: '11:32', topic: 'Balance Factors', gotIt: 25, unsure: 11, confused: 6, spike: 'Spike started: Computing height deltas recursively' },
        { time: '11:38', topic: 'AVL Tree Rotations', gotIt: 18, unsure: 14, confused: 12, spike: 'Peak confusion: Left-Right double rotation diagram' },
        { time: '11:44', topic: 'AVL Tree Rotations', gotIt: 22, unsure: 12, confused: 9, spike: null },
        { time: '11:50', topic: 'Heapify Operations', gotIt: 27, unsure: 10, confused: 8, spike: null }
      ],
      sectionBreakdown: []
    },
    {
      id: 'ee201-digital-logic',
      code: 'EE201',
      name: 'Digital Logic Circuits',
      instructor: 'Prof. Vikram Nair',
      room: 'EE-301',
      enrolled: 32,
      threshold: 5,
      currentTopic: 'JK Flip-Flop Timing',
      topics: [
        'Boolean Algebra',
        'Karnaugh Maps',
        'SR Latches',
        'JK Flip-Flop Timing',
        'Synchronous Counters'
      ],
      lectureDate: 'Today · 02:00 PM – 02:50 PM',
      counts: {
        gotIt: 25,
        unsure: 4,
        confused: 2
      },
      baselinePostClass: null,
      timeline: [
        { time: '14:05', topic: 'Boolean Algebra', gotIt: 28, unsure: 3, confused: 1, spike: null },
        { time: '14:12', topic: 'Karnaugh Maps', gotIt: 24, unsure: 5, confused: 2, spike: null },
        { time: '14:20', topic: 'SR Latches', gotIt: 22, unsure: 6, confused: 3, spike: 'Brief dip on invalid state explanation' },
        { time: '14:28', topic: 'JK Flip-Flop Timing', gotIt: 20, unsure: 7, confused: 4, spike: null },
        { time: '14:35', topic: 'Synchronous Counters', gotIt: 25, unsure: 4, confused: 2, spike: null }
      ],
      sectionBreakdown: []
    },
    {
      id: 'math104-linear-algebra',
      code: 'MATH104',
      name: 'Linear Algebra',
      instructor: 'Dr. Kavita Iyer',
      room: 'AB-102',
      enrolled: 50,
      threshold: 7,
      currentTopic: 'Eigenvalues & Eigenvectors',
      topics: [
        'Vector Spaces',
        'Determinants',
        'Matrix Rank',
        'Eigenvalues & Eigenvectors',
        'Diagonalization'
      ],
      lectureDate: 'Tomorrow · 09:00 AM – 09:50 AM',
      counts: {
        gotIt: 29,
        unsure: 12,
        confused: 9
      },
      baselinePostClass: null,
      timeline: [
        { time: '09:05', topic: 'Vector Spaces', gotIt: 40, unsure: 6, confused: 2, spike: null },
        { time: '09:15', topic: 'Determinants', gotIt: 34, unsure: 10, confused: 4, spike: null },
        { time: '09:24', topic: 'Eigenvalues & Eigenvectors', gotIt: 22, unsure: 15, confused: 11, spike: 'Peak confusion: Characteristic polynomial derivation' },
        { time: '09:32', topic: 'Diagonalization', gotIt: 24, unsure: 14, confused: 10, spike: 'Follow-up spike: Invertibility condition P⁻¹AP' },
        { time: '09:40', topic: 'Eigenvalues & Eigenvectors', gotIt: 29, unsure: 12, confused: 9, spike: null }
      ],
      sectionBreakdown: []
    },
    {
      id: 'phy101-electromagnetism',
      code: 'PHY101',
      name: 'Electromagnetism',
      instructor: 'Prof. Siddharth Rao',
      room: 'SC-210',
      enrolled: 40,
      threshold: 6,
      currentTopic: 'Gauss’s Law Symmetry',
      topics: [
        'Electric Flux',
        'Gauss’s Law Symmetry',
        'Electric Potential',
        'Capacitance',
        'Faraday’s Law'
      ],
      lectureDate: 'Tomorrow · 01:00 PM – 01:50 PM',
      counts: {
        gotIt: 31,
        unsure: 6,
        confused: 3
      },
      baselinePostClass: null,
      timeline: [
        { time: '13:05', topic: 'Electric Flux', gotIt: 34, unsure: 4, confused: 1, spike: null },
        { time: '13:15', topic: 'Gauss’s Law Symmetry', gotIt: 27, unsure: 8, confused: 4, spike: 'Surface choice confusion on cylindrical shells' },
        { time: '13:25', topic: 'Electric Potential', gotIt: 29, unsure: 7, confused: 3, spike: null },
        { time: '13:35', topic: 'Capacitance', gotIt: 31, unsure: 6, confused: 3, spike: null }
      ],
      sectionBreakdown: []
    }
  ],

  // 4-Member Team Grid (exact wording from brief)
  team: [
    {
      id: 'm1',
      number: 'Member 1',
      role: 'Frontend & UI/UX Engineer',
      initials: 'FE',
      color: 'indigo',
      summary:
        'Responsible for designing the distraction-free Student Interface, building the responsive Tailwind CSS layouts across mobile and desktop screens, and rendering interactive Confusion Timeline charts and alert banners on the Teacher Dashboard.',
      highlights: ['Student 3-Button UI', 'Responsive Tailwind', 'Confusion Timeline']
    },
    {
      id: 'm2',
      number: 'Member 2',
      role: 'Backend & Database Engineer',
      initials: 'BE',
      color: 'emerald',
      summary:
        'Responsible for setting up the server architecture (Node.js/Flask), structuring the real-time database logs (Firebase/SQLite), implementing anonymous session tracking, and managing live state synchronization between student inputs and teacher analytics.',
      highlights: ['Node.js / Flask API', 'SQLite / Firebase', 'Anonymous Logs']
    },
    {
      id: 'm3',
      number: 'Member 3',
      role: 'Hardware & IoT Engineer',
      initials: 'HW',
      color: 'amber',
      summary:
        'Responsible for assembling the physical prototype on a breadboard, wiring the 3 tactile push buttons and status LEDs, programming the ESP32 microcontroller, and configuring Wi-Fi HTTP/WebSocket requests to send physical button presses to the web app.',
      highlights: ['ESP32 Firmware', 'Tactile Buttons & LEDs', 'Wi-Fi HTTP/WS']
    },
    {
      id: 'm4',
      number: 'Member 4',
      role: 'Design Thinking & Research Lead',
      initials: 'DT',
      color: 'rose',
      summary:
        'Responsible for conducting student/faculty empathy interviews, synthesizing the problem statement, leading the Prior Art competitive analysis, running classroom usability testing, and compiling the project portfolio documentation and presentation.',
      highlights: ['Empathy Interviews', 'Prior Art Analysis', 'Usability Testing']
    }
  ],

  // Prior Art Analysis
  priorArt: [
    {
      title: 'Traditional Hand Raising',
      badge: 'Legacy Method',
      tone: 'slate',
      summary:
        'High psychological barrier; students face peer embarrassment and remain silent even when lost.',
      metrics: { anonymity: 'None', flow: 'Disruptive', granularity: 'Anecdotal', hardware: 'None' }
    },
    {
      title: 'Clicker Systems & Live Quizzes',
      subtitle: 'e.g., iClickers, Kahoot, Mentimeter',
      badge: 'Episodic Tools',
      tone: 'amber',
      summary:
        'Discrete, episodic evaluation tools. They force the lecture to halt for a quiz rather than tracking the continuous, natural flow of comprehension.',
      metrics: { anonymity: 'Partial', flow: 'Halts Lecture', granularity: 'Per Question', hardware: 'Paid Remotes' }
    },
    {
      title: 'Our Innovation: The Confusion Button',
      subtitle: 'Physical ESP32 + Live Web Dashboard',
      badge: 'Proposed Solution',
      tone: 'indigo',
      summary:
        'Unlike prior art, our solution combines real-time physical and digital inputs with a continuous Confusion Timeline. It acts as a passive, aggregate, and completely friction-free stream, mapping exact friction points directly to specific minutes of the lecture.',
      metrics: { anonymity: '100% Anonymous', flow: 'Continuous', granularity: 'Minute-by-Minute', hardware: 'Low-Cost ESP32' }
    }
  ],

  // Tech stack & hardware specs
  softwareStack: [
    { layer: 'Frontend', tech: 'HTML / CSS / JavaScript', detail: 'Tailwind CSS responsive UI, interactive SVG Confusion Timeline, cross-tab live sync.' },
    { layer: 'Backend', tech: 'Python / Flask or Node.js', detail: 'REST & WebSocket ingestion endpoint validating anonymous event payloads per subject.' },
    { layer: 'Database', tech: 'SQLite / Firebase', detail: 'Lightweight time-series event storage keyed strictly by subject ID, topic, timestamp, and status.' }
  ],

  hardwareSpecs: [
    { item: 'ESP32 Microcontroller', qty: '1x', spec: 'Dual-core Wi-Fi + BLE board (3.3V logic, built-in HTTP/WS client).' },
    { item: 'Tactile Push Buttons', qty: '3x', spec: 'Green (Got it), Yellow (Unsure), Red (Confused) with internal pull-ups.' },
    { item: 'Status LEDs + Resistors', qty: '3x + 3x', spec: '5mm LEDs paired with 220Ω current-limiting resistors for tactile confirmation.' },
    { item: 'Solderless Breadboard', qty: '1x', spec: '400/830 tie-point prototype board for rapid circuit iteration.' },
    { item: 'Jumper Wires (M-M / M-F)', qty: '1 set', spec: 'Color-coded Dupont leads connecting buttons, LEDs, and ESP32 GPIO pins.' }
  ],

  pinout: [
    { signal: 'Got It Button (Green)', gpio: 'GPIO 12', led: 'GPIO 25', resistor: 'INPUT_PULLUP / 220Ω' },
    { signal: 'Unsure Button (Yellow)', gpio: 'GPIO 13', led: 'GPIO 26', resistor: 'INPUT_PULLUP / 220Ω' },
    { signal: 'Confused Button (Red)', gpio: 'GPIO 14', led: 'GPIO 27', resistor: 'INPUT_PULLUP / 220Ω' }
  ],

  // Design Thinking 5-Stage Process
  designThinkingStages: [
    { step: '01', name: 'Empathize', desc: 'Surveyed students on why they hesitate to raise hands during fast-paced lectures.' },
    { step: '02', name: 'Define', desc: 'Core insight: Silence ≠ understanding. Peer embarrassment hides real-time confusion spikes.' },
    { step: '03', name: 'Ideate', desc: 'Explored ambient lighting, anonymous polling, and tactile 3-state hardware desk buttons.' },
    { step: '04', name: 'Prototype', desc: 'Built ESP32 breadboard prototype paired with a live Tailwind + SVG web dashboard.' },
    { step: '05', name: 'Test', desc: 'Simulated classroom spikes to tune alert thresholds and instructor glanceability.' }
  ],

  // Interactive Software Flow Diagram Nodes
  flowDiagramNodes: [
    {
      id: 'flow-click',
      title: 'Student Click',
      subtitle: 'Anonymous Web Tap',
      icon: 'touch',
      accent: 'emerald',
      summary: 'A student taps Got It, Unsure, or Confused on mobile or laptop with zero login required.',
      payload: `{
  "subjectId": "hu103-design-thinking",
  "topic": "Tools for design thinking",
  "status": "confused",
  "timestamp": "2026-12-19T10:21:08Z",
  "source": "web"
}`,
      meta: [
        { label: 'Identity Stored', value: 'None (100% Anonymous)' },
        { label: 'Input Latency', value: '< 15 ms UI feedback' }
      ]
    },
    {
      id: 'flow-db',
      title: 'Database Log',
      subtitle: 'SQLite / Firebase',
      icon: 'database',
      accent: 'indigo',
      summary: 'Backend validates the status enum, strips any identifying headers, and appends a timestamped event row.',
      payload: `INSERT INTO feedback_events
  (subject_id, topic, status, logged_at)
VALUES
  ('hu103-design-thinking', 'Tools for design thinking', 'confused', '10:21:08');`,
      meta: [
        { label: 'Retention', value: 'Aggregate session log' },
        { label: 'Write Path', value: 'REST POST /api/feedback' }
      ]
    },
    {
      id: 'flow-dash',
      title: 'Dashboard Render',
      subtitle: 'Live Teacher Analytics',
      icon: 'chart',
      accent: 'rose',
      summary: 'Live counters, threshold alert banner, Confusion Timeline chart, and Post-Class Analytics recompute immediately.',
      payload: `{
  "counts": { "gotIt": 22, "unsure": 8, "confused": 5 },
  "alertActive": true,
  "peakTime": "10:21 AM",
  "mostConfusing": "Tools for design thinking"
}`,
      meta: [
        { label: 'Sync Channel', value: 'WebSocket / BroadcastChannel' },
        { label: 'Alert Check', value: 'confused >= threshold' }
      ]
    }
  ],

  // Interactive Hardware Block Diagram Nodes
  hardwareDiagramNodes: [
    {
      id: 'hw-buttons',
      title: 'Push Buttons',
      subtitle: '3× Tactile Inputs',
      icon: 'buttons',
      accent: 'emerald',
      summary: 'Three color-coded tactile push buttons let students submit comprehension feedback eyes-free on their desk.',
      code: `// Debounced button read (50ms)
if (digitalRead(BTN_RED) == LOW && millis() - lastPress > 50) {
  triggerFeedback("confused", LED_RED);
}`,
      meta: [
        { label: 'Pins', value: 'GPIO 12, 13, 14' },
        { label: 'Feedback', value: '3× 5mm LEDs + 220Ω' }
      ]
    },
    {
      id: 'hw-esp32',
      title: 'ESP32 MCU',
      subtitle: 'Logic & Debouncing',
      icon: 'chip',
      accent: 'indigo',
      summary: 'Reads button presses via internal pull-ups, flashes the matching status LED, and serializes a compact JSON payload.',
      code: `StaticJsonDocument<128> doc;
doc["subject"] = activeSubject;
doc["status"]  = status;
doc["device"]  = "desk-unit-01";
serializeJson(doc, body);`,
      meta: [
        { label: 'Logic Voltage', value: '3.3V DC' },
        { label: 'Debounce', value: '50 ms software filter' }
      ]
    },
    {
      id: 'hw-wifi',
      title: 'Wi-Fi Transport',
      subtitle: 'HTTP / WebSocket',
      icon: 'wifi',
      accent: 'sky',
      summary: 'Connects to the classroom LAN / hotspot and dispatches lightweight JSON packets to the server endpoint.',
      code: `HTTPClient http;
http.begin("http://class-server.local:5000/api/feedback");
http.addHeader("Content-Type", "application/json");
int code = http.POST(body);`,
      meta: [
        { label: 'Protocol', value: 'HTTP POST / WS over 2.4 GHz' },
        { label: 'Packet Size', value: '~96 bytes' }
      ]
    },
    {
      id: 'hw-server',
      title: 'Server & DB',
      subtitle: 'Node.js / Flask',
      icon: 'server',
      accent: 'amber',
      summary: 'Ingests both physical ESP32 events and mobile browser clicks into a single unified real-time stream.',
      code: `@app.post("/api/feedback")
def record_feedback():
    event = request.get_json()
    db.append(event["subject"], event["status"])
    socketio.emit("feedback:update", db.summary())
    return {"ok": True}, 201`,
      meta: [
        { label: 'Storage', value: 'SQLite / Firebase' },
        { label: 'Sources', value: 'Web + ESP32 unified' }
      ]
    },
    {
      id: 'hw-dash',
      title: 'Dashboard',
      subtitle: 'Projector / Laptop',
      icon: 'chart',
      accent: 'rose',
      summary: 'Displays live comprehension ratios, high-confusion alerts, and the annotated Confusion Timeline for the instructor.',
      code: `socket.on("feedback:update", (snapshot) => {
  updateCounters(snapshot.counts);
  updateTimeline(snapshot.timeline);
  evaluateAlertBanner(snapshot.counts.confused);
});`,
      meta: [
        { label: 'Refresh', value: 'Instant event-driven' },
        { label: 'Privacy', value: 'Aggregate display only' }
      ]
    }
  ]
};
