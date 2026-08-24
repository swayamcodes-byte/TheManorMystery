/**
 * ============================================================================
 * THE MANOR MYSTERY — CORE GAME ENGINE & DSA IMPLEMENTATION
 * ============================================================================
 * College Project: Data Structures & Algorithms Showcase
 * 
 * CORE DATA STRUCTURES IMPLEMENTED & COMMENTED FOR VIVA:
 * 1. GRAPH (Adjacency List)   -> Manor layout, rooms, doors & locked states
 * 2. BFS (Breadth-First Search) -> Detective's Instinct shortest path to nearest clue
 * 3. STACK (LIFO)             -> Move history and "Retrace Steps" (Undo) system
 * 4. HASH MAP (JS Map/Object) -> Suspect & clue lookups + O(1) contradiction engine
 * 
 * All audio is synthesized via Web Audio API (100% offline & zero dependencies).
 * ============================================================================
 */

/* ============================================================================
 * [DSA COMPONENT 1] GRAPH DATA STRUCTURE (ADJACENCY LIST)
 * ============================================================================
 * VIVA EXPLANATION:
 * - Why a Graph? 
 *   The manor consists of discrete rooms (vertices/nodes) connected by corridors 
 *   or doors (edges). Movement is restricted only along existing edges.
 * - Why an Adjacency List over an Adjacency Matrix?
 *   A manor with V=10 rooms and E=13 doors is a SPARSE GRAPH (E << V^2).
 *   Adjacency List uses O(V + E) memory vs O(V^2) for Matrix.
 *   Iterating over neighbors of a room takes O(deg(V)) time instead of O(V).
 * ============================================================================ */
class ManorGraph {
  constructor() {
    // Adjacency List: Map<RoomID, Set<NeighborRoomID>>
    this.adjacencyList = new Map();
    // Node Registry: Map<RoomID, RoomObject>
    this.rooms = new Map();
  }

  /**
   * Adds a room node to the graph
   * Time Complexity: O(1)
   */
  addRoom(roomData) {
    if (!this.adjacencyList.has(roomData.id)) {
      this.adjacencyList.set(roomData.id, new Set());
      this.rooms.set(roomData.id, { ...roomData });
    }
  }

  /**
   * Adds an undirected edge (corridor/door) between two rooms
   * Time Complexity: O(1)
   */
  addDoor(roomA, roomB) {
    if (this.adjacencyList.has(roomA) && this.adjacencyList.has(roomB)) {
      this.adjacencyList.get(roomA).add(roomB);
      this.adjacencyList.get(roomB).add(roomA);
    }
  }

  /**
   * Retrieves all directly connected rooms
   * Time Complexity: O(deg(V)) -> O(1) on average for sparse map
   */
  getNeighbors(roomId) {
    return Array.from(this.adjacencyList.get(roomId) || []);
  }

  /**
   * Checks if two rooms share a direct doorway
   * Time Complexity: O(1)
   */
  isAdjacent(roomA, roomB) {
    const neighbors = this.adjacencyList.get(roomA);
    return neighbors ? neighbors.has(roomB) : false;
  }

  /**
   * Retrieves room metadata
   * Time Complexity: O(1)
   */
  getRoom(roomId) {
    return this.rooms.get(roomId);
  }

  /**
   * Unlocks a room when the player has obtained the corresponding key
   * Time Complexity: O(1)
   */
  unlockRoom(roomId) {
    const room = this.rooms.get(roomId);
    if (room) {
      room.isLocked = false;
      return true;
    }
    return false;
  }

  /**
   * Returns a printable JSON-like snapshot for the Viva Inspector
   */
  getAdjacencySnapshot() {
    const snapshot = {};
    for (let [room, neighbors] of this.adjacencyList.entries()) {
      snapshot[room] = Array.from(neighbors);
    }
    return snapshot;
  }
}

/* ============================================================================
 * [DSA COMPONENT 2] BREADTH-FIRST SEARCH (BFS) ALGORITHM
 * ============================================================================
 * VIVA EXPLANATION:
 * - Why BFS?
 *   BFS explores the graph layer by layer using a FIFO Queue. In an unweighted 
 *   graph where each room transition costs 1 move, BFS is mathematically guaranteed
 *   to find the SHORTEST PATH to the closest objective (unfound clue/suspect/key).
 * - Time Complexity: O(V + E) where V = rooms (10) and E = doors (13).
 * - Space Complexity: O(V) for the queue, visited set, and parent map.
 * ============================================================================ */
function findShortestPathBFS(graph, startRoomId, isTargetRoomCallback, canEnterRoomCallback) {
  if (!graph.rooms.has(startRoomId)) return null;

  // FIFO Queue storing room IDs to visit
  const queue = [startRoomId];
  // Visited Set to avoid infinite loops and cycles in the graph
  const visited = new Set([startRoomId]);
  // Parent Map to reconstruct the shortest path: childId -> parentId
  const parent = new Map();
  parent.set(startRoomId, null);

  let targetFound = null;

  // BFS Queue loop
  while (queue.length > 0) {
    const current = queue.shift();

    // Check if the current room satisfies the target condition (excluding starting room)
    if (current !== startRoomId && isTargetRoomCallback(current)) {
      targetFound = current;
      break;
    }

    // Traverse all adjacent neighbors
    const neighbors = graph.getNeighbors(current);
    for (const neighbor of neighbors) {
      if (!visited.has(neighbor)) {
        // Can only traverse if door is unlocked or detective holds the key
        if (canEnterRoomCallback(neighbor)) {
          visited.add(neighbor);
          parent.set(neighbor, current);
          queue.push(neighbor);
        }
      }
    }
  }

  // If a target room was discovered, backtrack to construct the path array
  if (targetFound) {
    const path = [];
    let curr = targetFound;
    while (curr !== null) {
      path.unshift(curr);
      curr = parent.get(curr);
    }
    return {
      targetRoomId: targetFound,
      path: path, // e.g. ['foyer', 'ballroom', 'library']
      steps: path.length - 1
    };
  }

  return null; // No accessible target found
}

