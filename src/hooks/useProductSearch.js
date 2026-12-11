import {useMemo} from 'react'
import {useDebounce} from './useDebounce'

export function useProductSearch(products, query, origins = [], delay = 250) {
    const debouncedQuery = useDebounce(query, delay)

    const results = useMemo(() => {
        const q = debouncedQuery.trim().toLowerCase()
        return products.filter((p) => {
            if(origins.length && !origins.includes(p.origin)) return false
            if(!q) return true
            return [p.name, p.origin, p.roast, p.description]
                .filter(Boolean)
                .some((field) => field.toLowerCase().includes(q))
        })
    }, [products, debouncedQuery, origins])

    return { results, isSearching: query !== debouncedQuery }
}