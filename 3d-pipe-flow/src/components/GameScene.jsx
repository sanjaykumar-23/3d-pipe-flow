import React, { useEffect, Suspense } from 'react';
import { Canvas } from '@react-three/fiber';
import { OrbitControls, Environment, PerspectiveCamera } from '@react-three/drei';
import { Board } from './Board';
import { UI } from './UI';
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

            <Suspense fallback={null}>
                <Board />
                <UI />
                <Environment preset="city" />
            </Suspense>
        </Canvas>
    );
};
