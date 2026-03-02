
import { useState } from 'react'
import QuestionInput from './components/QuestionInput'
import QuestionDisplay from './components/QuestionDisplay'
import './App.css'

function App() {
  const [questions, setQuestions] = useState([])
  const [isStarted, setIsStarted] = useState(false)
  const [sessionOptions, setSessionOptions] = useState({ mode: 'unique', allowHistory: true })

  const handleStart = (inputQuestions, options) => {
    setQuestions(inputQuestions)
    setSessionOptions(options)
    setIsStarted(true)
  }

  const handleEdit = () => {
    setIsStarted(false)
  }

  return (
    <div className="app-container">
      {!isStarted ? (
        <QuestionInput onStart={handleStart} />
      ) : (
        <QuestionDisplay
          questions={questions}
          mode={sessionOptions.mode}
          allowHistory={sessionOptions.allowHistory}
          onEdit={handleEdit}
        />
      )}
    </div>
  )
}

export default App