/* ============================================================================
 * [DSA COMPONENT 3] STACK DATA STRUCTURE (LIFO - MOVE HISTORY)
 * ============================================================================
 * VIVA EXPLANATION:
 * - Why a Stack?
 *   A Stack operates on Last-In, First-Out (LIFO) discipline. When the detective 
 *   wishes to "Retrace Steps" (Undo), the most recently visited room must be 
 *   popped first.
 * - Time Complexity: O(1) for push, pop, peek, size.
 * - Space Complexity: O(N) where N is the number of moves taken.
 * ============================================================================ */
class MoveHistoryStack {
  constructor() {
    this.stack = [];
  }

  /**
   * Pushes the current room onto the stack before moving
   * Time Complexity: O(1)
   */
  push(roomId) {
    this.stack.push(roomId);
  }

  /**
   * Pops and returns the most recently visited room
   * Time Complexity: O(1)
   */
  pop() {
    if (this.isEmpty()) return null;
    return this.stack.pop();
  }

  /**
   * Inspects the top room without removing it
   * Time Complexity: O(1)
   */
  peek() {
    if (this.isEmpty()) return null;
    return this.stack[this.stack.length - 1];
  }

  isEmpty() {
    return this.stack.length === 0;
  }

  size() {
    return this.stack.length;
  }

  clear() {
    this.stack = [];
  }

  toArray() {
    return [...this.stack];
  }
}

/* ============================================================================
 * [DSA COMPONENT 4] HASH MAP (SUSPECT DOSSIERS & CONTRADICTION ENGINE)
 * ============================================================================
 * VIVA EXPLANATION:
 * - Why a Hash Map?
 *   Allows instant O(1) average lookup of Suspect records and Clue items by key ID.
 * - Contradiction Engine:
 *   When a clue is discovered, we perform O(1) cross-referencing against suspect 
 *   alibis. If `clue.contradictsSuspect` matches a suspect in our Hash Map, we flag 
 *   that suspect's alibi as compromised in O(1) time.
 * ============================================================================ */
class CaseDossierEngine {
  constructor(suspectsData, cluesData) {
    // Hash Map: Suspect ID -> Suspect Object
    this.suspectMap = new Map();
    // Hash Map: Clue ID -> Clue Object
    this.clueMap = new Map();
    
    // Discovered items tracking
    this.discoveredClues = new Set();
    this.examinedSuspects = new Set();
    this.contradictionsFound = new Map(); // suspectId -> array of contradicting clueIds

    // Populate initial hash maps
    for (let key in suspectsData) {
      this.suspectMap.set(key, { ...suspectsData[key], contradictions: [] });
    }
    for (let key in cluesData) {
      this.clueMap.set(key, { ...cluesData[key] });
    }
  }

  /**
   * Registers a newly found clue and triggers the O(1) Contradiction Check
   * Returns details if an alibi contradiction was triggered.
   */
  registerDiscoveredClue(clueId) {
    if (!this.clueMap.has(clueId) || this.discoveredClues.has(clueId)) {
      return null;
    }

    this.discoveredClues.add(clueId);
    const clue = this.clueMap.get(clueId);

    // Contradiction Cross-Reference Check (Hash Map O(1) lookup)
    if (clue.contradictsSuspect && this.suspectMap.has(clue.contradictsSuspect)) {
      const suspect = this.suspectMap.get(clue.contradictsSuspect);
      if (!suspect.contradictions.includes(clueId)) {
        suspect.contradictions.push(clueId);
      }

      if (!this.contradictionsFound.has(clue.contradictsSuspect)) {
        this.contradictionsFound.set(clue.contradictsSuspect, []);
      }
      this.contradictionsFound.get(clue.contradictsSuspect).push(clueId);

      return {
        hasContradiction: true,
        suspectName: suspect.name,
        suspectRole: suspect.role,
        clueTitle: clue.title,
        contradictionText: suspect.contradictionText
      };
    }

    return { hasContradiction: false, clueTitle: clue.title };
  }

  /**
   * Marks a suspect as interrogated/interviewed
   * Time Complexity: O(1)
   */
  registerExaminedSuspect(suspectId) {
    if (this.suspectMap.has(suspectId)) {
      this.examinedSuspects.add(suspectId);
    }
  }

  getSuspect(suspectId) {
    return this.suspectMap.get(suspectId);
  }

  getClue(clueId) {
    return this.clueMap.get(clueId);
  }

  hasClue(clueId) {
    return this.discoveredClues.has(clueId);
  }

  getDiscoveredCluesList() {
    return Array.from(this.discoveredClues).map(id => this.clueMap.get(id));
  }

  getAllSuspectsList() {
    return Array.from(this.suspectMap.values());
  }

  getContradictionCount() {
    let count = 0;
    for (let list of this.contradictionsFound.values()) {
      count += list.length;
    }
    return count;
  }
}

/* ============================================================================
 * WEB AUDIO API SYNTHESIZER (1920s Atmospheric Sound FX)
 * ============================================================================
 * Fully self-contained procedural sound synthesizer. No audio files needed!
 * ============================================================================ */
class SoundEngine {
  constructor() {
    this.ctx = null;
    this.isMuted = false;
  }

