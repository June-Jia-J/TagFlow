import { useEffect } from 'react'
import { CanvasArea } from './components/canvas/CanvasArea'
import { EditorLayout } from './components/layout/EditorLayout'
import { PropertiesPanel } from './components/panels/PropertiesPanel'
import { Toolbar } from './components/toolbar/Toolbar'
import { initializeEditorStore } from './store'

function App() {
  useEffect(() => {
    const cleanup = initializeEditorStore()
    return cleanup
  }, [])

  return (
    <EditorLayout header={<Toolbar />} sidebar={<PropertiesPanel />}>
      <CanvasArea />
    </EditorLayout>
  )
}

export default App
