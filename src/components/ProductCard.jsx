import { Link } from 'react-router-dom'
import {formatPrice} from '../utils/format'

export default function ProductCard({product}) {
    const {id, name, description, origin, price, stock} = product

    return (
        <article className="card">
            <Link to={`/shop/${id}`} className="card__link">
                <h2 className="card__title">{name}</h2>
                <p className="card__desc">{description}</p>
                <p className="card__origin">{origin}</p>
                <p className="price">{formatPrice(price)}</p>
                {stock === 0 && <p className="card__stock">Out of stock</p>}
            </Link>
        </article>
    )
}