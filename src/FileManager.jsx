
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function FileManager({ site, session, onBack }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');

  const userId = session.user.id;
  const folder = `${userId}/${site.id}`;

  async function loadFiles() {
    setLoading(true);
    setError('');

    const { data, error } = await supabase.storage
      .from('site-files')
      .list(folder, {
        limit: 100,
        sortBy: { column: 'name', order: 'asc' }
      });

    if (error) {
      setError(error.message);
    } else {
      setFiles(data || []);
    }

    setLoading(false);
  }

  useEffect(() => {
    loadFiles();
  }, [site.id]);

  async function uploadFiles(event) {
    const selected = Array.from(event.target.files || []);
    if (!selected.length) return;

    setUploading(true);
    setError('');
    setMessage('');

    for (const file of selected) {
      if (file.size > 50 * 1024 * 1024) {
        setError(`${file.name} is larger than 50 MB.`);
        continue;
      }

      const safeName = file.name.replace(/[\\/]/g, '_');
      const path = `${folder}/${safeName}`;

      const { error } = await supabase.storage
        .from('site-files')
        .upload(path, file, {
          upsert: true,
          contentType: file.type || 'application/octet-stream'
        });

      if (error) {
        setError(`${file.name}: ${error.message}`);
      } else {
        setMessage('Upload completed.');
      }
    }

    event.target.value = '';
    await loadFiles();
    setUploading(false);
  }

  async function downloadFile(name) {
    const { data, error } = await supabase.storage
      .from('site-files')
      .createSignedUrl(`${folder}/${name}`, 60);

    if (error) {
      setError(error.message);
      return;
    }

    window.open(data.signedUrl, '_blank', 'noopener,noreferrer');
  }

  async function deleteFile(name) {
    if (!window.confirm(`Delete ${name}?`)) return;

    const { error } = await supabase.storage
      .from('site-files')
      .remove([`${folder}/${name}`]);

    if (error) {
      setError(error.message);
    } else {
      setMessage('File deleted.');
      await loadFiles();
    }
  }

  return (
    <section style={{ color: '#eef3ff' }}>
      <button className="secondary" onClick={onBack}>
        ← Back to websites
      </button>

      <h2>File Manager</h2>
      <p style={{ color: '#9ba9c3' }}>
        Website: {site.name}
      </p>

      <div className="glass" style={{ padding: 18, borderRadius: 12 }}>
        <label style={{ display: 'block', marginBottom: 15 }}>
          <strong>Upload website files</strong>
          <p style={{ color: '#9ba9c3', fontSize: 12 }}>
            HTML, CSS, JavaScript, images and other files. Maximum 50 MB per file.
          </p>
          <input
            type="file"
            multiple
            disabled={uploading}
            onChange={uploadFiles}
          />
        </label>

        {uploading && <p>Uploading files...</p>}
        {loading && <p>Loading files...</p>}
        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
          <strong>Your files ({files.length})</strong>
          <button className="secondary" onClick={loadFiles}>
            Refresh
          </button>
        </div>

        {files.length === 0 && !loading && (
          <p style={{ color: '#9ba9c3', fontSize: 13 }}>
            No files uploaded yet.
          </p>
        )}

        {files.map(file => (
          <div
            key={file.name}
            className="site"
            style={{ display: 'flex', alignItems: 'center', gap: 10 }}
          >
            <span style={{ flex: 1, overflowWrap: 'anywhere' }}>
              {file.name}
            </span>

            <button
              className="secondary"
              onClick={() => downloadFile(file.name)}
            >
              Download
            </button>

            <button
              className="secondary"
              onClick={() => deleteFile(file.name)}
            >
              Delete
            </button>
          </div>
        ))}
      </div>
    </section>
  );
}
