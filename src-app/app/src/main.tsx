import '@mantine/core/styles.css'
import '@mantine/carousel/styles.css'
import 'leaflet/dist/leaflet.css'
import { createTheme, MantineProvider } from '@mantine/core'
import { createRoot } from 'react-dom/client'
import { App } from './App'
import { loadFlats } from './data'
import './styles.css'

const theme = createTheme({ primaryColor: 'indigo', defaultRadius: 'md', cursorType: 'pointer' })

const root = createRoot(document.getElementById('root')!)

loadFlats().then(
  () =>
    root.render(
      <MantineProvider theme={theme} defaultColorScheme="auto">
        <App />
      </MantineProvider>,
    ),
  (error: Error) =>
    root.render(<p>Не удалось загрузить квартиры: {error.message}. Запустите API и обновите страницу.</p>),
)
