import { GameScene } from './components/GameScene'
import { UI } from './components/UI'
import './App.css'

function App() {
    return (
        <div style={{ width: '100vw', height: '100vh', background: '#222' }}>
            <GameScene />
            <UI />
        </div>
    )
}

export default App
