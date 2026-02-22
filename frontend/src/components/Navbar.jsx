import { Link } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { Terminal, LogIn, LogOut, PlusSquare } from 'lucide-react'
import './Navbar.css'

export default function Navbar() {
    const { user, signInWithGoogle, signOut } = useAuth()

    return (
        <nav className="navbar glass-panel">
            <div className="nav-container">
                <Link to="/" className="brand">
                    <Terminal size={24} className="brand-icon" />
                    <span className="brand-text">0xNEWS</span>
                </Link>

                <div className="search-bar">
                    <input type="text" placeholder="/search hacks, memes, news..." />
                </div>

                <div className="nav-actions">
                    {user ? (
                        <>
                            <Link to="/submit" className="btn-secondary flex-center pulse-anim">
                                <PlusSquare size={16} style={{ marginRight: '8px' }} />
                                Post
                            </Link>
                            <div className="user-menu">
                                <Link to={`/user/${user.id}`}>
                                    <img
                                        src={user.user_metadata?.avatar_url || 'https://api.dicebear.com/7.x/bottts/svg?seed=' + user.id}
                                        alt="avatar"
                                        className="avatar"
                                    />
                                </Link>
                                <button onClick={signOut} className="btn-ghost flex-center" title="Log out">
                                    <LogOut size={16} />
                                </button>
                            </div>
                        </>
                    ) : (
                        <button onClick={signInWithGoogle} className="btn-primary flex-center pulse-anim">
                            <LogIn size={16} style={{ marginRight: '8px' }} />
                            Login
                        </button>
                    )}
                </div>
            </div>
        </nav>
    )
}
