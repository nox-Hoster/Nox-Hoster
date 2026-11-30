
import React, { useEffect, useState } from 'react';
import { supabase } from './supabase';

function getContentType(filename) {
  const ext = filename.split('.').pop().toLowerCase();

  const types = {
    html: 'text/html',
    htm: 'text/html',
    css: 'text/css',
    js: 'text/javascript',
    mjs: 'text/javascript',
    json: 'application/json',
    txt: 'text/plain',
    xml: 'application/xml',
    svg: 'image/svg+xml',
    png: 'image/png',
    jpg: 'image/jpeg',
    jpeg: 'image/jpeg',
    gif: 'image/gif',
    webp: 'image/webp',
    ico: 'image/x-icon',
    pdf: 'application/pdf',
    mp4: 'video/mp4',
    mp3: 'audio/mpeg',
    woff: 'font/woff',
    woff2: 'font/woff2',
    ttf: 'font/ttf'
  };

  return types[ext] || 'application/octet-stream';
}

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

    try {
      const { data, error } = await supabase.storage
        .from('site-files')
        .list(folder, {
          limit: 1000,
          sortBy: { column: 'name', order: 'asc' }
        });

      if (error) throw error;

      setFiles(data || []);
    } catch (err) {
      setError(err.message || 'Could not load files.');
    } finally {
      setLoading(false);
    }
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

    try {
      for (const file of selected) {
        if (file.size > 50 * 1024 * 1024) {
          throw new Error(`${file.name} is larger than 50 MB.`);
        }

        const safeName = file.name.replace(/[\\/]/g, '_');

        const { error } = await supabase.storage
          .from('site-files')
          .upload(`${folder}/${safeName}`, file, {
            upsert: true,
            contentType: getContentType(safeName),
            cacheControl: '60'
          });

        if (error) throw new Error(`${file.name}: ${error.message}`);
      }

      setMessage('Files uploaded successfully.');
      await loadFiles();
    } catch (err) {
      setError(err.message || 'Upload failed.');
    } finally {
      event.target.value = '';
      setUploading(false);
    }
  }

  async function downloadFile(name) {
    setError('');

    try {
      const { data, error } = await supabase.storage
        .from('site-files')
        .download(`${folder}/${name}`);

      if (error) throw error;

      const url = URL.createObjectURL(data);
      const link = document.createElement('a');

      link.href = url;
      link.download = name;
      document.body.appendChild(link);
      link.click();
      link.remove();

      setTimeout(() => URL.revokeObjectURL(url), 1000);
    } catch (err) {
      setError(err.message || 'Download failed.');
    }
  }

  async function deleteFile(name) {
    if (!window.confirm(`Delete ${name}?`)) return;

    setError('');
    setMessage('');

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

          // Recursively copy folders.
          if (!item.id) {
            await copyFolder(sourceName, destinationName);
            continue;
          }

          const { data: originalBlob, error: downloadError } =
            await supabase.storage
              .from('site-files')
              .download(sourceName);

          if (downloadError) {
            throw new Error(
              `Could not download ${item.name}: ${downloadError.message}`
            );
          }

          // Force the correct content type, even if the original
          // uploaded file was incorrectly saved as text/plain.
          const contentType = getContentType(item.name);
          const correctedBlob = new Blob([originalBlob], {
            type: contentType
          });

          const { error: uploadError } = await supabase.storage
            .from('published-sites')
            .upload(destinationName, correctedBlob, {
              upsert: true,
              contentType: contentType,
              cacheControl: '60'
            });

          if (uploadError) {
            throw new Error(
              `Could not publish ${item.name}: ${uploadError.message}`
            );
          }

          publishedCount++;
        }
      }

      await copyFolder(folder, folder);

      if (publishedCount === 0) {
        throw new Error('No website files were found to publish.');
      }

      const { data: indexFiles, error: indexError } =
        await supabase.storage
          .from('published-sites')
          .list(folder, {
            limit: 1000,
            search: 'index.html'
          });

      if (indexError) throw indexError;

      if (!indexFiles?.some(file => file.name === 'index.html')) {
        throw new Error(
          'index.html was not found in your main website folder.'
        );
      }

      const { data: urlData } = supabase.storage
        .from('published-sites')
        .getPublicUrl(`${folder}/index.html`);

      if (!urlData?.publicUrl) {
        throw new Error('Could not generate the public website URL.');
      }

      setPublicUrl(urlData.publicUrl);
      setMessage(
        `Website published successfully! ${publishedCount} files copied.`
      );
    } catch (err) {
      setError(err.message || 'Publishing failed.');
    } finally {
      setPublishing(false);
    }
  }

  return (
    <div style={styles.page}>
      <div style={styles.header}>
        <button style={styles.backButton} onClick={onBack}>
          ← Back
        </button>

        <h2>File Manager</h2>
        <p style={styles.muted}>{site.name}</p>
      </div>

      <div style={styles.actions}>
        <label style={styles.uploadButton}>
          {uploading ? 'Uploading...' : '+ Upload Files'}
          <input
            type="file"
            multiple
            disabled={uploading}
            onChange={uploadFiles}
            style={{ display: 'none' }}
          />
        </label>

        <button
          style={styles.refreshButton}
          onClick={loadFiles}
          disabled={loading}
        >
          {loading ? 'Loading...' : '↻ Refresh'}
        </button>

        <button
          style={styles.publishButton}
          onClick={publishWebsite}
          disabled={publishing || uploading}
        >
          {publishing ? 'Publishing...' : 'Publish Website'}
        </button>
      </div>

      {message && <div style={styles.success}>{message}</div>}
      {error && <div style={styles.error}>{error}</div>}

      {publicUrl && (
        <div style={styles.publicBox}>
          <strong>Your website URL</strong>

          <a
            href={publicUrl}
            target="_blank"
            rel="noreferrer"
            style={styles.publicLink}
          >
            Open Published Website
          </a>

          <button
            style={styles.copyButton}
            onClick={async () => {
              try {
                await navigator.clipboard.writeText(publicUrl);
                setMessage('Website URL copied.');
              } catch {
                setError('Could not copy URL. Please copy it manually.');
              }
            }}
          >
            Copy Website URL
          </button>

          <p style={styles.urlText}>{publicUrl}</p>
        </div>
      )}

      <div style={styles.fileBox}>
        <h3>Your Website Files</h3>

        {loading ? (
          <p>Loading files...</p>
        ) : files.length === 0 ? (
          <p>No files uploaded yet.</p>
        ) : (
          files.map(file => (
            <div key={file.name} style={styles.fileRow}>
              <span style={styles.fileName}>
                📄 {file.name}
              </span>

              <div style={styles.fileActions}>
                <button
                  style={styles.downloadButton}
                  onClick={() => downloadFile(file.name)}
                >
                  Download
                </button>

                <button
                  style={styles.deleteButton}
                  onClick={() => deleteFile(file.name)}
                >
                  Delete
                </button>
              </div>
            </div>
          ))
        )}
      </div>

      <p style={styles.note}>
        NOXHOSTER currently publishes static websites using HTML, CSS,
        JavaScript and other static files. Keep index.html in the main
        website folder.
      </p>
    </div>
  );
}

