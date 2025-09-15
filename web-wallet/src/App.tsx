import './App.css'
import CreateMnemonic from './components/CreateMnemonic'

function App() {
  return (
    <div className="app-container">
      <h1 className="app-title">Web3 Wallet Generator</h1>
      <CreateMnemonic />
    </div>
  )
}

export default App
