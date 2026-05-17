import { BrowserRouter, Routes, Route } from 'react-router-dom'
import Landing from './screens/Landing'
import CardScreen from './screens/CardScreen'

export default function App() {
  return (
    <BrowserRouter future={{ v7_startTransition: true, v7_relativeSplatPath: true }}>
      <Routes>
        <Route path="/" element={<Landing />} />
        <Route path="/play/:level" element={<CardScreen />} />
      </Routes>
    </BrowserRouter>
  )
}
