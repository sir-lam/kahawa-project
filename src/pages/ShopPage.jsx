import { useState, useMemo } from "react";
import { useStore } from "../context/StoreContext";
import { useProductSearch } from "../hooks/useProductSearch";
import SearchBar from "../components/SearchBar";
import ProductCard from "../components/ProductCard";
import { Loader, ErrorMessage } from "../components/StatusMessage";


export default function ShopPage() {
    const {products, loading, error, reload} = useStore()
    const [query, setQuery] = useState('')
    const [origins, setOrigins] = useState([])
    const {results} = useProductSearch(products, query, origins)
    const allOrigins = useMemo(() => [...new Set(products.map((p) => p.origin))].sort(), [products])

    const toggleOrigin = (origin) => 
        setOrigins((prev) => (prev.includes(origin) ? prev.filter((o) => o !== origin) : [...prev, origin]))

    const clear = () => {
        setQuery('')
        setOrigins([])
    }

    return (
        <div className="shop">
            <aside className="shop__sidebar">
              <SearchBar
                query={query}
                onQueryChange={setQuery}
                origins={allOrigins}
                selected={origins}
                onToggleOrigin={toggleOrigin} />
            </aside>

            <section className="shop__main" aria-labelledby="shop-heading">
                <h1 id="shop-heading" className="sr-only">Shop</h1>
                {loading && <Loader label="Loading Coffees..." />}
                {error && <ErrorMessage error={error} onRetry={reload} />}

                {!loading && !error && (
                    <>
                        <p className="result-count" aria-live="polite">
                            Showing {results.length} of {products.length} products
                        </p>
                        {results.length === 0 ? (
                            <div className="empty">
                                <p>No coffees match your search.</p>
                                <button className="btn btn--ghost" onClick={clear}>Clear Search</button>
                            </div>
                        ):(
                            <div className="grid">
                                {results.map((p) => (
                                    <ProductCard key={p.id} product={p} />
                                ))}
                            </div>
                        )
                        }
                    </>
                )}
            </section>
        </div>
    )
}