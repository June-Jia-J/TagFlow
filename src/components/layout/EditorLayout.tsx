import type { ReactNode } from 'react'

interface EditorLayoutProps {
    children?: ReactNode
    header?: ReactNode
    sidebar?: ReactNode
}

export function EditorLayout({ children, header, sidebar }: EditorLayoutProps) {
    return (
        <div className="flex h-screen flex-col bg-slate-50 text-slate-900 overflow-hidden">
            {/* Header / Toolbar */}
            <header className="flex h-16 shrink-0 items-center border-b border-slate-200 bg-white px-4 shadow-sm z-10 relative">
                {header}
            </header>

            <div className="flex flex-1 overflow-hidden flex-col md:flex-row">
                {/* Main Canvas Area */}
                <main className="flex-1 relative overflow-auto bg-slate-100 flex items-center justify-center p-4 md:p-8">
                    <div className="shadow-lg bg-white relative">
                        {children}
                    </div>
                </main>

                {/* Right Sidebar (Properties) */}
                <aside className="w-full h-[35vh] md:w-80 md:h-full shrink-0 border-t md:border-t-0 md:border-l border-slate-200 bg-white overflow-y-auto z-10 p-4 shadow-[0_-4px_6px_-1px_rgba(0,0,0,0.1)] md:shadow-none">
                    {sidebar}
                </aside>
            </div>
        </div>
    )
}
