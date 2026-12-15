import Main from './components/Main.jsx'
import { AuthProvider } from './context/AuthContext.jsx'

function App() {
  return (
    <AuthProvider>
      <Main />
    </AuthProvider>
  )
}

export default App
