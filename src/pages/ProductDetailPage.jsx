import { useId, useRef, useState } from 'react'
import { Link, useLocation, useNavigate, useParams } from 'react-router-dom'
import { useStore } from '../context/StoreContext'
import ProductForm from '../components/ProductForm'
import { Loader, ErrorMessage } from '../components/StatusMessage'
import { formatPrice } from '../utils/format'

export default function ProductDetailPage() {
  const { id } = useParams()
  const navigate = useNavigate()
  const location = useLocation()
  const { products, loading, error, reload, updateProduct, deleteProduct } = useStore()
  const [editing, setEditing] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState(false)
  const [flash, setFlash] = useState(location.state?.flash ?? null)
  const [price, setPrice] = useState('')
  const [priceError, setPriceError] = useState(null)
  const priceRef = useRef(null)
  const priceId = useId()

  if (loading) return <Loader label="Loading product…" />
  if (error) return <ErrorMessage error={error} onRetry={reload} />

  const product = products.find((p) => String(p.id) === String(id))
  if (!product) {
    return (
      <section className="empty">
        <h1>Product not found</h1>
        <p className="muted">It may have been deleted.</p>
        <Link to="/shop" className="btn btn--primary">Back to shop</Link>
      </section>
    )
  }

  const handlePriceSubmit = async (e) => {
    e.preventDefault()
    const value = Number(price)
    if (!price || Number.isNaN(value) || value <= 0) {
      setPriceError('Enter a price greater than 0.')
      priceRef.current?.focus()
      return
    }
    try {
      await updateProduct(product.id, { price: value })
      setPrice('')
      setPriceError(null)
      setFlash(`Price updated to ${formatPrice(value)}.`)
    } catch (err) {
      setPriceError(err.message)
    }
  }

  const handleEdit = async (changes) => {
    await updateProduct(product.id, changes)
    setEditing(false)
    setFlash('Product saved.')
  }

  const handleDelete = async () => {
    await deleteProduct(product.id)
    navigate('/shop', { replace: true })
  }

  return (
    <section className="panel panel--wide">
      <Link to="/shop" className="back">← Back to shop</Link>

      {flash && (
        <p className="flash" role="status">
          {flash}
        </p>
      )}

      {editing ? (
        <div className="narrow">
          <h1>Edit {product.name}</h1>
          <ProductForm
            initialValues={{ ...product, price: String(product.price), stock: String(product.stock) }}
            onSubmit={handleEdit}
            submitLabel="Save changes"
            onCancel={() => setEditing(false)}
          />
        </div>
      ) : (
        <div className="detail">
          <div className="detail__media">
            {product.image ? <img src={product.image} alt={product.name} onError={(e) => (e.currentTarget.style.visibility = 'hidden')} /> : <div className="card__placeholder" />}
          </div>

          <div className="detail__body">
            <p className="eyebrow">{product.origin} · {product.roast} roast</p>
            <h1>{product.name}</h1>
            <p className="lead">{product.description || 'No tasting notes yet.'}</p>

            <dl className="facts">
              <div><dt>Price</dt><dd className="price" data-testid="current-price">{formatPrice(product.price)}</dd></div>
              <div><dt>Stock</dt><dd>{product.stock} bags</dd></div>
              <div><dt>Product ID</dt><dd>{product.id}</dd></div>
            </dl>

            <form className="inline-form" onSubmit={handlePriceSubmit} noValidate>
              <div className="field field--grow">
                <label htmlFor={priceId}>New price (KES)</label>
                <input
                  ref={priceRef}
                  id={priceId}
                  type="number"
                  min="1"
                  inputMode="numeric"
                  value={price}
                  placeholder={String(product.price)}
                  onChange={(e) => setPrice(e.target.value)}
                  aria-invalid={Boolean(priceError)}
                />
                {priceError && <span className="field__error">{priceError}</span>}
              </div>
              <button type="submit" className="btn btn--primary">Update price</button>
            </form>

            <div className="detail__actions">
              <button className="btn btn--ghost" onClick={() => setEditing(true)}>Edit all details</button>
              {confirmDelete ? (
                <span className="confirm">
                  Delete {product.name}?
                  <button className="btn btn--danger" onClick={handleDelete}>Yes, delete</button>
                  <button className="btn btn--ghost" onClick={() => setConfirmDelete(false)}>Keep it</button>
                </span>
              ) : (
                <button className="btn btn--danger-ghost" onClick={() => setConfirmDelete(true)}>Delete product</button>
              )}
            </div>
          </div>
        </div>
      )}
    </section>
  )
}
