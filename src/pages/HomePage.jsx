import { Link } from 'react-router-dom'
import { useStore } from '../context/StoreContext'

export default function HomePage() {
    const { storeInfo, products, loading} = useStore()

    return (
        <section className="hero">
            <h1 className="hero__title">{storeInfo?.name ?? 'Kahawa Collective'}</h1>
            <p className="hero__tagline">
                {storeInfo?.description ?? "Single-Origin Kenyan coffee, roasted in Nairobi."}
            </p>
            <div className="hero__actions">
                <Link to="/shop" className="btn btn--primary">Browse {loading ? '' : products.length} coffees</Link>
                <Link to="/admin" className="btn btn--ghost">Add a product</Link>
            </div>
            {storeInfo?.phone_number && <p className="hero__contact">Call {storeInfo.phone_number}</p>}
        </section>
    )
}