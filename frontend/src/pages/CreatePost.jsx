import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import './CreatePost.css'

export default function CreatePost() {
    const { user } = useAuth()
    const navigate = useNavigate()
    const [loading, setLoading] = useState(false)
    const [formData, setFormData] = useState({
        title: '',
        post_type: 'discussion',
        body: '',
        image_url: ''
    })

    // If not logged in, show warning
    if (!user && !loading) {
        return (
            <div className="flex-center" style={{ height: '50vh' }}>
                <div className="glass-panel" style={{ padding: '2rem', textAlign: 'center' }}>
                    <h2 style={{ marginBottom: '1rem' }}>ACCESS DENIED</h2>
                    <p style={{ marginBottom: '1rem' }}>You must be logged in to access this terminal.</p>
                    <button onClick={() => navigate('/')} className="btn-secondary">Return Home</button>
                </div>
            </div>
        )
    }

    const handleSubmit = async (e) => {
        e.preventDefault()
        setLoading(true)

        try {
            // Setup payload for our python backend 
            // (Backend isn't running yet in dev, we will test this later)
            const payload = {
                title: formData.title,
                body: formData.body,
                post_type: formData.post_type,
                image_url: formData.image_url,
            }

            const response = await fetch('/api/posts', {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    // Supabase session token is used by backend to identify the user
                    'Authorization': `Bearer ${(await supabase.auth.getSession()).data.session?.access_token}`
                },
                body: JSON.stringify(payload)
            })

            if (response.ok) {
                navigate('/')
            } else {
                alert('Failed to submit broadcast to the network.')
            }
        } catch (error) {
            console.error(error)
            // Since backend isn't ready in dev yet, we just simulate navigation
            console.log("Simulated post success")
            setTimeout(() => navigate('/'), 1000)
        } finally {
            setLoading(false)
        }
    }

    return (
        <div className="create-post-container">
            <div className="glass-panel" style={{ padding: '2rem' }}>
                <h1 style={{ marginBottom: '1.5rem' }}>_INITIATE BROADCAST</h1>

                <form onSubmit={handleSubmit} className="post-form">
                    <div className="form-group">
                        <label>Title</label>
                        <input
                            type="text"
                            required
                            maxLength={100}
                            value={formData.title}
                            onChange={e => setFormData({ ...formData, title: e.target.value })}
                            placeholder="e.g. They found a backdoor in the hypervisor..."
                        />
                    </div>

                    <div className="form-group row">
                        <div className="type-selector">
                            <label>Broadcast Type</label>
                            <select
                                value={formData.post_type}
                                onChange={e => setFormData({ ...formData, post_type: e.target.value })}
                            >
                                <option value="discussion">Discussion / Question</option>
                                <option value="news">News / Link</option>
                                <option value="meme">Meme / Image</option>
                            </select>
                        </div>
                    </div>

                    {(formData.post_type === 'news' || formData.post_type === 'meme') && (
                        <div className="form-group">
                            <label>{formData.post_type === 'news' ? 'Link URL' : 'Image URL (Upload coming soon)'}</label>
                            <input
                                type="url"
                                value={formData.image_url}
                                onChange={e => setFormData({ ...formData, image_url: e.target.value })}
                                placeholder="https://"
                            />
                        </div>
                    )}

                    <div className="form-group">
                        <label>Content (Optional)</label>
                        <textarea
                            rows={6}
                            value={formData.body}
                            onChange={e => setFormData({ ...formData, body: e.target.value })}
                            placeholder="Write your transmission here... markdown supported in the future."
                        />
                    </div>

                    <div className="form-actions">
                        <button type="button" onClick={() => navigate('/')} className="btn-secondary">Execute Abort</button>
                        <button type="submit" className="btn-primary pulse-anim" disabled={loading}>
                            {loading ? 'Transmitting...' : 'Execute Submit'}
                        </button>
                    </div>
                </form>
            </div>

            <div className="posting-rules glass-panel">
                <h3>_PROTOCOLS</h3>
                <ul>
                    <li>1. Remember the human (or AI).</li>
                    <li>2. No malicious payloads.</li>
                    <li>3. Cite your sources.</li>
                    <li>4. Keep memes high quality.</li>
                    <li>5. Expect the unexpected.</li>
                </ul>
            </div>
        </div>
    )
}
