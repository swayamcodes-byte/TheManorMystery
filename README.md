# 🔍 The Manor Mystery — 1920s Noir Detective Game (DSA College Project)

> **"The Manor Mystery"** is a browser-based, vintage 1920s murder mystery detective game designed and engineered to showcase core **Data Structures and Algorithms (DSA)** in a real-world, interactive software architecture.
>
> Built with zero external frameworks or build dependencies (pure HTML5, CSS3, and Vanilla JavaScript), making it 100% playable offline and directly hostable on **GitHub Pages**.

---

## 🎭 1. Narrative & Visual Concept

### The Story
On the stormy night of **November 14, 1924**, the eccentric steel tycoon and antique collector **Lord Reginald Sterling** is discovered murdered in his private study during an opulent masquerade soirée at *Blackwood Manor*. All mansion exits are sealed by the torrential storm. 

As the visiting Chief Detective, you must explore the manor chamber-by-chamber, uncover physical evidence and hidden keys, interrogate five period-appropriate suspects (a butler, a jazz starlet, a Chicago bootlegger, an heiress socialite, and the family doctor), cross-reference their alibis against uncovered clues to expose lies, and present your formal accusation before moves or time expire.

### The 1920s Noir & Art Deco Aesthetic
- **Atmospheric Palette**: Deep charcoal blacks (`#12100e`), vintage aged parchment (`#f4ecda`), burnished gold and antique brass (`#d4af37`), and deep burgundy accents (`#6e1823`).
- **Typography**: Geometric display serif typography (*Cinzel Decorative*, *Playfair Display*), vintage body serif (*Lora*), and typewriter lettering (*Special Elite*).
- **Styling Details**: Hand-drawn blueprint map view, CSS candle/gaslight flicker glow, vignette shadow gradient, brass filigree borders, and pure Web Audio API vintage sound synthesis.

---

## 🏛️ 2. DSA Architecture & Technical Mapping

Below is the exact mapping of each game mechanic to its foundational Data Structure or Algorithm:

| Data Structure / Algorithm | Game Mechanic | Implementation Location | Time Complexity | Space Complexity |
| :--- | :--- | :--- | :--- | :--- |
| **Graph (Adjacency List)** | Manor Layout & Room Navigation | `ManorGraph` class in `script.js` | Neighbor lookup: $O(\text{deg}(V)) \approx O(1)$<br>Door check: $O(1)$ | $O(V + E)$ |
| **BFS (Breadth-First Search)** | "Detective's Instinct" Hint System | `findShortestPathBFS()` in `script.js` | $O(V + E)$ | $O(V)$ |
| **Stack (LIFO)** | "Retrace Steps" (Undo) System | `MoveHistoryStack` class in `script.js` | Push / Pop / Peek: $O(1)$ | $O(N)$ (Moves) |
| **Hash Map (Map / Object)** | Suspect Profiles & Contradiction Engine | `CaseDossierEngine` class in `script.js` | Query / Update / Cross-check: $O(1)$ | $O(K)$ (Entities) |

---

## 🔬 3. Deep-Dive DSA Explanations (For College Project Viva)

### 1. Graph Data Structure (Adjacency List)
- **Why a Graph?**  
  A manor is not an open 2D grid; it is a topological network where rooms are vertices ($V=10$) and doorways are undirected edges ($E=13$). A player can only travel between room $U$ and room $V$ if an edge $(U, V)$ exists.
- **Why an Adjacency List over an Adjacency Matrix?**
  - The manor is a **sparse graph** ($E \ll V^2$).
  - An Adjacency Matrix requires $O(V^2) = 100$ cells regardless of door count.
  - An Adjacency List requires only $O(V + E) = 10 + 26 = 36$ units of space.
  - Fetching neighboring doors runs in $O(\text{degree}(V))$ rather than scanning $V$ columns.

```javascript
// Graph representation using ES6 Map & Set
this.adjacencyList = new Map(); // Map<string, Set<string>>
this.rooms = new Map();         // Map<string, RoomObject>
```

---

### 2. Breadth-First Search (BFS) Algorithm
- **Why BFS for "Detective's Instinct"?**  
  In an unweighted graph where every room transition costs exactly $1$ move, BFS explores vertices layer by layer in increasing distance from the starting node. This **mathematically guarantees** finding the **shortest path** to the nearest room containing an undiscovered clue or unexamined suspect.
