import { render } from 'preact'
import './ui/estilo.css'
import { App } from './ui/app.tsx'
import { Red } from './ui/red.tsx'
render(<Red k="" todo><App /></Red>, document.getElementById('app')!)
