import React from 'react';
import { useGameStore } from '../store';
import { Pipe } from './Pipe';
import { Text } from '@react-three/drei';

export const Board = () => {
    const { grid, gridSize, rotatePipe, startPos, endPos } = useGameStore();

    // Grid centered at 0,0
    const offset = (gridSize - 1) / 2;

    return (
        <group>
            {/* Background Board */}
            <mesh position={[0, 0, -0.5]} receiveShadow>
                <boxGeometry args={[gridSize + 1, gridSize + 1, 0.5]} />
                <meshStandardMaterial color="#333" />
            </mesh>

            {/* Border / Labels */}
            <Text position={[-offset - 1.2, offset - startPos.y, 0]} fontSize={0.5} color="cyan">
                IN
            </Text>
            <Text position={[offset + 1.2, offset - endPos.y, 0]} fontSize={0.5} color="cyan">
                OUT
            </Text>

            {grid.map((col, x) =>
                col.map((slot, y) => {
                    // Map array coords x,y to 3D world x,y
                    // Array: x=col, y=row. 0,0 is Top-Left visually often in 2D arr, 
                    // but 2D arr usually x=0..N (cols), y=0..N (rows).
                    // World X: x - offset.
                    // World Y: -(y - offset) to flip Y axis so index 0 is at Top

                    const wx = x - offset;
                    const wy = -(y - offset);

                    return (
                        <group key={`${x}-${y}`} position={[wx, wy, 0]}>
                            <mesh
                                onClick={(e) => {
                                    e.stopPropagation();
                                    rotatePipe(x, y);
                                }}
                                onPointerOver={() => document.body.style.cursor = 'pointer'}
                                onPointerOut={() => document.body.style.cursor = 'auto'}
                            >
                                <boxGeometry args={[1, 1, 0.1]} />
                                <meshStandardMaterial color="#444" transparent opacity={0.5} />
                            </mesh>

                            {slot.pipe && (
                                <Pipe
                                    type={slot.pipe.type}
                                    rotation={slot.pipe.rotation}
                                    filled={slot.pipe.filled}
                                    fixed={slot.pipe.fixed}
                                />
                            )}
                        </group>
                    );
                })
            )}
        </group>
    );
};
