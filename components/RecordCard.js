import { useState } from 'react';
import RecordDetails from './RecordDetails';

export default function RecordCard({ record, onRefresh, onRunAutomation }) {
  const [showDetails, setShowDetails] = useState(false);
  const getStatusColor = (status) => {
    switch (status) {
      case 'Pending':
        return 'status-pending';
      case 'Processing':
        return 'status-processing';
      case 'Ready for Review':
        return 'status-ready';
      case 'Error':
        return 'status-error';
      default:
        return 'bg-gray-100 text-gray-800';
    }
  };

  return (
    <>
      <div className="card hover:shadow-lg transition-shadow flex flex-col h-full">
      <div className="flex-1">
        {/* Status Badge - Top Right */}
        <div className="flex items-start justify-between mb-3">
          <div className="flex-1 min-w-0">
            <h3 className="text-lg font-semibold text-gray-900 break-words line-clamp-2 mb-2">
              {record.title || '(No title)'}
            </h3>
          </div>
          <span className={`status-badge ${getStatusColor(record.status)} flex-shrink-0 ml-2`}>
            {record.status || 'Pending'}
          </span>
        </div>
        
        {/* Caption */}
        {record.caption && (
          <p className="text-sm text-gray-600 mb-3 line-clamp-3 break-words">
            {record.caption}
          </p>
        )}

        {/* Image */}
        {record.imageUrl && (
          <div className="mb-3">
            <img
              src={record.imageUrl}
              alt={record.title || 'Record image'}
              className="w-full h-40 object-cover rounded"
              onError={(e) => {
                e.target.style.display = 'none';
              }}
            />
          </div>
        )}

        {/* Brand and Color Info */}
        <div className="space-y-2 text-sm">
          <div>
            <span className="text-gray-500 font-medium">Brand:</span>
            <span className="ml-2 text-gray-900">{record.brandName || '-'}</span>
          </div>
          {record.dominantColor && (
            <div>
              <span className="text-gray-500 font-medium">Color:</span>
              <span className="ml-2 flex items-center gap-2">
                <span
                  className="inline-block w-4 h-4 rounded border border-gray-300"
                  style={{ backgroundColor: record.dominantColor }}
                ></span>
                <span className="text-gray-900 text-xs">{record.dominantColor}</span>
              </span>
            </div>
          )}
        </div>
      </div>

      {/* Footer - Always at bottom */}
      <div className="mt-4 flex items-center gap-2 pt-4 border-t">
        <button
          onClick={() => setShowDetails(true)}
          className="btn btn-secondary text-xs flex-shrink-0"
          title="View all details"
        >
          Details
        </button>
        {record.exportUrl ? (
          <a
            href={record.exportUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="btn btn-primary text-sm flex-1 text-center"
          >
            View Design
          </a>
        ) : (
          <>
            {onRunAutomation && (
              (record.status === 'Pending' || record.status === '') ? (
                <button
                  onClick={() => onRunAutomation(record.id)}
                  className="btn btn-primary text-sm flex-1"
                  title="Process this record"
                >
                  Run Automation
                </button>
              ) : record.status === 'Error' ? (
                <button
                  onClick={() => onRunAutomation(record.id)}
                  className="btn btn-primary text-sm flex-1 bg-orange-600 hover:bg-orange-700"
                  title="Retry automation for this record"
                >
                  <span className="flex items-center justify-center gap-2">
                    <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                    </svg>
                    Retry Automation
                  </span>
                </button>
              ) : (
                <span className="text-sm text-gray-400 flex-1">No export yet</span>
              )
            )}
            {!onRunAutomation && (
              <span className="text-sm text-gray-400 flex-1">No export yet</span>
            )}
          </>
        )}
      </div>
      </div>

      {/* Details Modal */}
      {showDetails && (
        <RecordDetails
          record={record}
          onClose={() => setShowDetails(false)}
        />
      )}
    </>
  );
}

