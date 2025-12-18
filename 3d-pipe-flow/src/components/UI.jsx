import React, { useState } from 'react';
import { Text } from '@react-three/drei';
import { useGameStore } from '../store';

const Button3D = ({ position, onClick, label, color = '#00aaff', width = 3, height = 1 }) => {
    const [hovered, setHovered] = useState(false);

    return (
        <group position={position}>
            <mesh
                onClick={(e) => {
                    e.stopPropagation();
                    onClick();
                }}
                onPointerOver={() => {
                    setHovered(true);
                    document.body.style.cursor = 'pointer';
                }}
                onPointerOut={() => {
                    setHovered(false);
                    document.body.style.cursor = 'auto';
                }}
            >
                <boxGeometry args={[width, height, 0.2]} />
                <meshStandardMaterial color={hovered ? '#ffffff' : color} />
            </mesh>
            <Text position={[0, 0, 0.11]} fontSize={0.3} color="#000" anchorX="center" anchorY="middle">
                {label}
            </Text>
        </group>
    );
};

export const UI = () => {
    const { checkFlow, resetGame, nextLevel, isWon, level } = useGameStore();

    // Position UI elements relative to the board (assumed centered at 0,0)
    // Board is roughly 5x5 units for a typical level.

    return (
        <group>
            {/* Header Area - Top */}
            <group position={[0, 4.5, 0]}>
                <Text
                    position={[0, 0.5, 0]}
                    fontSize={1}
                    color="#00aaff"
                    anchorX="center"
                    anchorY="middle"
                >
                    H2O FLOW 3D
                </Text>
                <Text
                    position={[0, -0.5, 0]}
                    fontSize={0.4}
                    color="#ffffff"
                    anchorX="center"
                    anchorY="middle"
                >
                    Level {level}
                </Text>
                <Text
                    position={[0, -1.0, 0]}
                    fontSize={0.25}
                    color="#cccccc"
                    anchorX="center"
                    anchorY="middle"
                >
                    Click pipes to rotate. Connect IN to OUT.
                </Text>
            </group>

            {/* Controls Area - Bottom */}
            <group position={[0, -4.5, 0]}>
                <Button3D
                    position={[-2, 0, 0]}
                    label="CHECK FLOW"
                    onClick={checkFlow}
                    color="#00aaff"
                />
                <Button3D
                    position={[2, 0, 0]}
                    label="NEW GAME"
                    onClick={resetGame}
                    color="#444444"
                />
            </group>

            {/* Win Overlay - In Front */}
            {isWon && (
                <group position={[0, 0, 2]}>
                    <mesh position={[0, 0, -0.1]}>
                        <planeGeometry args={[10, 10]} />
                        <meshBasicMaterial color="black" transparent opacity={0.8} />
                    </mesh>
                    <Text position={[0, 1, 0]} fontSize={1} color="#00ff88">
                        LEVEL COMPLETE!
                    </Text>
                    <Button3D
                        position={[0, -0.5, 0]}
                        label="NEXT LEVEL"
                        onClick={nextLevel}
                        color="#00ff88"
                        width={4}
                    />
                </group>
            )}
        </group>
    );
};