  init() {
    if (!this.ctx) {
      const AudioContext = window.AudioContext || window.webkitAudioContext;
      if (AudioContext) {
        this.ctx = new AudioContext();
      }
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  toggleMute() {
    this.isMuted = !this.isMuted;
    return this.isMuted;
  }

  // Old Pocket Watch Tick
  playTick() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(1200, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(300, this.ctx.currentTime + 0.03);

    gain.gain.setValueAtTime(0.15, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.03);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.03);
  }

  // Typewriter Key Clack / Button Click
  playClick() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(600, this.ctx.currentTime);
    osc.frequency.exponentialRampToValueAtTime(80, this.ctx.currentTime + 0.04);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.04);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.04);
  }

  // Paper Dossier Page Flip
  playPaperFlip() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    // Filtered noise burst for paper rustle
    const bufferSize = this.ctx.sampleRate * 0.08;
    const buffer = this.ctx.createBuffer(1, bufferSize, this.ctx.sampleRate);
    const data = buffer.getChannelData(0);
    for (let i = 0; i < bufferSize; i++) {
      data[i] = Math.random() * 2 - 1;
    }

    const noise = this.ctx.createBufferSource();
    noise.buffer = buffer;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'bandpass';
    filter.frequency.value = 1400;
    filter.Q.value = 1.2;

    const gain = this.ctx.createGain();
    gain.gain.setValueAtTime(0.25, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + 0.08);

    noise.connect(filter);
    filter.connect(gain);
    gain.connect(this.ctx.destination);
    noise.start();
  }

  // Clue Discovered Harp Chime
  playClueChime() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const notes = [523.25, 659.25, 783.99, 1046.50]; // C5, E5, G5, C6
    notes.forEach((freq, index) => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = freq;

      const startTime = this.ctx.currentTime + index * 0.07;
      gain.gain.setValueAtTime(0.2, startTime);
      gain.gain.exponentialRampToValueAtTime(0.001, startTime + 0.4);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(startTime);
      osc.stop(startTime + 0.4);
    });
  }

  // Contradiction Flag Minor Chord (Eerie Noir Stinger)
  playContradictionStinger() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const chords = [220, 261.63, 311.13, 440]; // A Minor / Diminished feel
    chords.forEach(freq => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = freq;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 800;

      gain.gain.setValueAtTime(0.18, this.ctx.currentTime);
      gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.7);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      osc.stop(this.ctx.currentTime + 0.7);
    });
  }

  // Door Unlock / Creak
  playDoorUnlock() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(350, this.ctx.currentTime);
    osc.frequency.linearRampToValueAtTime(520, this.ctx.currentTime + 0.15);
    osc.frequency.linearRampToValueAtTime(400, this.ctx.currentTime + 0.25);

    gain.gain.setValueAtTime(0.2, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, this.ctx.currentTime + 0.25);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start();
    osc.stop(this.ctx.currentTime + 0.25);
  }

  // Victory Fanfare
  playVictory() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const fanfare = [
      { f: 523.25, d: 0.15 },
      { f: 659.25, d: 0.15 },
      { f: 783.99, d: 0.15 },
      { f: 1046.5, d: 0.5 }
    ];
    let time = this.ctx.currentTime;
    fanfare.forEach(note => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = note.f;
      gain.gain.setValueAtTime(0.3, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + note.d);

      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + note.d);
      time += note.d;
    });
  }

  // Defeat Chime
  playDefeat() {
    if (this.isMuted) return;
    this.init();
    if (!this.ctx) return;

    const notes = [440, 392, 349.23, 293.66];
    let time = this.ctx.currentTime;
    notes.forEach(f => {
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sawtooth';
      osc.frequency.value = f;

      const filter = this.ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.value = 600;

      gain.gain.setValueAtTime(0.2, time);
      gain.gain.exponentialRampToValueAtTime(0.001, time + 0.35);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(time);
      osc.stop(time + 0.35);
      time += 0.25;
    });
  }
}

/* ============================================================================
 * MAIN GAME CONTROLLER & UI ORCHESTRATION
 * ============================================================================ */
class ManorMysteryGame {
  constructor() {
    // Instantiate Data Structures
    this.graph = new ManorGraph();
    this.moveStack = new MoveHistoryStack();
    this.dossier = new CaseDossierEngine(MANOR_STORY.suspects, MANOR_STORY.clues);
    this.sound = new SoundEngine();

    // Game State Variables
    this.currentRoomId = "foyer";
    this.heldKeys = new Set();
    this.difficulty = "medium";
    this.maxMoves = 25;
    this.movesRemaining = 25;
    this.totalMovesMade = 0;
    this.hintsUsed = 0;
    this.undosUsed = 0;
    this.timerSeconds = null;
    this.timerInterval = null;
    this.activeHintPath = null;
    this.visitedRooms = new Set(["foyer"]);
    this.isGameOver = false;

    // Initialize Blueprint and Graph
    this.initializeGraph();
  }

  /**
   * Populates the Manor Graph from story data
   */
  initializeGraph() {
    // Add all Room Vertices
    for (let id in MANOR_STORY.rooms) {
      this.graph.addRoom(MANOR_STORY.rooms[id]);
    }
    // Add all Corridor Edges
    for (let [roomA, roomB] of MANOR_STORY.connections) {
      this.graph.addDoor(roomA, roomB);
    }
  }

  /**
   * Starts a new game with chosen difficulty
   */
  startGame(difficulty = "medium") {
    this.difficulty = difficulty;
    this.currentRoomId = "foyer";
    this.heldKeys = new Set();
    this.moveStack.clear();
    this.dossier = new CaseDossierEngine(MANOR_STORY.suspects, MANOR_STORY.clues);
    this.visitedRooms = new Set(["foyer"]);
    this.activeHintPath = null;
    this.isGameOver = false;
    this.totalMovesMade = 0;
    this.hintsUsed = 0;
    this.undosUsed = 0;

    // Reset locked rooms
    for (let id in MANOR_STORY.rooms) {
      this.graph.rooms.get(id).isLocked = MANOR_STORY.rooms[id].isLocked;
    }

    // Set Difficulty parameters
    if (difficulty === "easy") {
      this.maxMoves = 35;
      this.movesRemaining = 35;
      this.timerSeconds = null;
    } else if (difficulty === "medium") {
      this.maxMoves = 25;
      this.movesRemaining = 25;
      this.timerSeconds = null;
    } else if (difficulty === "hard") {
      this.maxMoves = 18;
      this.movesRemaining = 18;
      this.timerSeconds = 180; // 3 minutes countdown
    }

    if (this.timerInterval) clearInterval(this.timerInterval);
    if (this.timerSeconds !== null) {
      this.startTimer();
    }

    // Check starting room for clues
    this.investigateCurrentRoom(false);

    // Initial UI Render
    this.renderAll();
    this.sound.playClick();
  }

  startTimer() {
    this.timerInterval = setInterval(() => {
      if (this.isGameOver) {
        clearInterval(this.timerInterval);
        return;
      }
      this.timerSeconds--;
      this.updateTimerDisplay();
      if (this.timerSeconds <= 0) {
        clearInterval(this.timerInterval);
        this.handleTimeOut();
      }
    }, 1000);
  }

