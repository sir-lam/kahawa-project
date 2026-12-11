import {useCallback, useEffect, useState} from 'react'

export function useFetch(loader) {
    const [state, setState] = useState({ data: null, loading: true, error: null })
    const [reloadKey, setReloadKey] = useState(0)

    useEffect(() => {
        let active = true
        loader()
            .then((data) => active && setState({ data, loading: false, error: null }))
            .catch((error) => active && setState((s) => ({ ...s, loading: false, error })))
        return () => {
            active = false
        }
    }, [loader, reloadKey])
 
    const setData = useCallback(
        (next) =>
            setState((s) => ({ ...s, data: typeof next === 'function' ? next(s.data) : next })),
        [],
    )

    const reload = useCallback(() => {
        setState((s) => ({ ...s, loading: true, error:null}))
        setReloadKey((k) => k + 1)
    }, [])
        

    return { data: state.data, loading: state.loading, error: state.error, reload, setData }
}
