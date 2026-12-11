import { screen, within } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from './testUtils'

describe('Client-side routing', () => {
  beforeEach(() => {
    mockApi()
  })

  it('renders the landing page at /', async () => {
    renderApp('/')
    expect(await screen.findByRole('heading', { level: 1, name: 'Kahawa Collective' })).toBeInTheDocument()
  })

  it('navigates Home → Shop → Admin Portal with the nav bar', async () => {
    const user = userEvent.setup()
    renderApp('/')
    const nav = screen.getByRole('navigation', { name: /main/i })

    await user.click(within(nav).getByRole('link', { name: 'Shop' }))
    expect(await screen.findByText(/showing 3 of 3/i)).toBeInTheDocument()

    await user.click(within(nav).getByRole('link', { name: 'Admin Portal' }))
    expect(screen.getByRole('heading', { name: /add a product/i })).toBeInTheDocument()

    await user.click(within(nav).getByRole('link', { name: 'Home' }))
    expect(await screen.findByRole('heading', { name: 'Kahawa Collective' })).toBeInTheDocument()
  })

  it('opens a product page when a card is clicked', async () => {
    const user = userEvent.setup()
    renderApp('/shop')
    await user.click(await screen.findByRole('link', { name: /nyeri peaberry/i }))
    expect(await screen.findByRole('heading', { level: 1, name: 'Nyeri Peaberry' })).toBeInTheDocument()
  })

  it('redirects the old /products path to /shop', async () => {
    renderApp('/products')
    expect(await screen.findByText(/showing 3 of 3/i)).toBeInTheDocument()
  })

  it('shows a 404 page for unknown routes', () => {
    renderApp('/nope')
    expect(screen.getByRole('heading', { name: /page not found/i })).toBeInTheDocument()
  })
})

