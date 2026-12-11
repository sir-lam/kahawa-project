import {useNavigate} from 'react-router-dom'
import {useStore} from '../context/StoreContext'
import ProductForm from '../components/ProductForm'

export default function AdminPage() {
    const {addProduct} = useStore()
    const navigate = useNavigate()

    const handleSubmit = async (product) => {
        const created = await addProduct(product)
        navigate(`/shop/${created.id}`, {state: {flash: `${created.name} was added.`}})
    }

    return (
        <section className="panel">
            <h1>Add a product</h1>
            <p className="panel__hint">Fill in the details below to add a new product to the store.</p>
            <ProductForm onSubmit={handleSubmit} submitLabel="Submit"/>
        </section>
    )
}