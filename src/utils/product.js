export const EMPTY_PRODUCT = {
  name: '',
  origin: '',
  roast: 'Medium',
  description: '',
  price: '',
  stock:'',
  image: '', 
}

export function validateProduct(values) {
    const errors = {}

    if (!values.name.trim()) errors.name = 'Name is required.'
    if (!values.origin.trim()) errors.origin = 'Origin is required.'
    const price = Number(values.price)
    if (values.price === '' || Number.isNaN(price) || price <= 0)
        errors.price = 'Enter a price greater than 0.'
    const stock = Number(values.stock)
    if (values.stock === '' || !Number.isInteger(stock) || stock < 0)
        errors.stock = 'Stock must be a whole number, 0 or more.'
    return errors
}
