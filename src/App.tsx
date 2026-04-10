import { CanvasArea } from './components/canvas/CanvasArea'
import { EditorLayout } from './components/layout/EditorLayout'
import { PropertiesPanel } from './components/panels/PropertiesPanel'
import { Toolbar } from './components/toolbar/Toolbar'
import { CanvasProvider } from './context/CanvasContext'

function App() {
  return (
    <CanvasProvider>
      <EditorLayout
        header={<Toolbar />}
        sidebar={<PropertiesPanel />}
      >
        <CanvasArea />
      </EditorLayout>
    </CanvasProvider>
  )
}

export default App