- **Why NOT Depth-First Search (DFS)?**  
  DFS dives deeply along a single path before backtracking, which could guide the detective on an unnecessarily long, winding detour across the entire estate.

```javascript
// Core BFS Queue logic
const queue = [startRoomId];
const visited = new Set([startRoomId]);
const parent = new Map(); // for path reconstruction
```

---

### 3. Stack Data Structure (LIFO Undo)
- **Why a Stack?**  
  The "Retrace Steps" feature requires reverting moves in exact reverse chronological order. A **Last-In, First-Out (LIFO)** stack handles this natively:
  - Each forward movement executes `stack.push(currentRoomId)` in $O(1)$ time.
  - When the detective clicks "Retrace", `stack.pop()` returns the immediately preceding room in $O(1)$ time without re-running any search algorithms.

---

### 4. Hash Map (Suspect Dossiers & Contradiction Engine)
- **Why a Hash Map?**  
  Instantaneous $O(1)$ retrieval of suspect dossiers and clues by unique string IDs (e.g., `'evelyn'`, `'wet_overcoat'`).
- **Contradiction Detection Engine**:  
  Each clue item contains an optional `contradictsSuspect` attribute. When a clue is discovered, the engine accesses `suspectMap.get(clue.contradictsSuspect)` in $O(1)$ average time and appends the contradiction flag, immediately surfacing the suspect's lie in the Case Dossier!

---

## 📋 4. DSA Viva Defense & Question Bank

Here are high-yield questions professors and examiners frequently ask during project defense:

#### **Q1: What happens if a room in the graph is locked? How does your BFS handle it?**
> **Answer:** The BFS algorithm accepts a `canEnterRoomCallback` filter. If a room is marked `isLocked === true` and the detective has not yet collected the required key in their inventory `Set`, the BFS treats that edge as impassable and routes around it to avoid impossible path suggestions.

#### **Q2: Why did you use `Set` inside the Adjacency List instead of a standard `Array`?**
> **Answer:** Using `Set<string>` guarantees uniqueness (preventing duplicate doorway edges) and allows $O(1)$ neighbor checks via `Set.has(neighborId)` instead of $O(K)$ scans in an array.

#### **Q3: What is the space and time complexity of the "Retrace Steps" feature?**
> **Answer:** Pushing and popping from the stack takes $O(1)$ time complexity. Space complexity is $O(M)$ where $M$ is the number of moves taken.

#### **Q4: Could this game graph have cycles? Does your BFS handle cycles?**
> **Answer:** Yes, the manor has multiple circular corridors (e.g., Foyer $\to$ Ballroom $\to$ Library $\to$ Study $\to$ Dining $\to$ Foyer). To prevent infinite loops during traversal, our BFS maintains a `visited = new Set()` and only enqueues unvisited nodes.

---

## 🎮 5. How to Run & Play

### Local Execution (No Server Needed)
1. Clone or download the repository.
2. Double-click `index.html` to open it directly in Google Chrome, Mozilla Firefox, Microsoft Edge, or Safari.
3. Select your investigation difficulty and press **"Enter Blackwood Manor"**.

### GitHub Pages Deployment
1. Push this repository to GitHub.
2. Go to **Settings $\to$ Pages**.
3. Under **Branch**, select `main` (or `master`) and `/ (root)`, then click **Save**.
4. Your game will be live at `https://<your-username>.github.io/<repo-name>/`.

---

## 📁 6. Project File Structure

```
d:/TheManorMystery/
├── index.html       # Semantic HTML: Blueprint Canvas, Chamber View, Dossier, Modals
├── style.css        # 1920s Noir / Art Deco visual stylesheet & responsive grid
├── script.js        # Graph, BFS, Stack, Hash Map implementations & Web Audio synthesizer
├── story.js         # Decoupled narrative data: 10 rooms, 5 suspects, 10 clues, solution
└── README.md        # College project viva guide, DSA breakdown, and documentation
```

---

## 🏆 7. Academic Integrity & Project Credits
- **Project Name**: The Manor Mystery
- **Subject**: Data Structures & Algorithms (DSA) Course Project
- **Topic**: Practical Implementation of Graphs, BFS, Stacks, and Hash Maps in Game Engines
- **Tech Stack**: Vanilla HTML5, CSS3, JavaScript (ES6+), Web Audio API
