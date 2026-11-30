
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

export default function FileManager({ site, session, onBack }) {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [publishing, setPublishing] = useState(false);
  const [message, setMessage] = useState('');
  const [error, setError] = useState('');
  const [publicUrl, setPublicUrl] = useState('');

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

      const { error } = await supabase.storage
        .from('site-files')
        .upload(`${folder}/${safeName}`, file, {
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
    setError('');

    try {
      const { data, error } = await supabase.storage
        .from('site-files')
        .createSignedUrl(`${folder}/${name}`, 300);

      if (error) throw error;

      const response = await fetch(data.signedUrl);

      if (!response.ok) {
        throw new Error('Download failed.');
      }

      const blob = await response.blob();
      const url = URL.createObjectURL(blob);
      const link = document.createElement('a');

      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 30000);
    } catch (err) {
      setError(err.message);
    }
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

  async function publishWebsite() {
    setPublishing(true);
    setError('');
    setMessage('');
    setPublicUrl('');

    try {
      let publishedCount = 0;

      async function copyFolder(sourcePath, destinationPath) {
        const { data, error } = await supabase.storage
          .from('site-files')
          .list(sourcePath, { limit: 1000 });

        if (error) throw error;

        for (const item of data || []) {
          const sourceName = `${sourcePath}/${item.name}`;
          const destinationName = `${destinationPath}/${item.name}`;

          if (!item.id) {
            await copyFolder(sourceName, destinationName);
            continue;
          }

          const { data: blob, error: downloadError } =
            await supabase.storage
              .from('site-files')
              .download(sourceName);

          if (downloadError) throw downloadError;

          const { error: uploadError } = await supabase.storage
            .from('published-sites')
            .upload(destinationName, blob, {
              upsert: true,
              contentType:
                item.metadata?.mimetype ||
                blob.type ||
                'application/octet-stream',
              cacheControl: '60'
            });

          if (uploadError) throw uploadError;

          publishedCount++;
        }
      }

      await copyFolder(folder, folder);

      if (publishedCount === 0) {
        throw new Error('No website files were found to publish.');
      }

      const { data: indexFile, error: indexError } =
        await supabase.storage
          .from('published-sites')
          .list(folder, { search: 'index.html' });

      if (indexError) throw indexError;

      if (!indexFile?.some(file => file.name === 'index.html')) {
        throw new Error(
          'index.html was not found in the main website folder.'
        );
      }

      const { data: urlData } = supabase.storage
        .from('published-sites')
        .getPublicUrl(`${folder}/index.html`);

      setPublicUrl(urlData.publicUrl);
      setMessage(
        `Website published successfully! ${publishedCount} files copied.`
      );
    } catch (err) {
      setError(err.message || 'Publishing failed.');
    }

    setPublishing(false);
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
            HTML, CSS, JavaScript, images and other files.
            Maximum 50 MB per file.
          </p>

          <input
            type="file"
            multiple
            disabled={uploading || publishing}
            onChange={uploadFiles}
          />
        </label>

        <button
          onClick={publishWebsite}
          disabled={publishing || uploading || loading}
        >
          {publishing ? 'Publishing...' : 'Publish Website'}
        </button>

        {uploading && <p>Uploading files...</p>}
        {publishing && <p>Copying files to public storage...</p>}
        {loading && <p>Loading files...</p>}

        {error && <p className="error">{error}</p>}
        {message && <p className="success">{message}</p>}

        {publicUrl && (
          <div style={{ margin: '15px 0', overflowWrap: 'anywhere' }}>
            <strong>Your public website:</strong>
            <p>
              <a
                href={publicUrl}
                target="_blank"
                rel="noopener noreferrer"
                style={{ color: '#66b5ff' }}
              >
                {publicUrl}
              </a>
            </p>
            <button
              className="secondary"
              onClick={() => navigator.clipboard.writeText(publicUrl)}
            >
              Copy website link
            </button>
          </div>
        )}

        <div style={{
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <strong>Your files ({files.length})</strong>

          <button
            className="secondary"
            onClick={loadFiles}
            disabled={loading}
          >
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
            style={{
              display: 'flex',
              alignItems: 'center',
              gap: 10,
              flexWrap: 'wrap'
            }}
          >
            <span style={{
              flex: 1,
              overflowWrap: 'anywhere'
            }}>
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
