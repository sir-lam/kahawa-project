import { screen, waitFor } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from './testUtils'

const lastCall = (fetchMock, method) =>
  fetchMock.mock.calls.filter(([, o]) => (o?.method ?? 'GET') === method).at(-1)

describe('CRUD against the simulated backend', () => {
  it('READ: GETs and displays products', async () => {
    const fetchMock = mockApi()
    renderApp('/shop')
    expect(await screen.findByText('Kirinyaga AA')).toBeInTheDocument()
    expect(fetchMock).toHaveBeenCalledWith(expect.stringMatching(/\/products$/), expect.anything())
  })

  it('READ: shows an error message when the API is down', async () => {
    vi.stubGlobal('fetch', vi.fn(() => Promise.reject(new Error('Network down'))))
    renderApp('/shop')
    expect(await screen.findByRole('alert')).toHaveTextContent(/couldn’t reach the product api/i)
  })

  it('CREATE: validates, then POSTs a new product and opens its page', async () => {
    const fetchMock = mockApi()
    const user = userEvent.setup()
    renderApp('/admin')

    await user.click(screen.getByRole('button', { name: 'Submit' }))
    expect(screen.getByText('Name is required.')).toBeInTheDocument()
    expect(lastCall(fetchMock, 'POST')).toBeUndefined()

    await user.type(screen.getByLabelText(/coffee name/i), 'Embu Natural')
    await user.type(screen.getByLabelText(/origin/i), 'Embu')
    await user.type(screen.getByLabelText(/price/i), '1550')
    await user.type(screen.getByLabelText(/stock/i), '20')
    await user.click(screen.getByRole('button', { name: 'Submit' }))

    expect(await screen.findByRole('heading', { level: 1, name: 'Embu Natural' })).toBeInTheDocument()
    expect(screen.getByText(/embu natural was added/i)).toBeInTheDocument()
    const [, opts] = lastCall(fetchMock, 'POST')
    expect(JSON.parse(opts.body)).toMatchObject({ name: 'Embu Natural', price: 1550, stock: 20 })
  })

  it('UPDATE: PATCHes a new price from the product page', async () => {
    const fetchMock = mockApi()
    const user = userEvent.setup()
    renderApp('/shop/1')

    await screen.findByRole('heading', { level: 1, name: 'Kirinyaga AA' })
    await user.type(screen.getByLabelText(/new price/i), '1999')
    await user.click(screen.getByRole('button', { name: /update price/i }))

    await waitFor(() => expect(screen.getByTestId('current-price')).toHaveTextContent('1,999'))
    const [url, opts] = lastCall(fetchMock, 'PATCH')
    expect(url).toMatch(/\/products\/1$/)
    expect(JSON.parse(opts.body)).toEqual({ price: 1999 })
  })

  it('UPDATE: rejects an invalid price without calling the API', async () => {
    const fetchMock = mockApi()
    const user = userEvent.setup()
    renderApp('/shop/1')
    await screen.findByRole('heading', { level: 1, name: 'Kirinyaga AA' })
    await user.click(screen.getByRole('button', { name: /update price/i }))
    expect(screen.getByText(/greater than 0/i)).toBeInTheDocument()
    expect(lastCall(fetchMock, 'PATCH')).toBeUndefined()
  })

  it('UPDATE: edits all details through the edit form', async () => {
    const fetchMock = mockApi()
    const user = userEvent.setup()
    renderApp('/shop/2')
    await user.click(await screen.findByRole('button', { name: /edit all details/i }))
    const stock = screen.getByLabelText(/stock/i)
    await user.clear(stock)
    await user.type(stock, '30')
    await user.click(screen.getByRole('button', { name: /save changes/i }))
    expect(await screen.findByText('30 bags')).toBeInTheDocument()
    expect(JSON.parse(lastCall(fetchMock, 'PATCH')[1].body)).toMatchObject({ stock: 30 })
  })

  it('DELETE: asks for confirmation, then DELETEs and returns to the list', async () => {
    const fetchMock = mockApi()
    const user = userEvent.setup()
    renderApp('/shop/3')

    await user.click(await screen.findByRole('button', { name: /delete product/i }))
    await user.click(screen.getByRole('button', { name: /yes, delete/i }))

    expect(await screen.findByText(/showing 2 of 2/i)).toBeInTheDocument()
    expect(screen.queryByText('Mt. Elgon Espresso')).not.toBeInTheDocument()
    expect(lastCall(fetchMock, 'DELETE')[0]).toMatch(/\/products\/3$/)
  })
})
