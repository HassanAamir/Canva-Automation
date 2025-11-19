import { useState } from 'react';

export default function RecordDetails({ record, onClose }) {
  const [showRaw, setShowRaw] = useState(false);

  if (!record) return null;

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50 p-4">
      <div className="bg-white rounded-lg shadow-xl max-w-4xl w-full max-h-[90vh] overflow-y-auto">
        <div className="sticky top-0 bg-white border-b px-6 py-4 flex items-center justify-between">
          <h2 className="text-2xl font-bold text-gray-900">Record Details</h2>
          <button
            onClick={onClose}
            className="text-gray-400 hover:text-gray-600"
          >
            <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </button>
        </div>

        <div className="p-6">
          {/* Main Fields */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
            <div>
              <label className="text-sm font-medium text-gray-500">Title</label>
              <p className="mt-1 text-gray-900">{record.title || '-'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Brand Name</label>
              <p className="mt-1 text-gray-900">{record.brandName || '-'}</p>
            </div>
            <div className="md:col-span-2">
              <label className="text-sm font-medium text-gray-500">Caption</label>
              <p className="mt-1 text-gray-900">{record.caption || '-'}</p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Image URL</label>
              <p className="mt-1 text-gray-900 break-all text-sm">
                {record.imageUrl ? (
                  <a href={record.imageUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline">
                    {record.imageUrl}
                  </a>
                ) : '-'}
              </p>
            </div>
            <div>
              <label className="text-sm font-medium text-gray-500">Status</label>
              <p className="mt-1">
                <span className={`status-badge ${
                  record.status === 'Pending' ? 'status-pending' :
                  record.status === 'Processing' ? 'status-processing' :
                  record.status === 'Ready for Review' ? 'status-ready' :
                  record.status === 'Error' ? 'status-error' :
                  'bg-gray-100 text-gray-800'
                }`}>
                  {record.status || 'Pending'}
                </span>
              </p>
            </div>
            {record.exportUrl && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-500">Export URL</label>
                <p className="mt-1">
                  <a href={record.exportUrl} target="_blank" rel="noopener noreferrer" className="text-primary-600 hover:underline break-all text-sm">
                    {record.exportUrl}
                  </a>
                </p>
              </div>
            )}
            {record.dominantColor && (
              <div>
                <label className="text-sm font-medium text-gray-500">Dominant Color</label>
                <p className="mt-1 flex items-center gap-2">
                  <span
                    className="inline-block w-6 h-6 rounded border border-gray-300"
                    style={{ backgroundColor: record.dominantColor }}
                  ></span>
                  <span className="text-gray-900">{record.dominantColor}</span>
                </p>
              </div>
            )}
            {record.keywords && (
              <div>
                <label className="text-sm font-medium text-gray-500">Keywords</label>
                <p className="mt-1 text-gray-900">{record.keywords}</p>
              </div>
            )}
            {record.status === 'Error' && record.rawFields && record.rawFields['Error Message'] && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-red-600">Error Message</label>
                <div className="mt-1 p-3 bg-red-50 border border-red-200 rounded text-sm text-red-800 whitespace-pre-wrap break-words">
                  {record.rawFields['Error Message']}
                </div>
                {record.rawFields['Error Message'].includes('CANVA_API_KEY') && (
                  <div className="mt-2 p-3 bg-blue-50 border border-blue-200 rounded text-sm">
                    <p className="font-medium text-blue-900 mb-1">Quick Fix:</p>
                    <p className="text-blue-800">
                      1. Get an access token from{' '}
                      <a href="https://www.canva.dev/" target="_blank" rel="noopener noreferrer" className="underline font-medium">
                        Canva Developer Portal
                      </a>
                    </p>
                    <p className="text-blue-800">
                      2. Add it to your <code className="bg-blue-100 px-1 rounded">.env</code> file as <code className="bg-blue-100 px-1 rounded">CANVA_API_KEY=your_token</code>
                    </p>
                    <p className="text-blue-800">
                      3. Restart the server and click "Retry Automation"
                    </p>
                    <p className="text-blue-800 mt-2">
                      See <code className="bg-blue-100 px-1 rounded">QUICK_FIX_CANVA_AUTH.md</code> for detailed instructions.
                    </p>
                  </div>
                )}
              </div>
            )}
            {record.templateReference && (
              <div className="md:col-span-2">
                <label className="text-sm font-medium text-gray-500">Template Reference</label>
                <p className="mt-1 text-gray-900 break-all text-sm">{record.templateReference}</p>
              </div>
            )}
            {record.lastUpdated && (
              <div>
                <label className="text-sm font-medium text-gray-500">Last Updated</label>
                <p className="mt-1 text-gray-900">{record.lastUpdated}</p>
              </div>
            )}
          </div>

          {/* Image Preview */}
          {record.imageUrl && (
            <div className="mb-6">
              <label className="text-sm font-medium text-gray-500 mb-2 block">Image Preview</label>
              <img
                src={record.imageUrl}
                alt={record.title}
                className="w-full max-w-md h-auto rounded border"
                onError={(e) => {
                  e.target.style.display = 'none';
                  e.target.nextSibling.style.display = 'block';
                }}
              />
              <p className="text-sm text-gray-500 mt-2" style={{ display: 'none' }}>
                Image failed to load. Check the URL.
              </p>
            </div>
          )}

          {/* Raw Fields Toggle */}
          {record.rawFields && (
            <div className="border-t pt-6">
              <button
                onClick={() => setShowRaw(!showRaw)}
                className="btn btn-secondary text-sm mb-4"
              >
                {showRaw ? 'Hide' : 'Show'} All Fields (Raw Data)
              </button>

              {showRaw && (
                <div className="bg-gray-50 rounded p-4 overflow-auto">
                  <pre className="text-xs text-gray-700 whitespace-pre-wrap">
                    {JSON.stringify(record.rawFields, null, 2)}
                  </pre>
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

