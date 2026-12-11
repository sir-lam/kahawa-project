import {useEffect, useId, useRef} from 'react'

export default function SearchBar({query, onQueryChange, origins, selected, onToggleOrigin}) {
    const inputRef = useRef(null)
    const searchId = useId()

    useEffect(() => {
        const onkey = (e) => {
            const tag = document.activeElement?.tagName
            if(e.key === "/" && tag !== "INPUT" && tag !== "TEXTAREA") {
                e.preventDefault()
                inputRef.current?.focus()
            }
        }
        window.addEventListener("keydown", onkey)
        return () => window.removeEventListener("keydown", onkey)
    }, [])

    return (
        <div role="search" className="search">
            <label htmlFor={searchId} className="sr-only">Search Products</label>
            <input
                ref={inputRef}
                id={searchId}
                className="search__input"
                type="search"
                placeholder="Search"   
                value={query}
                onChange={(e) => onQueryChange(e.target.value)}
            />

            <fieldset className="search__filters">
                <legend>Location</legend>
                {origins.map((origin) => (
                    <label key={origin} className="check">
                        <input
                            type="checkbox"
                            checked={selected.includes(origin)}
                            onChange={() => onToggleOrigin(origin)}
                        />
                        {origin}
                    </label>
                ))}
            </fieldset>
        </div>
    )
}