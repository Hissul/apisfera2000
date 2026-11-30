import { StrictMode } from 'react'
import { createRoot, hydrateRoot } from 'react-dom/client'
import App from './app/App.tsx'
import type { Product } from './features/products/productTypes'
import './styles/index.css'

const root = document.getElementById('root')!
const initialData = document.getElementById('ssg-product-data')
const initialProducts = initialData ? JSON.parse(initialData.textContent ?? 'null') as Product[] | null : null
const app = (
  <StrictMode>
    <App initialPathname={window.location.pathname} initialProducts={initialProducts} />
  </StrictMode>
)

if (root.hasChildNodes()) hydrateRoot(root, app)
else createRoot(root).render(app)
