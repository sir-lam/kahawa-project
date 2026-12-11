import { screen } from '@testing-library/react'
import userEvent from '@testing-library/user-event'
import { mockApi, renderApp } from './testUtils'

describe('Product search', () => {
  beforeEach(() => {
    mockApi()
  })

  it('filters the product list as the admin types', async () => {
    const user = userEvent.setup()
    renderApp('/shop')
    await screen.findByText(/showing 3 of 3/i)

    await user.type(screen.getByLabelText(/search products/i), 'bungoma')
    expect(await screen.findByText(/showing 1 of 3/i)).toBeInTheDocument()
    expect(screen.getByText('Mt. Elgon Espresso')).toBeInTheDocument()
    expect(screen.queryByText('Kirinyaga AA')).not.toBeInTheDocument()
  })

  it('shows an empty state and can clear the search', async () => {
    const user = userEvent.setup()
    renderApp('/shop')
    await screen.findByText(/showing 3 of 3/i)

    await user.type(screen.getByLabelText(/search products/i), 'zzz')
    expect(await screen.findByText(/no coffees match/i)).toBeInTheDocument()
    await user.click(screen.getByRole('button', { name: /clear search/i }))
    expect(await screen.findByText(/showing 3 of 3/i)).toBeInTheDocument()
  })

  it('filters by location checkboxes built from the data', async () => {
    const user = userEvent.setup()
    renderApp('/shop')
    await screen.findByText(/showing 3 of 3/i)

    await user.click(screen.getByRole('checkbox', { name: 'Nyeri' }))
    expect(await screen.findByText(/showing 1 of 3/i)).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Kirinyaga' }))
    expect(await screen.findByText(/showing 2 of 3/i)).toBeInTheDocument()
    await user.click(screen.getByRole('checkbox', { name: 'Nyeri' }))
    expect(await screen.findByText(/showing 1 of 3/i)).toBeInTheDocument()
  })
})
