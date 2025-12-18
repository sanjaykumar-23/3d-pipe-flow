import React, { useEffect } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { Board } from './Board';
import { useGameStore } from '../store';

export const GameScene = () => {
    const initializeLevel = useGameStore(state => state.initializeLevel);

    useEffect(() => {
        initializeLevel();
    }, [initializeLevel]);

    return (
        <Canvas shadows>
            <PerspectiveCamera makeDefault position={[0, 0, 10]} />
            <OrbitControls enablePan={true} enableZoom={true} enableRotate={true} />

            <ambientLight intensity={0.5} />
            <pointLight position={[10, 10, 10]} intensity={1} castShadow />

            <Board />

            <Environment preset="city" />
        </Canvas>
    );
};
