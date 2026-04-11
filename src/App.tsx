import { CanvasArea } from '@/components/canvas/CanvasArea'
import { EditorLayout } from '@/components/layout/EditorLayout'
import { PropertiesPanel } from '@/components/panels/PropertiesPanel'
import { Toolbar } from '@/components/toolbar/Toolbar'

function App() {
    return (
        <EditorLayout
            header={<Toolbar />}
            sidebar={<PropertiesPanel />}
        >
            <CanvasArea />
        </EditorLayout>
    )
}

export default App
