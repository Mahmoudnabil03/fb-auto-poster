import React, { useState } from 'react';
import { Send, Image as ImageIcon, Link2 } from 'lucide-react';

const PostCreator = () => {
  const [content, setContent] = useState('');
  const [link, setLink] = useState('');
  
  return (
    <div>
      <div className="page-header">
        <h1 className="page-title">Create 2-Box Post</h1>
        <button className="btn-primary">
          <Send size={18} /> Schedule Post
        </button>
      </div>

      <div className="post-creator-grid">
        <div className="glass-panel" style={{ padding: '30px' }}>
          <div className="form-group">
            <label>Post Type</label>
            <select className="input-field" defaultValue="2box">
              <option value="2box">2-Box Carousel (Media + Link)</option>
              <option value="standard">Standard Post</option>
              <option value="reels">Reels / Video</option>
            </select>
          </div>
          
          <div className="form-group">
            <label>Primary Content (Text)</label>
            <textarea 
              className="input-field" 
              rows="4" 
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
            ></textarea>
          </div>
          
          <div className="form-group">
            <label>Media (Image/Video)</label>
            <div className="input-field" style={{ border: '2px dashed var(--silver)', textAlign: 'center', padding: '30px', cursor: 'pointer' }}>
              <ImageIcon size={32} color="var(--text-muted)" style={{ marginBottom: '10px' }} />
              <div style={{ color: 'var(--text-muted)' }}>Click or drag to upload media</div>
            </div>
          </div>

          <div className="form-group">
            <label>Attached Link</label>
            <div style={{ display: 'flex', gap: '10px' }}>
              <div style={{ padding: '12px', background: 'var(--light-silver)', borderRadius: '8px', display: 'flex', alignItems: 'center' }}>
                <Link2 size={20} />
              </div>
              <input 
                type="url" 
                className="input-field" 
                placeholder="https://example.com"
                value={link}
                onChange={(e) => setLink(e.target.value)}
              />
            </div>
          </div>
        </div>

        {/* Live Preview Panel */}
        <div className="glass-panel preview-panel">
          <h3 style={{ margin: 0, color: 'var(--text-muted)' }}>Facebook Preview</h3>
          
          <div className="fb-post-preview">
            <div className="fb-post-header">
              <div className="fb-avatar"></div>
              <div>
                <div style={{ fontWeight: 'bold', fontSize: '0.9rem' }}>AQARX Page</div>
                <div style={{ fontSize: '0.75rem', color: '#888' }}>Just now · 🌍</div>
              </div>
            </div>
            
            <div className="fb-post-content" style={{ fontSize: '0.9rem' }}>
              {content || "Your post content will appear here..."}
            </div>
            
            <div className="fb-post-media">
              <ImageIcon size={48} opacity={0.5} />
            </div>
            
            {link && (
              <div className="fb-post-link-preview">
                <div style={{ fontSize: '0.8rem', color: '#666', textTransform: 'uppercase' }}>
                  {new URL(link).hostname}
                </div>
                <div style={{ fontWeight: 'bold' }}>Link Title Appears Here</div>
                <div style={{ fontSize: '0.8rem', color: '#666' }}>Description of the link will be fetched by Facebook.</div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};

export default PostCreator;