  updateTimerDisplay() {
    const timerElem = document.getElementById("timer-display");
    if (!timerElem) return;
    if (this.timerSeconds === null) {
      timerElem.parentElement.style.display = "none";
      return;
    }
    timerElem.parentElement.style.display = "inline-flex";
    const mins = Math.floor(this.timerSeconds / 60);
    const secs = this.timerSeconds % 60;
    timerElem.textContent = `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
    if (this.timerSeconds <= 30) {
      timerElem.classList.add("timer-urgent");
      this.sound.playTick();
    }
  }

  handleTimeOut() {
    this.isGameOver = true;
    this.sound.playDefeat();
    this.showGameOverModal(
      "TIME HAS EXPIRED!",
      "The morning sun breaks through the Manor windows. The local police chief arrives, and having insufficient evidence gathered in time, the culprit slips away into the London fog. The case goes cold forever.",
      false
    );
  }

  /**
   * Attempts to move the detective to targetRoomId
   * Validates adjacency and locked status using the ManorGraph.
   */
  moveToRoom(targetRoomId) {
    if (this.isGameOver) return;
    if (targetRoomId === this.currentRoomId) return;

    // 1. Graph Check: Is the target room connected directly to current room?
    if (!this.graph.isAdjacent(this.currentRoomId, targetRoomId)) {
      this.showNotification("Cannot travel there directly! That room is not connected by a doorway.", "warning");
      return;
    }

    const targetRoom = this.graph.getRoom(targetRoomId);

    // 2. Lock Check: Is the room locked?
    if (targetRoom.isLocked) {
      if (targetRoom.requiredKey && this.heldKeys.has(targetRoom.requiredKey)) {
        // Unlock room with key
        this.graph.unlockRoom(targetRoomId);
        this.sound.playDoorUnlock();
        this.showNotification(targetRoom.unlockMessage || `Unlocked ${targetRoom.name}!`, "success");
      } else {
        this.sound.playClick();
        this.showNotification(`🔒 ${targetRoom.name} is LOCKED! You must discover its key elsewhere in the Manor first.`, "danger");
        return;
      }
    }

    // 3. Stack Action: Push current room to MoveHistoryStack for undo functionality
    this.moveStack.push(this.currentRoomId);

    // 4. Update Game State
    this.currentRoomId = targetRoomId;
    this.visitedRooms.add(targetRoomId);
    this.movesRemaining--;
    this.totalMovesMade++;
    this.activeHintPath = null; // Clear hint highlight on movement

    this.sound.playDoorUnlock();

    // 5. Investigate Room
    this.investigateCurrentRoom(true);

    // 6. Check Move Limit
    if (this.movesRemaining <= 0) {
      this.isGameOver = true;
      this.sound.playDefeat();
      this.showGameOverModal(
        "OUT OF MOVES!",
        "You have exhausted all your allocated moves and stamina. Without a decisive case built, the suspects disperse, and the true murderer escapes justice.",
        false
      );
      this.renderAll();
      return;
    }

    // 7. Re-render UI
    this.renderAll();
  }

  /**
   * Retrace Steps / Undo Functionality
   * Uses the MoveHistoryStack (LIFO) to pop the previous room.
   */
  retraceSteps() {
    if (this.isGameOver) return;
    if (this.moveStack.isEmpty()) {
      this.showNotification("No previous steps in history to retrace!", "info");
      return;
    }

    // Stack Pop (LIFO)
    const previousRoomId = this.moveStack.pop();
    this.currentRoomId = previousRoomId;
    this.undosUsed++;
    this.activeHintPath = null;

    this.sound.playPaperFlip();
    this.showNotification(`Step retraced! Back to ${this.graph.getRoom(previousRoomId).name}.`, "info");
    this.renderAll();
  }

  /**
   * Detective's Instinct (BFS Hint System)
   * Calculates the shortest path to the nearest unfound clue or unvisited room.
   */
  triggerDetectiveInstinct() {
    if (this.isGameOver) return;

    // Target condition: Room with an unfound clue or unexamined suspect
    const isTargetRoom = (roomId) => {
      const room = this.graph.getRoom(roomId);
      if (room.clueId && !this.dossier.hasClue(room.clueId)) return true;
      if (room.suspectId && !this.dossier.examinedSuspects.has(room.suspectId)) return true;
      return false;
    };

    // Traversal condition: Can enter if unlocked or key is in inventory
    const canEnterRoom = (roomId) => {
      const room = this.graph.getRoom(roomId);
      if (!room.isLocked) return true;
      return room.requiredKey && this.heldKeys.has(room.requiredKey);
    };

    // Execute BFS
    const bfsResult = findShortestPathBFS(this.graph, this.currentRoomId, isTargetRoom, canEnterRoom);

    if (bfsResult) {
      this.activeHintPath = bfsResult.path;
      this.hintsUsed++;
      this.sound.playClueChime();

      const nextRoomName = this.graph.getRoom(bfsResult.path[1]).name;
      const targetRoomName = this.graph.getRoom(bfsResult.targetRoomId).name;

      this.showNotification(
        `💡 Detective's Instinct (BFS Shortest Path): Head toward "${nextRoomName}" to reach unexplored lead in "${targetRoomName}" (${bfsResult.steps} rooms away).`,
        "gold"
      );
    } else {
      this.sound.playClick();
      this.showNotification("All accessible clues and leads have been discovered! Head to the Accusation Board.", "info");
    }

    this.renderAll();
  }

  /**
   * Investigates the current room: collects clues, unlocks keys, checks contradictions
   */
  investigateCurrentRoom(isNewMove = true) {
    const room = this.graph.getRoom(this.currentRoomId);
    let clueFoundObj = null;
    let contradictionInfo = null;

    // 1. Discover Clue if present
    if (room.clueId && !this.dossier.hasClue(room.clueId)) {
      const clue = this.dossier.getClue(room.clueId);
      contradictionInfo = this.dossier.registerDiscoveredClue(room.clueId);
      clueFoundObj = clue;

      // Check if this clue grants a key
      if (clue.revealsKey) {
        this.heldKeys.add(clue.revealsKey);
      }

      if (isNewMove) {
        if (contradictionInfo && contradictionInfo.hasContradiction) {
          this.sound.playContradictionStinger();
          this.showNotification(
            `🚨 ALIBI CONTRADICTION EXPOSED: ${clue.title} directly disproves ${contradictionInfo.suspectName}'s claims!`,
            "danger"
          );
        } else {
          this.sound.playClueChime();
          this.showNotification(`🔍 Evidence Uncovered: ${clue.title}! Added to Case Dossier.`, "success");
        }
      }
    }

    // 2. Interrogate Suspect if present
    if (room.suspectId) {
      this.dossier.registerExaminedSuspect(room.suspectId);
    }

    return { clue: clueFoundObj, contradiction: contradictionInfo };
  }

  /**
   * Evaluates the Final Accusation submitted by the detective
   */
  submitAccusation(accusedSuspectId, weaponClueId, proofClueId) {
    if (this.isGameOver) return;
    this.isGameOver = true;

    const isCorrectSuspect = (accusedSuspectId === MANOR_STORY.solution.culpritId);
    const isCorrectWeapon = (weaponClueId === MANOR_STORY.solution.weaponClueId);
    const isCorrectProof = (proofClueId === MANOR_STORY.solution.criticalProofClueId || proofClueId === "scratched_record" || proofClueId === "broken_watch");

    const accusedSuspect = this.dossier.getSuspect(accusedSuspectId);

    if (isCorrectSuspect && isCorrectWeapon) {
      // VICTORY!
      this.sound.playVictory();
      this.showGameOverModal(
        "CASE CLOSED: KILLER BROUGHT TO JUSTICE!",
        `EXTRA! EXTRA! READ ALL ABOUT IT!\n\nDetective exposes ${accusedSuspect.name} (${accusedSuspect.role}) as the true mastermind behind the Blackwood Manor murder!\n\n${MANOR_STORY.solution.explanation}`,
        true
      );
    } else {
      // DEFEAT / WRONG ACCUSATION
      this.sound.playDefeat();
      let wrongReason = "";
      if (!isCorrectSuspect) {
        wrongReason = MANOR_STORY.solution.wrongCulpritExplanations[accusedSuspectId] || "You accused an innocent party while the real killer slipped away.";
      } else {
        wrongReason = `You correctly identified ${accusedSuspect.name}, but failed to present the true murder weapon (${this.dossier.getClue(MANOR_STORY.solution.weaponClueId).title}), allowing their high-priced defense attorney to dismiss the charges!`;
      }

      this.showGameOverModal(
        "MISTRIAL: THE INNOCENT CONDEMNED!",
        `TRAGIC MISCARRIAGE OF JUSTICE!\n\n${wrongReason}\n\n${MANOR_STORY.solution.explanation}`,
        false
      );
    }
  }

  /* ==========================================================================
   * UI RENDERING & DOM UPDATES
   * ========================================================================== */

  renderAll() {
    this.renderHeader();
    this.renderBlueprintMap();
    this.renderRoomInvestigationPanel();
    this.renderCaseDossier();
    this.renderDSAInspector();
    this.updateAccusationModalSelects();
  }

  renderHeader() {
    // Moves Pocket Watch
    const movesElem = document.getElementById("moves-count");
    if (movesElem) {
      movesElem.textContent = this.movesRemaining;
      if (this.movesRemaining <= 5) {
        movesElem.parentElement.classList.add("danger-gauge");
      } else {
        movesElem.parentElement.classList.remove("danger-gauge");
      }
    }

    // Undo Button Status
    const undoBtn = document.getElementById("btn-undo");
    if (undoBtn) {
      undoBtn.disabled = this.moveStack.isEmpty() || this.isGameOver;
    }

    // Hint Button Status
    const hintBtn = document.getElementById("btn-hint");
    if (hintBtn) {
      hintBtn.disabled = this.isGameOver;
    }

    // Clues / Contradictions Counter Badge
    const cluesCountBadge = document.getElementById("badge-clues-count");
    if (cluesCountBadge) {
      cluesCountBadge.textContent = `${this.dossier.discoveredClues.size} / 10`;
    }

    const contradictionsBadge = document.getElementById("badge-contradictions-count");
    if (contradictionsBadge) {
      contradictionsBadge.textContent = this.dossier.getContradictionCount();
    }
  }

  /**
   * Renders the interactive SVG Blueprint Map
   */
  renderBlueprintMap() {
    const svg = document.getElementById("blueprint-svg");
    if (!svg) return;

    svg.innerHTML = ""; // Clear existing SVG elements

    const defs = document.createElementNS("http://www.w3.org/2000/svg", "defs");
    defs.innerHTML = `
      <!-- Glow filter for current player pin -->
      <filter id="gold-glow" x="-50%" y="-50%" width="200%" height="200%">
        <feGaussianBlur in="SourceGraphic" stdDeviation="4" result="blur" />
        <feMerge>
          <feMergeNode in="blur" />
          <feMergeNode in="SourceGraphic" />
        </feMerge>
      </filter>
      <!-- Vintage Blueprint Grid Pattern -->
      <pattern id="blueprint-grid" width="20" height="20" patternUnits="userSpaceOnUse">
        <path d="M 20 0 L 0 0 0 20" fill="none" stroke="rgba(212, 175, 55, 0.08)" stroke-width="1" />
      </pattern>
    `;
    svg.appendChild(defs);

    // 1. Blueprint Grid Background
    const bgRect = document.createElementNS("http://www.w3.org/2000/svg", "rect");
    bgRect.setAttribute("width", "100%");
    bgRect.setAttribute("height", "100%");
    bgRect.setAttribute("fill", "url(#blueprint-grid)");
    svg.appendChild(bgRect);

    // 2. Draw Corridor Edges (Graph Connections)
    for (let [roomAId, roomBId] of MANOR_STORY.connections) {
      const roomA = this.graph.getRoom(roomAId);
      const roomB = this.graph.getRoom(roomBId);

      const line = document.createElementNS("http://www.w3.org/2000/svg", "line");
      line.setAttribute("x1", `${roomA.x}%`);
      line.setAttribute("y1", `${roomA.y}%`);
      line.setAttribute("x2", `${roomB.x}%`);
      line.setAttribute("y2", `${roomB.y}%`);
      line.setAttribute("class", "blueprint-edge");

      // Check if edge is part of the active BFS hint path
      if (this.activeHintPath && this.activeHintPath.length > 1) {
        for (let i = 0; i < this.activeHintPath.length - 1; i++) {
          const u = this.activeHintPath[i];
          const v = this.activeHintPath[i + 1];
          if ((u === roomAId && v === roomBId) || (u === roomBId && v === roomAId)) {
            line.classList.add("edge-hint-active");
          }
        }
      }

      svg.appendChild(line);
    }

    // 3. Draw Room Nodes
    const currentNeighbors = new Set(this.graph.getNeighbors(this.currentRoomId));

    for (let [roomId, room] of this.graph.rooms.entries()) {
      const isCurrent = (roomId === this.currentRoomId);
      const isAdjacent = currentNeighbors.has(roomId);
      const isVisited = this.visitedRooms.has(roomId);
      const isHintNode = this.activeHintPath && this.activeHintPath.includes(roomId);
      const hasUnfoundClue = room.clueId && !this.dossier.hasClue(room.clueId);

      const nodeGroup = document.createElementNS("http://www.w3.org/2000/svg", "g");
      nodeGroup.setAttribute("class", `blueprint-node ${isCurrent ? 'node-current' : ''} ${isAdjacent ? 'node-adjacent' : ''} ${room.isLocked ? 'node-locked' : ''} ${isHintNode ? 'node-hint' : ''}`);
      nodeGroup.setAttribute("data-room-id", roomId);
      nodeGroup.style.cursor = isAdjacent ? "pointer" : "default";

      // Click to travel
      nodeGroup.addEventListener("click", () => {
        if (isAdjacent) {
          this.moveToRoom(roomId);
        } else if (!isCurrent) {
          this.showNotification(`Cannot jump to ${room.name}! You must walk room by room through adjacent doors.`, "info");
        }
      });

      // Node Outer Circle / Deco Plaque
      const circle = document.createElementNS("http://www.w3.org/2000/svg", "circle");
      circle.setAttribute("cx", `${room.x}%`);
      circle.setAttribute("cy", `${room.y}%`);
      circle.setAttribute("r", isCurrent ? "24" : "18");
      circle.setAttribute("class", "node-circle");
      if (isCurrent) {
        circle.setAttribute("filter", "url(#gold-glow)");
      }
      nodeGroup.appendChild(circle);

      // Node Icon / Emoji
      const iconText = document.createElementNS("http://www.w3.org/2000/svg", "text");
      iconText.setAttribute("x", `${room.x}%`);
      iconText.setAttribute("y", `${room.y + 1}%`);
      iconText.setAttribute("text-anchor", "middle");
      iconText.setAttribute("dominant-baseline", "central");
      iconText.setAttribute("class", "node-icon");
      iconText.textContent = room.isLocked ? "🔒" : room.icon;
      nodeGroup.appendChild(iconText);

      // Room Title Label
      const label = document.createElementNS("http://www.w3.org/2000/svg", "text");
      label.setAttribute("x", `${room.x}%`);
      label.setAttribute("y", `${room.y + (isCurrent ? 6 : 5)}%`);
      label.setAttribute("text-anchor", "middle");
      label.setAttribute("class", "node-label");
      label.textContent = room.name.replace("The ", "");
      nodeGroup.appendChild(label);

      // Clue indicator dot if clue remains unfound in visited room
      if (isVisited && hasUnfoundClue && !isCurrent) {
        const clueBadge = document.createElementNS("http://www.w3.org/2000/svg", "circle");
        clueBadge.setAttribute("cx", `${room.x + 2}%`);
        clueBadge.setAttribute("cy", `${room.y - 2}%`);
        clueBadge.setAttribute("r", "5");
        clueBadge.setAttribute("class", "node-clue-badge");
        nodeGroup.appendChild(clueBadge);
      }

      svg.appendChild(nodeGroup);
    }
  }

  /**
   * Renders the center Room Investigation display
   */
  renderRoomInvestigationPanel() {
    const currentRoom = this.graph.getRoom(this.currentRoomId);
    const roomTitleElem = document.getElementById("room-title");
    const roomSubtitleElem = document.getElementById("room-subtitle");
    const roomDescElem = document.getElementById("room-description");
    const connectedDoorsElem = document.getElementById("connected-doors-list");
    const roomClueCard = document.getElementById("room-clue-card");
    const roomSuspectCard = document.getElementById("room-suspect-card");

    if (roomTitleElem) roomTitleElem.textContent = currentRoom.name;
    if (roomSubtitleElem) roomSubtitleElem.textContent = currentRoom.eraName;
    if (roomDescElem) roomDescElem.textContent = currentRoom.description;

    // Connected Doors Navigation Chips
    if (connectedDoorsElem) {
      connectedDoorsElem.innerHTML = "";
      const neighbors = this.graph.getNeighbors(this.currentRoomId);
      neighbors.forEach(neighborId => {
        const neighborRoom = this.graph.getRoom(neighborId);
        const btn = document.createElement("button");
        btn.className = `btn-door-chip ${neighborRoom.isLocked ? 'chip-locked' : ''}`;
        btn.innerHTML = `${neighborRoom.isLocked ? '🔒' : neighborRoom.icon} <span>${neighborRoom.name}</span>`;
        btn.addEventListener("click", () => this.moveToRoom(neighborId));
        connectedDoorsElem.appendChild(btn);
      });
    }

    // Clue Discovery Card
    if (roomClueCard) {
      if (currentRoom.clueId && this.dossier.hasClue(currentRoom.clueId)) {
        const clue = this.dossier.getClue(currentRoom.clueId);
        roomClueCard.style.display = "block";
        roomClueCard.innerHTML = `
          <div class="vintage-card-header">
            <span class="clue-tag">${clue.tag}</span>
            <h4>${clue.icon} ${clue.title}</h4>
          </div>
          <p class="clue-desc">${clue.description}</p>
          ${clue.revealsKey ? `<div class="key-badge">🔑 Unlocks a locked chamber!</div>` : ''}
          ${clue.contradictsSuspect ? `<div class="contradiction-alert">⚠️ Contradicts an alibi in the suspect files!</div>` : ''}
        `;
      } else {
        roomClueCard.style.display = "none";
      }
    }

    // Suspect Dialogue Card
    if (roomSuspectCard) {
      if (currentRoom.suspectId) {
        const suspect = this.dossier.getSuspect(currentRoom.suspectId);
        const hasContradiction = suspect.contradictions.length > 0;
        roomSuspectCard.style.display = "block";
        roomSuspectCard.innerHTML = `
          <div class="vintage-card-header">
            <span class="suspect-tag">Suspect Present</span>
            <h4>${suspect.avatar} ${suspect.name} — <small>${suspect.role}</small></h4>
          </div>
          <p class="suspect-quote">"${suspect.quote}"</p>
          <div class="alibi-box">
            <strong>Statement & Alibi:</strong>
            <p>${suspect.alibi}</p>
          </div>
          ${hasContradiction ? `
            <div class="contradiction-banner">
              <strong>🚨 CONTRADICTION DETECTED:</strong>
              <p>${suspect.contradictionText}</p>
            </div>
          ` : `
            <div class="alibi-status-ok">Alibi unverified. Gather further evidence.</div>
          `}
        `;
      } else {
        roomSuspectCard.style.display = "none";
      }
    }
  }

  /**
   * Renders the Case Dossier tabs (Clues & Suspects)
   */
  renderCaseDossier() {
    // 1. Render Evidence Locker List
    const cluesContainer = document.getElementById("dossier-clues-list");
    if (cluesContainer) {
      const discoveredList = this.dossier.getDiscoveredCluesList();
      if (discoveredList.length === 0) {
        cluesContainer.innerHTML = `<p class="empty-dossier">No evidence cataloged yet. Explore the Manor rooms to uncover clues.</p>`;
      } else {
        cluesContainer.innerHTML = discoveredList.map(clue => `
          <div class="dossier-clue-item">
            <div class="clue-icon-frame">${clue.icon}</div>
            <div class="clue-details">
              <h5>${clue.title}</h5>
              <span class="clue-location">Found in: ${this.graph.getRoom(clue.roomFound).name}</span>
              <p>${clue.description}</p>
              ${clue.contradictsSuspect ? `<span class="badge-debunked">Contradicts Suspect Alibi</span>` : ''}
            </div>
          </div>
        `).join("");
      }
    }

    // 2. Render Suspect Profiles
    const suspectsContainer = document.getElementById("dossier-suspects-list");
    if (suspectsContainer) {
      const suspectsList = this.dossier.getAllSuspectsList();
      suspectsContainer.innerHTML = suspectsList.map(suspect => {
        const isInterviewed = this.dossier.examinedSuspects.has(suspect.id);
        const hasContradiction = suspect.contradictions.length > 0;
        return `
          <div class="dossier-suspect-item ${hasContradiction ? 'suspect-compromised' : ''}">
            <div class="suspect-head">
              <span class="suspect-avatar">${suspect.avatar}</span>
              <div>
                <h5>${suspect.name}</h5>
                <span class="suspect-role">${suspect.role}</span>
              </div>
              ${hasContradiction ? `<span class="badge-liar">ALIBI BROKEN</span>` : (isInterviewed ? `<span class="badge-questioned">Interviewed</span>` : `<span class="badge-unmet">Not Questioned</span>`)}
            </div>
            <p class="suspect-portrait">${suspect.portraitDesc}</p>
            <div class="suspect-alibi-dossier">
              <strong>Alibi Statement:</strong>
              <p>${isInterviewed ? suspect.alibi : "Suspect has not yet been questioned in their room."}</p>
            </div>
            ${hasContradiction ? `
              <div class="dossier-contradiction-box">
                <strong>Discrepancy / Lie:</strong>
                <p>${suspect.contradictionText}</p>
              </div>
            ` : ''}
          </div>
        `;
      }).join("");
    }
  }

  /**
   * Renders the live DSA Viva Inspector tab
   */
  renderDSAInspector() {
    // 1. Adjacency List Visualization
    const adjElem = document.getElementById("dsa-adj-list");
    if (adjElem) {
      const snapshot = this.graph.getAdjacencySnapshot();
      adjElem.innerHTML = Object.entries(snapshot).map(([room, neighbors]) => {
        const isCurrent = (room === this.currentRoomId);
        return `
          <div class="dsa-row ${isCurrent ? 'dsa-active-row' : ''}">
            <span class="dsa-key">${room} ${isCurrent ? '📍[CURRENT]' : ''}:</span>
            <span class="dsa-val">[${neighbors.join(', ')}]</span>
          </div>
        `;
      }).join("");
    }

    // 2. Move Stack Visualization (LIFO)
    const stackElem = document.getElementById("dsa-stack-view");
    if (stackElem) {
      const stackArr = this.moveStack.toArray();
      if (stackArr.length === 0) {
        stackElem.innerHTML = `<div class="dsa-stack-empty">Stack is empty (at starting node)</div>`;
      } else {
        stackElem.innerHTML = stackArr.map((roomId, idx) => `
          <div class="dsa-stack-frame ${idx === stackArr.length - 1 ? 'dsa-stack-top' : ''}">
            <span class="stack-idx">FRAME #${idx} ${idx === stackArr.length - 1 ? '← TOP (PEEK)' : ''}</span>
            <span class="stack-data">${roomId} (${this.graph.getRoom(roomId).name})</span>
          </div>
        `).reverse().join("");
      }
    }

    // 3. Hash Map Contradiction Inspector
    const mapElem = document.getElementById("dsa-hashmap-view");
    if (mapElem) {
      const suspectEntries = Array.from(this.dossier.suspectMap.entries());
      mapElem.innerHTML = suspectEntries.map(([id, s]) => `
        <div class="dsa-map-card">
          <strong>Key: "${id}"</strong> → { name: "${s.name}", contradictions: [${s.contradictions.map(c => `"${c}"`).join(', ')}] }
        </div>
      `).join("");
    }
  }

  /**
   * Updates dropdowns inside the Accusation Modal
   */
  updateAccusationModalSelects() {
    const suspectSelect = document.getElementById("accuse-suspect-select");
    const weaponSelect = document.getElementById("accuse-weapon-select");
    const proofSelect = document.getElementById("accuse-proof-select");

    if (suspectSelect) {
      suspectSelect.innerHTML = `<option value="">-- Choose the Mastermind --</option>` +
        this.dossier.getAllSuspectsList().map(s => `
          <option value="${s.id}">${s.name} (${s.role})</option>
        `).join("");
    }

    if (weaponSelect) {
      const clues = this.dossier.getDiscoveredCluesList();
      weaponSelect.innerHTML = `<option value="">-- Select Murder Weapon --</option>` +
        clues.map(c => `
          <option value="${c.id}">${c.icon} ${c.title}</option>
        `).join("");
    }

    if (proofSelect) {
      const clues = this.dossier.getDiscoveredCluesList();
      proofSelect.innerHTML = `<option value="">-- Select Key Proof/Contradiction --</option>` +
        clues.map(c => `
          <option value="${c.id}">${c.icon} ${c.title}</option>
        `).join("");
    }
  }

  showNotification(message, type = "info") {
    const banner = document.getElementById("notification-banner");
    if (!banner) return;

    banner.className = `notification-toast toast-${type} toast-visible`;
    banner.innerHTML = `<span class="toast-content">${message}</span>`;

    if (this._notifTimeout) clearTimeout(this._notifTimeout);
    this._notifTimeout = setTimeout(() => {
      banner.classList.remove("toast-visible");
    }, 4500);
  }

  showGameOverModal(headline, message, isVictory) {
    const modal = document.getElementById("game-over-modal");
    if (!modal) return;

    const headlineElem = document.getElementById("game-over-headline");
    const bodyElem = document.getElementById("game-over-body");
    const statsElem = document.getElementById("game-over-stats");
    const stampElem = document.getElementById("game-over-stamp");

    if (headlineElem) headlineElem.textContent = headline;
    if (bodyElem) bodyElem.textContent = message;
    if (stampElem) {
      stampElem.textContent = isVictory ? "CASE CLOSED" : "COLD CASE";
      stampElem.className = `newspaper-stamp ${isVictory ? 'stamp-victory' : 'stamp-defeat'}`;
    }

    if (statsElem) {
      statsElem.innerHTML = `
        <div class="stat-pill">Total Moves Taken: <strong>${this.totalMovesMade}</strong></div>
        <div class="stat-pill">BFS Hints Used: <strong>${this.hintsUsed}</strong></div>
        <div class="stat-pill">Stack Undos Used: <strong>${this.undosUsed}</strong></div>
        <div class="stat-pill">Evidence Discovered: <strong>${this.dossier.discoveredClues.size} / 10</strong></div>
        <div class="stat-pill">Contradictions Flagged: <strong>${this.dossier.getContradictionCount()}</strong></div>
      `;
    }

    modal.style.display = "flex";
  }
}

