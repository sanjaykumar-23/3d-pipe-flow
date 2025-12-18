import { create } from 'zustand';
import { v4 as uuidv4 } from 'uuid';

const GRID_SIZE = 5;

// Helper to get connected directions for a pipe type and rotation
// 0: Up, 1: Right, 2: Down, 3: Left
const getConnections = (type, rotation) => {
    let base = [];
    switch (type) {
        case 'straight': base = [0, 2]; break;
        case 'corner': base = [0, 1]; break;
        case 't-shape': base = [1, 2, 3]; break;
        case 'cross': base = [0, 1, 2, 3]; break;
        case 'cap': base = [2]; break;
        default: base = [];
    }
    return base.map(d => (d + rotation) % 4);
};

// Start is fixed horizontal (1) at (0,0) -> flows Right (1)
// End is fixed horizontal (1) at (Last,Last) -> needs flow from Left (3)
// So we need path from (1,0) to (Last-1, Last)

const createSolvableLevel = (size) => {
    // Initialize empty grid
    let grid = Array(size).fill(null).map((_, x) =>
        Array(size).fill(null).map((_, y) => ({
            x, y, pipe: null
        }))
    );

    // Initial Path Finding (Randomized DFS)
    // Start at (1,0) - neighbor of Start
    // Target is (size-2, size-1) - neighbor of End (Wait, End is (size-1, size-1). Left neighbor is (size-2, size-1))
    // Actually simpler: treating Start(0,0) and End(4,4) as part of path.
    // Start is forced Right -> (1,0)
    // End is forced from Left -> so we must reach (4,4) from (3,4)

    const startNode = { x: 1, y: 0 };
    const targetNode = { x: size - 2, y: size - 1 };

    // Check if grid is too small
    if (size < 3) {
        // Fallback for tiny grids not really supported but strict min size
        return grid;
    }

    const visited = new Set();
    visited.add(`0,0`); // Start reserved
    visited.add(`${size - 1},${size - 1}`); // End reserved

    const path = [];
    // We'll store path as list of coordinates. 
    // Prepend (0,0) and Append (size-1, size-1) later? 
    // No, let's just generate the inner path.

    const stack = [startNode];
    const cameFrom = new Map(); // key: "x,y", value: {x,y} (parent)

    // Randomized DFS
    let found = false;
    visited.add(`${startNode.x},${startNode.y}`);

    const isValid = (x, y) => {
        return x >= 0 && x < size && y >= 0 && y < size && !visited.has(`${x},${y}`);
    };

    // Iterative DFS with randomization or just simple random walk with backtracking?
    // Recursive is easier to implement for "find any path"

    // We need a complete path list to determine pipe types
    let finalPath = null;

    const dfs = (curr) => {
        if (curr.x === targetNode.x && curr.y === targetNode.y) {
            return [curr];
        }

        const dirs = [0, 1, 2, 3]; // Up, Right, Down, Left
        // Shuffle dirs
        for (let i = dirs.length - 1; i > 0; i--) {
            const j = Math.floor(Math.random() * (i + 1));
            [dirs[i], dirs[j]] = [dirs[j], dirs[i]];
        }

        for (const d of dirs) {
            let nx = curr.x;
            let ny = curr.y;
            if (d === 0) ny -= 1;
            if (d === 1) nx += 1;
            if (d === 2) ny += 1;
            if (d === 3) nx -= 1;

            if (isValid(nx, ny)) {
                visited.add(`${nx},${ny}`);
                const res = dfs({ x: nx, y: ny });
                if (res) {
                    return [curr, ...res];
                }
                // Backtrack (optional for strict DFS, but here we want A path. 
                // If we get stuck, standard DFS backtracks. 
                // We keep visited set? If we keep it, we don't retry failed nodes. correct.)
            }
        }
        return null;
    };

    const innerPath = dfs(startNode);

    if (!innerPath) {
        // Fallback: should technically not happen on 5x5 unless blocked by start/end?
        // (1,0) to (3,4) is definitely possible.
        console.warn("Could not generate path, retrying might be needed");
        return createSolvableLevel(size); // Retry
    }

    // Full Path: (0,0) -> innerPath -> (4,4)
    const fullPath = [{ x: 0, y: 0 }, ...innerPath, { x: size - 1, y: size - 1 }];

    // Assign Pipe Types based on Path
    for (let i = 0; i < fullPath.length; i++) {
        const curr = fullPath[i];

        // Skip Start and End logic as they are fixed later by initializeLevel
        // But we DO need to set the pipe for the intermediate nodes
        if (i === 0 || i === fullPath.length - 1) continue;

        const prev = fullPath[i - 1];
        const next = fullPath[i + 1];

        // determine directions
        // From Prev to Curr
        let fromDir = -1;
        if (prev.x < curr.x) fromDir = 3; // Left
        else if (prev.x > curr.x) fromDir = 1; // Right
        else if (prev.y < curr.y) fromDir = 0; // Up
        else if (prev.y > curr.y) fromDir = 2; // Down

        // From Curr to Next
        let toDir = -1;
        if (next.x > curr.x) toDir = 1; // Right
        else if (next.x < curr.x) toDir = 3; // Left
        else if (next.y > curr.y) toDir = 2; // Down
        else if (next.y < curr.y) toDir = 0; // Up

        // We need a pipe that connects `fromDir` and `toDir`.
        // Note: fromDir is "direction OF neighbor relative to curr".
        // Wait, standard definition:
        // If water comes FROM Left, we need a connection to Left (3).
        // If water goes TO Right, we need a connection to Right (1).
        // Yes.

        // Determine if Straight or Corner relative
        // Abs difference between dirs.
        // 0 vs 2 = 2 (Straight)
        // 1 vs 3 = 2 (Straight)
        // 0 vs 1 = 1 (Corner)
        // 1 vs 2 = 1 (Corner) ...

        const diff = Math.abs(fromDir - toDir);
        let type = 'straight';
        if (diff % 2 !== 0) {
            type = 'corner';
        }

        // Sometimes replace with T or Cross for complexity if valid
        if (Math.random() > 0.7) type = 't-shape';
        if (Math.random() > 0.9) type = 'cross';

        // Find a valid rotation for this type that connects fromDir and toDir
        // Brute force 4 rotations
        let validRot = 0;
        let foundRot = false;

        // Shuffle rotations to not always pick 0
        const rots = [0, 1, 2, 3].sort(() => Math.random() - 0.5);

        for (const r of rots) {
            const dirs = getConnections(type, r);
            if (dirs.includes(fromDir) && dirs.includes(toDir)) {
                validRot = r;
                foundRot = true;
                break;
            }
        }

        // If T/Cross chosen randomly didn't fit (e.g. T can't do straight), fallback
        if (!foundRot) {
            // Revert strict type
            type = (diff % 2 !== 0) ? 'corner' : 'straight';
            // Find rot for strict type (guaranteed to exist)
            for (const r of rots) {
                const dirs = getConnections(type, r);
                if (dirs.includes(fromDir) && dirs.includes(toDir)) {
                    validRot = r;
                    break;
                }
            }
        }

        grid[curr.x][curr.y].pipe = {
            id: uuidv4(),
            type,
            rotation: validRot, // Correct rotation initially? Or Scrambled? 
            // Let's set it CLEAN first, then Scramble loop later?
            // Actually, better to store valid one? No, game logic requires user to rotate.
            // We'll Scramble later.
            filled: false
        };
    }

    // Fill remaining empty cells with random garbage
    for (let x = 0; x < size; x++) {
        for (let y = 0; y < size; y++) {
            if (!grid[x][y].pipe && (x !== 0 || y !== 0) && (x !== size - 1 || y !== size - 1)) {
                const types = ['straight', 'corner', 't-shape', 'cross'];
                const type = types[Math.floor(Math.random() * types.length)];
                grid[x][y].pipe = {
                    id: uuidv4(),
                    type,
                    rotation: Math.floor(Math.random() * 4),
                    filled: false
                }
            }
        }
    }

    // Scramble Rotations for non-fixed pipes
    // We haven't set fixed pipes yet (Start/End set in initializeLevel)
    // Actually we should perform scrambling here or in initializeLevel.
    // Let's do it here.
    for (let x = 0; x < size; x++) {
        for (let y = 0; y < size; y++) {
            if (grid[x][y].pipe) {
                // Ensure we don't mess up Start/End if they were set here? 
                // They aren't set here. 
                // Just scramble everything.
                grid[x][y].pipe.rotation = Math.floor(Math.random() * 4);
            }
        }
    }

    return grid;
};


