import {NavLink} from 'react-router-dom'

export default function NavBar() {
    return (
        <header className="nav">
            <nav aria-label="Main" className="nav__links">
                <NavLink to="/" end>Home</NavLink>
                <NavLink to="/shop">Shop</NavLink>
                <NavLink to="/admin">Admin Portal</NavLink>
            </nav>
        </header>
    )
}