/* ============================================================================
 * GLOBAL DOM EVENT BINDINGS
 * ============================================================================ */
let game = null;

document.addEventListener("DOMContentLoaded", () => {
  game = new ManorMysteryGame();

  // Difficulty selection & Start Game
  const startBtn = document.getElementById("btn-start-game");
  if (startBtn) {
    startBtn.addEventListener("click", () => {
      const difficultySelect = document.getElementById("select-difficulty");
      const chosenDiff = difficultySelect ? difficultySelect.value : "medium";
      document.getElementById("start-screen").style.display = "none";
      document.getElementById("main-game-screen").style.display = "grid";
      game.startGame(chosenDiff);
    });
  }

  // Audio Toggle Button
  const soundBtn = document.getElementById("btn-sound-toggle");
  if (soundBtn) {
    soundBtn.addEventListener("click", () => {
      const isMuted = game.sound.toggleMute();
      soundBtn.textContent = isMuted ? "🔇 Muted" : "🔊 Sound ON";
    });
  }

  // Retrace Steps Button (Stack Undo)
  const undoBtn = document.getElementById("btn-undo");
  if (undoBtn) {
    undoBtn.addEventListener("click", () => game.retraceSteps());
  }

  // Detective's Instinct Button (BFS Pathfinding)
  const hintBtn = document.getElementById("btn-hint");
  if (hintBtn) {
    hintBtn.addEventListener("click", () => game.triggerDetectiveInstinct());
  }

  // Dossier Tabs Navigation
  const tabBtns = document.querySelectorAll(".dossier-tab-btn");
  tabBtns.forEach(btn => {
    btn.addEventListener("click", () => {
      tabBtns.forEach(b => b.classList.remove("active-tab"));
      btn.classList.add("active-tab");

      const targetTab = btn.getAttribute("data-tab");
      document.querySelectorAll(".dossier-tab-content").forEach(content => {
        content.classList.remove("tab-active");
      });
      const activeContent = document.getElementById(`tab-${targetTab}`);
      if (activeContent) {
        activeContent.classList.add("tab-active");
      }
      game.sound.playPaperFlip();
    });
  });

  // Accuse Button (Opens Accusation Modal)
  const accuseOpenBtn = document.getElementById("btn-open-accusation");
  const accuseModal = document.getElementById("accusation-modal");
  const accuseCloseBtn = document.getElementById("btn-close-accusation");

  if (accuseOpenBtn && accuseModal) {
    accuseOpenBtn.addEventListener("click", () => {
      game.updateAccusationModalSelects();
      accuseModal.style.display = "flex";
      game.sound.playPaperFlip();
    });
  }

  if (accuseCloseBtn && accuseModal) {
    accuseCloseBtn.addEventListener("click", () => {
      accuseModal.style.display = "none";
      game.sound.playClick();
    });
  }

  // Accusation Form Submission
  const accuseSubmitBtn = document.getElementById("btn-submit-accusation");
  if (accuseSubmitBtn) {
    accuseSubmitBtn.addEventListener("click", () => {
      const suspectId = document.getElementById("accuse-suspect-select").value;
      const weaponId = document.getElementById("accuse-weapon-select").value;
      const proofId = document.getElementById("accuse-proof-select").value;

      if (!suspectId || !weaponId) {
        alert("A seasoned detective must specify both the prime suspect and the murder weapon before convening the court!");
        return;
      }

      if (accuseModal) accuseModal.style.display = "none";
      game.submitAccusation(suspectId, weaponId, proofId);
    });
  }

  // Restart / Play Again Button
  const restartBtn = document.getElementById("btn-restart-game");
  if (restartBtn) {
    restartBtn.addEventListener("click", () => {
      const gameOverModal = document.getElementById("game-over-modal");
      if (gameOverModal) gameOverModal.style.display = "none";
      document.getElementById("main-game-screen").style.display = "none";
      document.getElementById("start-screen").style.display = "flex";
      game.sound.playClick();
    });
  }
});