const styles = {
  page: {
    minHeight: '100vh',
    padding: '20px',
    background: '#0b1120',
    color: '#f8fafc',
    fontFamily: 'Arial, sans-serif',
    boxSizing: 'border-box'
  },
  header: {
    marginBottom: '24px'
  },
  backButton: {
    padding: '10px 16px',
    background: '#25324a',
    color: 'white',
    border: 0,
    borderRadius: '8px',
    cursor: 'pointer'
  },
  muted: {
    color: '#94a3b8'
  },
  actions: {
    display: 'flex',
    flexWrap: 'wrap',
    gap: '10px',
    marginBottom: '20px'
  },
  uploadButton: {
    padding: '12px 16px',
    background: '#2563eb',
    color: 'white',
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  refreshButton: {
    padding: '12px 16px',
    background: '#334155',
    color: 'white',
    border: 0,
    borderRadius: '8px',
    cursor: 'pointer'
  },
  publishButton: {
    padding: '12px 16px',
    background: '#059669',
    color: 'white',
    border: 0,
    borderRadius: '8px',
    cursor: 'pointer',
    fontWeight: 'bold'
  },
  success: {
    padding: '12px',
    marginBottom: '12px',
    background: '#064e3b',
    color: '#a7f3d0',
    borderRadius: '8px',
    overflowWrap: 'anywhere'
  },
  error: {
    padding: '12px',
    marginBottom: '12px',
    background: '#7f1d1d',
    color: '#fecaca',
    borderRadius: '8px',
    overflowWrap: 'anywhere'
  },
  publicBox: {
    padding: '16px',
    marginBottom: '20px',
    background: '#172554',
    borderRadius: '10px',
    overflowWrap: 'anywhere'
  },
  publicLink: {
    display: 'block',
    margin: '12px 0',
    color: '#93c5fd',
    fontWeight: 'bold'
  },
  copyButton: {
    padding: '10px 14px',
    background: '#2563eb',
    color: 'white',
    border: 0,
    borderRadius: '7px',
    cursor: 'pointer'
  },
  urlText: {
    fontSize: '12px',
    color: '#bfdbfe',
    overflowWrap: 'anywhere'
  },
  fileBox: {
    padding: '16px',
    background: '#172033',
    borderRadius: '10px'
  },
  fileRow: {
    display: 'flex',
    flexWrap: 'wrap',
    justifyContent: 'space-between',
    alignItems: 'center',
    gap: '10px',
    padding: '12px 0',
    borderBottom: '1px solid #334155'
  },
  fileName: {
    overflowWrap: 'anywhere'
  },
  fileActions: {
    display: 'flex',
    gap: '8px'
  },
  downloadButton: {
    padding: '8px 10px',
    background: '#2563eb',
    color: 'white',
    border: 0,
    borderRadius: '6px',
    cursor: 'pointer'
  },
  deleteButton: {
    padding: '8px 10px',
    background: '#991b1b',
    color: 'white',
    border: 0,
    borderRadius: '6px',
    cursor: 'pointer'
  },
  note: {
    marginTop: '20px',
    color: '#94a3b8',
    fontSize: '13px',
    lineHeight: 1.5
  }
};
