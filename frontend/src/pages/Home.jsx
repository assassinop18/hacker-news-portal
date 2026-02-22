import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { supabase } from '../lib/supabase'
import { formatDistanceToNow } from 'date-fns'
import { ArrowBigUp, ArrowBigDown, MessageSquare } from 'lucide-react'
import './Home.css'

export default function Home() {
    const [posts, setPosts] = useState([])
    const [loading, setLoading] = useState(true)

    useEffect(() => {
        fetchPosts()
    }, [])

    const fetchPosts = async () => {
        // We fetch from Supabase. In a real scenario we'd call our backend API 
        // but the task specified backend in python so we will fetch from backend later.
        // For now we setup the UI.
        try {
            const response = await fetch('/api/posts')
            if (response.ok) {
                const data = await response.json()
                setPosts(data)
            } else {
                console.log("Backend not running yet, using placeholder data")
                setPosts([
                    {
                        id: '1',
                        title: 'I just bypassed the mainframe using a 555 timer',
                        body: 'Turns out the new cybersecurity protocols have a hardware vulnerability when pulse width modulation is applied to the data bus...',
                        author: { username: 'cereal_killer' },
                        upvotes: 1337,
                        comment_count: 42,
                        created_at: new Date().toISOString(),
                        post_type: 'discussion'
                    },
                    {
                        id: '2',
                        title: 'Daily Meme',
                        image_url: 'https://images.unsplash.com/photo-1526374965328-7f61d4dc18c5?auto=format&fit=crop&q=80',
                        author: { username: 'acid_burn' },
                        upvotes: 420,
                        comment_count: 69,
                        created_at: new Date(Date.now() - 3600000).toISOString(),
                        post_type: 'meme'
                    }
                ])
            }
        } catch (error) {
            console.error(error)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="home-layout">
            <div className="feed-container">
                <div className="feed-tabs glass-panel">
                    <button className="tab active">Hot</button>
                    <button className="tab">New</button>
                    <button className="tab">Top</button>
                </div>

                <div className="posts-list">
                    {loading ? (
                        <div className="loading-text">Loading the matrix...</div>
                    ) : (
                        posts.map(post => (
                            <div key={post.id} className="post-card glass-panel">
                                <div className="vote-column">
                                    <button className="vote-btn up"><ArrowBigUp /></button>
                                    <span className="vote-count">{post.upvotes}</span>
                                    <button className="vote-btn down"><ArrowBigDown /></button>
                                </div>

                                <div className="post-content">
                                    <div className="post-meta">
                                        <span className="post-type tag">{post.post_type}</span>
                                        <span className="author">u/{post.author?.username || 'anonymous'}</span>
                                        <span className="time">{formatDistanceToNow(new Date(post.created_at))} ago</span>
                                    </div>

                                    <Link to={`/post/${post.id}`}>
                                        <h2 className="post-title">{post.title}</h2>
                                    </Link>

                                    {post.body && <p className="post-preview">{post.body}</p>}
                                    {post.image_url && <img src={post.image_url} alt="post content" className="post-image" />}

                                    <div className="post-footer">
                                        <Link to={`/post/${post.id}`} className="action-btn">
                                            <MessageSquare size={16} />
                                            {post.comment_count} Comments
                                        </Link>
                                    </div>
                                </div>
                            </div>
                        ))
                    )}
                </div>
            </div>

            <aside className="sidebar">
                <div className="glass-panel sidebar-widget">
                    <h3>_SYSTEM INFO</h3>
                    <p>Welcome to 0xNEWS.</p>
                    <p>The premier hacker forum for news, discussions, and memes.</p>
                    <Link to="/submit" className="btn-primary w-full mt-4 flex-center">Create Post</Link>
                </div>
            </aside>
        </div>
    )
}
