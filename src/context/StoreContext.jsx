import { createContext, useCallback, useContext, useMemo } from "react";
import { api } from "../api/clients";
import {useFetch} from "../hooks/useFetch";

const StoreContext = createContext(null);

export function StoreProvider({ children }) {
    const products = useFetch(api.getProducts);
    const store = useFetch(api.getStoreInfo);
    const setProducts = products.setData;

    const addProduct = useCallback(
        async (product) => {
            const created = await api.createProduct(product)
            setProducts((prev) => [...(prev ?? []), created])
            return created
        },
        [setProducts],
    )

    const updateProduct = useCallback(
        async (id, changes) => {
            const updated = await api.updateProduct(id, changes)
            setProducts((prev) =>
            (prev ?? []).map((p) => (String(p.id) === String(id) ? updated : p)),
            )
            return updated
        },
        [setProducts],
    )


    const deleteProduct = useCallback(
        async (id) => {
            await api.deleteProduct(id)
            setProducts((prev) => (prev ?? []).filter((p) => String(p.id) !== String(id)))
        },
        [setProducts],
    )

    const value = useMemo(
        () => ({
            products: products.data ?? [],
            loading: products.loading,
            error: products.error,
            reload: products.reload,
            storeInfo: store.data,
            addProduct,
            updateProduct,
            deleteProduct
        }),
        [products.data, products.loading, products.error, products.reload, store.data,
            addProduct, updateProduct, deleteProduct],
    )

    return <StoreContext.Provider value={value}>{children}</StoreContext.Provider>
}

export function useStore() {
    const ctx = useContext(StoreContext)
    if (!ctx) {
        throw new Error('useStore must be used within a <StoreProvider>')
    }
    return ctx 
}