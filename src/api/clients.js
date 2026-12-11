export const API_URL = import.meta.env.VITE_API_URL || 'https://kahawa-db.vercel.app'

async function request(path, options = {}) {
    const res = await fetch(`${API_URL}${path}`, {
        headers: {
            'Content-Type': 'application/json',
        },
        ...options,
    })

    if (!res.ok) {
        throw new Error(`Request Failed: ${res.status} ${res.statusText}`)
    }

    return res.json()
}

export const api = {
    getStoreInfo: () => request('/store_info/1'),
    getProducts: () => request('/products'),
    getProduct: (id) => request(`/products/${id}`),
    createProduct: (product) => 
        request('/products', { method: 'POST', body: JSON.stringify(product) }),
    updateProduct: (id, changes) =>
        request(`/products/${id}`, { method: 'PATCH', body: JSON.stringify(changes) }),
    deleteProduct: (id) => request(`/products/${id}`, { method: 'DELETE' }),
}


