import { render } from '@testing-library/react'
import { MemoryRouter } from 'react-router-dom'
import { vi } from 'vitest'
import { StoreProvider } from '../context/StoreContext'
import App from '../App'

export const sampleProducts = [
  { id: 1, name: 'Kirinyaga AA', origin: 'Kirinyaga', roast: 'Light', description: 'Blackcurrant', price: 1450, stock: 42, image: '' },
  { id: 2, name: 'Nyeri Peaberry', origin: 'Nyeri', roast: 'Medium', description: 'Grapefruit', price: 1650, stock: 5, image: '' },
  { id: 3, name: 'Mt. Elgon Espresso', origin: 'Bungoma', roast: 'Dark', description: 'Cocoa', price: 1300, stock: 0, image: '' },
]
export const sampleStore = { id: 1, name: 'Kahawa Collective', description: 'Kenyan coffee', phone_number: '+254 700 123 456' }

/** Fake json-server: answers fetch calls from an in-memory copy of the data. */
export function mockApi(products = sampleProducts) {
  let data = products.map((p) => ({ ...p }))
  let nextId = Math.max(0, ...data.map((p) => p.id)) + 1
  const json = (body) => Promise.resolve({ ok: true, status: 200, json: () => Promise.resolve(body) })

  const fetchMock = vi.fn((url, opts = {}) => {
    const path = new URL(url).pathname
    const method = opts.method ?? 'GET'
    const body = opts.body ? JSON.parse(opts.body) : null
    const idMatch = path.match(/^\/products\/(\d+)$/)

    if (path.startsWith('/store_info')) return json(sampleStore)
    if (path === '/products' && method === 'GET') return json(data)
    if (path === '/products' && method === 'POST') {
      const created = { ...body, id: nextId++ }
      data.push(created)
      return json(created)
    }
    if (idMatch) {
      const id = Number(idMatch[1])
      if (method === 'PATCH') {
        data = data.map((p) => (p.id === id ? { ...p, ...body } : p))
        return json(data.find((p) => p.id === id))
      }
      if (method === 'DELETE') {
        data = data.filter((p) => p.id !== id)
        return json({})
      }
      return json(data.find((p) => p.id === id))
    }
    return Promise.resolve({ ok: false, status: 404, statusText: 'Not Found', json: () => Promise.resolve({}) })
  })
  vi.stubGlobal('fetch', fetchMock)
  return fetchMock
}

export function renderApp(route = '/') {
  return render(
    <MemoryRouter initialEntries={[route]}>
      <StoreProvider>
        <App />
      </StoreProvider>
    </MemoryRouter>,
  )
}
