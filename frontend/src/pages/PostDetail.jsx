import { useState, useEffect } from 'react'
import { useParams, Link } from 'react-router-dom'
import { formatDistanceToNow } from 'date-fns'
import { ArrowBigUp, ArrowBigDown, MessageSquare, Send } from 'lucide-react'
import { useAuth } from '../context/AuthContext'
import './PostDetail.css'

export default function PostDetail() {
    const { id } = useParams()
    const { user } = useAuth()
    const [post, setPost] = useState(null)
    const [loading, setLoading] = useState(true)
    const [newComment, setNewComment] = useState('')

    useEffect(() => {
        fetchPost()
    }, [id])

    const fetchPost = async () => {
        try {
            const res = await fetch(`/api/posts/${id}`)
            if (res.ok) {
                setPost(await res.json())
            } else {
                // Mock data for development when python backend is offline
                setPost({
                    id,
                    title: 'I just bypassed the mainframe using a 555 timer',
                    body: 'Turns out the new cybersecurity protocols have a hardware vulnerability when pulse width modulation is applied to the data bus...',
                    author: { username: 'cereal_killer' },
                    upvotes: 1337,
                    created_at: new Date().toISOString(),
                    post_type: 'discussion',
                    comments: [
                        {
                            id: 'c1',
                            author: { username: 'zero_cool' },
                            body: 'Have you tried routing it through a proxy first?',
                            created_at: new Date(Date.now() - 3000000).toISOString(),
                        },
                        {
                            id: 'c2',
                            author: { username: 'acid_burn' },
                            body: 'Amateur move. You should use a quantum fluctuate injector instead.',
                            created_at: new Date(Date.now() - 1500000).toISOString(),
                        }
                    ]
                })
            }
        } catch (e) {
            console.error(e)
        } finally {
            setLoading(false)
        }
    }

    const handleCommentSubmit = (e) => {
        e.preventDefault()
        if (!newComment.trim()) return
        // In real app, POST to backend here
        const comment = {
            id: Date.now().toString(),
            author: { username: user?.user_metadata?.name || 'currentUser' },
            body: newComment,
            created_at: new Date().toISOString()
        }
        setPost(p => ({ ...p, comments: [comment, ...p.comments] }))
        setNewComment('')
    }

    if (loading) return <div className="loading-text">Decrypting stream...</div>
    if (!post) return <div className="loading-text" style={{ color: 'var(--color-error)' }}>404 POST NOT FOUND</div>

    return (
        <div className="post-detail-container">
            <div className="post-detail-main glass-panel">
                <div className="post-card detail-view">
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

                        <h1 className="detail-title">{post.title}</h1>

                        {post.image_url && <img src={post.image_url} alt="post content" className="post-image detail-image" />}
                        {post.body && <div className="detail-body">{post.body}</div>}
                    </div>
                </div>
            </div>

            <div className="comments-section">
                <h3>_COMMENTS ({post.comments?.length || 0})</h3>

                {user ? (
                    <form className="comment-form glass-panel" onSubmit={handleCommentSubmit}>
                        <textarea
                            value={newComment}
                            onChange={(e) => setNewComment(e.target.value)}
                            placeholder="What are your thoughts on this exploit?"
                            rows="3"
                        />
                        <button type="submit" className="btn-primary flex-center submit-comment">
                            <Send size={16} style={{ marginRight: '8px' }} /> Submit
                        </button>
                    </form>
                ) : (
                    <div className="glass-panel text-center p-4" style={{ marginBottom: '2rem' }}>
                        <p>Log in to leave a comment.</p>
                    </div>
                )}

                <div className="comments-list">
                    {post.comments?.map(comment => (
                        <div key={comment.id} className="comment-card glass-panel">
                            <div className="comment-meta">
                                <span className="author">u/{comment.author?.username || 'anon'}</span>
                                <span className="time">{formatDistanceToNow(new Date(comment.created_at))} ago</span>
                            </div>
                            <div className="comment-body">
                                {comment.body}
                            </div>
                        </div>
                    ))}
                </div>
            </div>
        </div>
    )
}
