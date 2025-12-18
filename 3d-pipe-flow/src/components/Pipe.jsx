import React, { useMemo } from 'react';

const PIPE_COLOR = '#888888';
const WATER_COLOR = '#00aaff';

export const Pipe = ({ type, rotation, filled }) => {
    // Common geometry measurements
    // Assume pipe fits in 1x1x1 unit cube. Radius 0.3.
    const radius = 0.3;
    const length = 0.55; // Slightly more than half to overlap center

    const color = filled ? WATER_COLOR : PIPE_COLOR;

    // We construct pipes from segments. Center is (0,0,0).
    // Segments extend to Top (y+), Right (x+), Bottom (y-), Left (x-) based on type.
    // Note: Three.js Cylinder default is aligned with Y axis.

    // Directions: 
    // 0: Up (0, 1, 0)
    // 1: Right (1, 0, 0) -- rot Z -90
    // 2: Down (0, -1, 0)
    // 3: Left (-1, 0, 0) -- rot Z 90

    const segments = useMemo(() => {
        const list = []; // List of directions 0-3
        if (type === 'straight') list.push(0, 2);
        if (type === 'corner') list.push(0, 1);
        if (type === 't-shape') list.push(1, 2, 3);
        if (type === 'cross') list.push(0, 1, 2, 3);
        if (type === 'cap') list.push(2);

        // Start/End are straights essentially
        if (type === 'start') list.push(1, 3); // Horizontal
        if (type === 'end') list.push(1, 3);

        return list;
    }, [type]);

    const groupRotation = [0, 0, -rotation * (Math.PI / 2)];

    return (
        <group rotation={groupRotation}>
            {/* Center Hub */}
            <mesh>
                <sphereGeometry args={[radius, 16, 16]} />
                <meshStandardMaterial color={color} />
            </mesh>

            {segments.includes(0) && ( // Up
                <mesh position={[0, length / 2, 0]}>
                    <cylinderGeometry args={[radius, radius, length, 16]} />
                    <meshStandardMaterial color={color} />
                </mesh>
            )}

            {segments.includes(2) && ( // Down
                <mesh position={[0, -length / 2, 0]}>
                    <cylinderGeometry args={[radius, radius, length, 16]} />
                    <meshStandardMaterial color={color} />
                </mesh>
            )}

            {segments.includes(1) && ( // Right
                <mesh position={[length / 2, 0, 0]} rotation={[0, 0, -Math.PI / 2]}>
                    <cylinderGeometry args={[radius, radius, length, 16]} />
                    <meshStandardMaterial color={color} />
                </mesh>
            )}

            {segments.includes(3) && ( // Left
                <mesh position={[-length / 2, 0, 0]} rotation={[0, 0, Math.PI / 2]}>
                    <cylinderGeometry args={[radius, radius, length, 16]} />
                    <meshStandardMaterial color={color} />
                </mesh>
            )}
        </group>
    );
};
