import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import API from '../utils/api';
import toast from 'react-hot-toast';
import './UploadPage.css';

const CATEGORIES = ['General', 'Gaming', 'Music', 'Education', 'Entertainment', 'Sports', 'Technology', 'Travel', 'Cooking', 'News'];
const VISIBILITIES = ['public', 'private', 'unlisted'];

export default function UploadPage() {
  const [form, setForm] = useState({
    title: '', description: '', videoUrl: '', thumbnail: '',
    category: 'General', duration: '', visibility: 'public', tags: ''
  });
  const [loading, setLoading] = useState(false);
  const navigate = useNavigate();

  const change = e => setForm(f => ({ ...f, [e.target.name]: e.target.value }));

  const handleSubmit = async e => {
    e.preventDefault();
    if (!form.title || !form.videoUrl) return toast.error('Title and video URL are required');
    setLoading(true);
    try {
      const payload = {
        ...form,
        tags: form.tags.split(',').map(t => t.trim()).filter(Boolean)
      };
      const { data } = await API.post('/videos', payload);
      toast.success('Video uploaded successfully! 🎉');
      navigate(`/watch/${data.video._id}`);
    } catch (err) {
      toast.error(err.response?.data?.message || 'Upload failed');
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="page-content upload-page">
      <div className="upload-container fade-in">
        <div className="upload-header">
          <h1>⬆️ Upload Video</h1>
          <p>Share your content with the MediaVerse community</p>
        </div>

        <div className="upload-layout">
          {/* Preview */}
          <div className="upload-preview">
            <div className="preview-box">
              {form.thumbnail ? (
                <img src={form.thumbnail} alt="thumbnail preview" className="preview-thumb"
                  onError={e => { e.target.style.display = 'none'; }} />
              ) : (
                <div className="preview-placeholder">
                  <span>🖼️</span>
                  <p>Thumbnail preview</p>
                </div>
              )}
            </div>
            {form.videoUrl && (
              <div className="preview-video-wrap">
                {form.videoUrl.includes('youtube') || form.videoUrl.includes('youtu.be') ? (
                  <iframe
                    src={form.videoUrl.replace('watch?v=', 'embed/')}
                    className="preview-iframe"
                    frameBorder="0"
                    allowFullScreen
                    title="preview"
                  />
                ) : (
                  <video src={form.videoUrl} controls className="preview-video" />
                )}
              </div>
            )}
            <div className="url-tip">
              <p>💡 <strong>Tips for Video URL:</strong></p>
              <p>• YouTube embed URL: <code>https://www.youtube.com/embed/VIDEO_ID</code></p>
              <p>• Direct MP4 URL: <code>https://example.com/video.mp4</code></p>
            </div>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="upload-form">
            <div className="form-group">
              <label>Video Title *</label>
              <input name="title" placeholder="Enter an engaging title..." value={form.title} onChange={change} required />
            </div>

            <div className="form-group">
              <label>Video URL *</label>
              <input name="videoUrl" placeholder="https://www.youtube.com/embed/..." value={form.videoUrl} onChange={change} required />
            </div>

            <div className="form-group">
              <label>Thumbnail URL</label>
              <input name="thumbnail" placeholder="https://example.com/thumbnail.jpg" value={form.thumbnail} onChange={change} />
            </div>

            <div className="form-group">
              <label>Description</label>
              <textarea name="description" rows={4} placeholder="Tell viewers about your video..." value={form.description} onChange={change} />
            </div>

            <div className="form-row-3">
              <div className="form-group">
                <label>Category</label>
                <select name="category" value={form.category} onChange={change}>
                  {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Visibility</label>
                <select name="visibility" value={form.visibility} onChange={change}>
                  {VISIBILITIES.map(v => <option key={v}>{v}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Duration</label>
                <input name="duration" placeholder="e.g. 10:30" value={form.duration} onChange={change} />
              </div>
            </div>

            <div className="form-group">
              <label>Tags (comma separated)</label>
              <input name="tags" placeholder="coding, tutorial, react, web dev" value={form.tags} onChange={change} />
            </div>

            <button type="submit" className="upload-submit-btn" disabled={loading}>
              {loading ? <><span className="btn-loader" /> Uploading...</> : '⬆️ Upload Video'}
            </button>
          </form>
        </div>
      </div>
    </main>
  );
}