export const useGameStore = create((set, get) => ({
    grid: [],
    gridSize: GRID_SIZE,
    level: 1,
    isPlaying: false,
    isWon: false,
    startPos: { x: 0, y: 0, entryDir: 3 },
    endPos: { x: GRID_SIZE - 1, y: GRID_SIZE - 1 },

    initializeLevel: () => {
        const grid = createSolvableLevel(GRID_SIZE);

        // Start Pipe: Fixed Horizontal
        grid[0][0].pipe = { id: 'start', type: 'straight', rotation: 1, filled: true, fixed: true };

        // End Pipe: Fixed Horizontal
        grid[GRID_SIZE - 1][GRID_SIZE - 1].pipe = { id: 'end', type: 'straight', rotation: 1, filled: false, fixed: true };

        set({ grid, isPlaying: true, isWon: false });
    },

    nextLevel: () => {
        const { level } = get();
        set({ level: level + 1 });
        get().initializeLevel();
    },

    rotatePipe: (x, y) => {
        const { grid, isPlaying } = get();
        if (!isPlaying) return;

        const newGrid = [...grid];
        const slot = newGrid[x][y];

        if (slot.pipe && !slot.pipe.fixed) {
            // Deep copy pipe object to trigger React update effectively
            slot.pipe = { ...slot.pipe, rotation: (slot.pipe.rotation + 1) % 4 };
            newGrid[x][y] = slot;
            set({ grid: newGrid });
            get().checkFlow(); // Auto-check flow on rotate? Maybe better UX.
        }
    },

    checkFlow: () => {
        const { grid, startPos, endPos, gridSize } = get();

        // 1. Reset all filled states
        // Crucial: Use deep map to ensure we don't mutate state directly before set() 
        // (though simple map is shallow copy of array, objects inside share ref if not copied)
        const newGrid = grid.map(col => col.map(slot => ({
            ...slot,
            pipe: slot.pipe ? { ...slot.pipe, filled: false } : null
        })));

        const getConnections = (type, rotation) => {
            let base = [];
            switch (type) {
                case 'straight': base = [0, 2]; break;
                case 'corner': base = [0, 1]; break;
                case 't-shape': base = [1, 2, 3]; break;
                case 'cross': base = [0, 1, 2, 3]; break;
                case 'cap': base = [2]; break;
                default: base = [];
            }
            return base.map(d => (d + rotation) % 4);
        };

        const queue = [];

        // Start Logic
        if (newGrid[startPos.x][startPos.y].pipe) {
            newGrid[startPos.x][startPos.y].pipe.filled = true;
            queue.push({ x: startPos.x, y: startPos.y });
        }

        let won = false;
        const visited = new Set();
        visited.add(`${startPos.x},${startPos.y}`);

        while (queue.length > 0) {
            const curr = queue.shift();
            const currPipe = newGrid[curr.x][curr.y].pipe;
            const currConns = getConnections(currPipe.type, currPipe.rotation);

            for (const outDir of currConns) {
                let nx = curr.x;
                let ny = curr.y;

                if (outDir === 0) ny -= 1;
                if (outDir === 1) nx += 1;
                if (outDir === 2) ny += 1;
                if (outDir === 3) nx -= 1;

                if (nx >= 0 && nx < gridSize && ny >= 0 && ny < gridSize) {
                    const neighborSlot = newGrid[nx][ny];
                    if (neighborSlot.pipe) {
                        const requiredInDir = (outDir + 2) % 4; // Opposite direction
                        const neighborConns = getConnections(neighborSlot.pipe.type, neighborSlot.pipe.rotation);

                        if (neighborConns.includes(requiredInDir)) {
                            if (!visited.has(`${nx},${ny}`)) {
                                neighborSlot.pipe.filled = true;
                                visited.add(`${nx},${ny}`);
                                queue.push({ x: nx, y: ny });

                                if (nx === endPos.x && ny === endPos.y) {
                                    won = true;
                                }
                            }
                        }
                    }
                }
            }
        }

        set({ grid: newGrid, isWon: won });
    },

    resetGame: () => {
        // Just restart same level? 
        // For now, let's keep it generating new level which is simpler
        // Or if we want to "Retry", we'd need to store the initial random seed or board.
        // Let's alias to initializeLevel for now.
        get().initializeLevel();
    }
}));
