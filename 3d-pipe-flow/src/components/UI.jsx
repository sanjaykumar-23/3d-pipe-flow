import React from 'react';
import { useGameStore } from '../store';

export const UI = () => {
    const { checkFlow, resetGame, nextLevel, isWon, level } = useGameStore();

    return (
        <div style={{
            position: 'absolute',
            top: 0,
            left: 0,
            width: '100%',
            height: '100%',
            pointerEvents: 'none',
            display: 'flex',
            flexDirection: 'column',
            justifyContent: 'space-between',
            padding: '2rem'
        }}>
            <div style={{ textAlign: 'center' }}>
                <h1 style={{
                    color: '#00aaff',
                    textShadow: '0 0 10px rgba(0,170,255,0.5)',
                    fontSize: '3rem',
                    margin: 0
                }}>
                    H2O FLOW 3D
                </h1>
                <p style={{ color: '#fff' }}>Level {level}</p>
                <p style={{ color: '#ccc', fontSize: '0.9rem' }}>Click pipes to rotate. Connect IN to OUT.</p>
            </div>

            <div style={{ pointerEvents: 'auto', display: 'flex', gap: '1rem', justifyContent: 'center', paddingBottom: '2rem' }}>
                <button
                    onClick={checkFlow}
                    style={{
                        padding: '1rem 2rem',
                        fontSize: '1.5rem',
                        background: 'linear-gradient(45deg, #00aaff, #0066cc)',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                    }}
                >
                    CHECK FLOW
                </button>

                <button
                    onClick={resetGame}
                    style={{
                        padding: '1rem 2rem',
                        fontSize: '1.5rem',
                        background: '#444',
                        border: 'none',
                        borderRadius: '8px',
                        color: 'white',
                        cursor: 'pointer',
                        boxShadow: '0 4px 6px rgba(0,0,0,0.3)'
                    }}
                >
                    NEW GAME
                </button>
            </div>

            {isWon && (
                <div style={{
                    position: 'absolute',
                    top: 0, left: 0, right: 0, bottom: 0,
                    background: 'rgba(0,0,0,0.8)',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    pointerEvents: 'auto'
                }}>
                    <div style={{ textAlign: 'center' }}>
                        <h2 style={{ fontSize: '4rem', color: '#00ff88', marginBottom: '1rem' }}>LEVEL COMPLETE!</h2>
                        <button
                            onClick={nextLevel}
                            style={{
                                padding: '1rem 2rem',
                                fontSize: '2rem',
                                background: '#00ff88',
                                color: '#003311',
                                border: 'none',
                                borderRadius: '8px',
                                cursor: 'pointer'
                            }}
                        >
                            NEXT LEVEL
                        </button>
                    </div>
                </div>
            )}
        </div>
    );
};
