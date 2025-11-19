import { useState, useEffect } from 'react';
import axios from 'axios';
import StatsCards from './StatsCards';
import RecordCard from './RecordCard';
import LoadingSpinner from './LoadingSpinner';

export default function Dashboard() {
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(false);
  const [processing, setProcessing] = useState(false);
  const [error, setError] = useState(null);
  const [stats, setStats] = useState({
    total: 0,
    pending: 0,
    processing: 0,
    ready: 0,
    error: 0,
  });

  // Fetch records from Airtable
  const fetchRecords = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await axios.get('/api/airtable/fetch-all');
      if (response.data.success) {
        setRecords(response.data.records || []);
        updateStats(response.data.records || []);
      } else {
        setError(response.data.error || 'Failed to fetch records');
      }
    } catch (error) {
      console.error('Error fetching records:', error);
      const errorMessage = error.response?.data?.error || error.message || 'Failed to fetch records. Check console for details.';
      setError(errorMessage);
    } finally {
      setLoading(false);
    }
  };

  // Update statistics
  const updateStats = (recordsData) => {
    const newStats = {
      total: recordsData.length,
      // Count empty status as pending (for records without Status field)
      pending: recordsData.filter(r => r.status === 'Pending' || r.status === '' || !r.status).length,
      processing: recordsData.filter(r => r.status === 'Processing').length,
      ready: recordsData.filter(r => r.status === 'Ready for Review').length,
      error: recordsData.filter(r => r.status === 'Error').length,
    };
    setStats(newStats);
  };

  // Trigger automation for all pending records
  const runAutomation = async () => {
    if (!confirm('Start processing all pending records?')) return;

    try {
      setProcessing(true);
      const response = await axios.post('/api/automation/run');
      
      if (response.data.success) {
        alert(
          `Automation completed!\n` +
          `Processed: ${response.data.processed}\n` +
          `Successful: ${response.data.successful}\n` +
          `Errors: ${response.data.errors}`
        );
        // Refresh records after a short delay
        setTimeout(() => {
          fetchRecords();
        }, 2000);
      } else {
        alert(`Error: ${response.data.error || 'Unknown error'}`);
      }
    } catch (error) {
      console.error('Error running automation:', error);
      alert('Failed to run automation. Check console for details.');
    } finally {
      setProcessing(false);
    }
  };

  // Trigger automation for a single record
  const runSingleAutomation = async (recordId) => {
    if (!confirm('Process this single record?')) return;

    try {
      // Update the record's processing state in UI
      setRecords(prevRecords =>
        prevRecords.map(r =>
          r.id === recordId ? { ...r, status: 'Processing' } : r
        )
      );

      const response = await axios.post('/api/automation/run-single', {
        recordId,
      });
      
      if (response.data.success) {
        alert(
          `Record processed successfully!\n` +
          `Design ID: ${response.data.designId}\n` +
          `Export URL: ${response.data.exportLink}`
        );
        // Refresh records after a short delay
        setTimeout(() => {
          fetchRecords();
        }, 2000);
      } else {
        alert(`Error: ${response.data.error || 'Unknown error'}`);
        // Refresh to get updated status
        setTimeout(() => {
          fetchRecords();
        }, 1000);
      }
    } catch (error) {
      console.error('Error running single automation:', error);
      alert(`Failed to process record: ${error.response?.data?.error || error.message}`);
      // Refresh to get updated status
      setTimeout(() => {
        fetchRecords();
      }, 1000);
    }
  };

  // Initial fetch
  useEffect(() => {
    fetchRecords();
    // Auto-refresh every 30 seconds
    const interval = setInterval(fetchRecords, 30000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <header className="bg-white shadow-sm border-b">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-gray-900">Canva-Airtable Automation</h1>
              <p className="text-sm text-gray-600 mt-1">Automated design generation dashboard</p>
            </div>
            <button
              onClick={runAutomation}
              disabled={processing || (stats.pending === 0 && stats.total === 0)}
              className="btn btn-primary disabled:opacity-50 disabled:cursor-not-allowed"
              title={stats.pending === 0 && stats.total > 0 ? "No pending records. Add Status field and set records to 'Pending'." : ""}
            >
              {processing ? (
                <span className="flex items-center">
                  <svg className="animate-spin -ml-1 mr-3 h-5 w-5 text-white" xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24">
                    <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4"></circle>
                    <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"></path>
                  </svg>
                  Processing...
                </span>
              ) : stats.pending > 0 ? (
                `Run Automation (${stats.pending} pending)`
              ) : stats.total > 0 ? (
                <span className="flex items-center gap-2">
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
                  </svg>
                  No Pending Records
                </span>
              ) : (
                "No Records Found"
              )}
            </button>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* Error Message */}
        {error && (
          <div className="bg-red-50 border-l-4 border-red-500 p-4 mb-6 rounded">
            <div className="flex">
              <div className="flex-shrink-0">
                <svg className="h-5 w-5 text-red-400" viewBox="0 0 20 20" fill="currentColor">
                  <path fillRule="evenodd" d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z" clipRule="evenodd" />
                </svg>
              </div>
              <div className="ml-3 flex-1">
                <h3 className="text-sm font-medium text-red-800">Error Loading Records</h3>
                <div className="mt-2 text-sm text-red-700 whitespace-pre-line">
                  {error}
                </div>
                <div className="mt-4">
                  <a
                    href="/TROUBLESHOOTING.md"
                    target="_blank"
                    className="text-sm font-medium text-red-800 underline hover:text-red-900"
                  >
                    View Troubleshooting Guide →
                  </a>
                </div>
              </div>
              <div className="ml-auto pl-3">
                <button
                  onClick={() => setError(null)}
                  className="text-red-400 hover:text-red-600"
                >
                  <svg className="h-5 w-5" viewBox="0 0 20 20" fill="currentColor">
                    <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
                  </svg>
                </button>
              </div>
            </div>
          </div>
        )}

        {/* Statistics Cards */}
        <StatsCards stats={stats} />

        {/* Records Grid */}
        <div>
          <div className="flex items-center justify-between mb-4">
            <h2 className="text-xl font-semibold text-gray-900">Records</h2>
            <button
              onClick={fetchRecords}
              disabled={loading}
              className="btn btn-secondary text-sm flex items-center gap-2"
            >
              {loading ? (
                <>
                  <LoadingSpinner size="sm" />
                  Refreshing...
                </>
              ) : (
                <>
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 4v5h.582m15.356 2A8.001 8.001 0 004.582 9m0 0H9m11 11v-5h-.581m0 0a8.003 8.003 0 01-15.357-2m15.357 2H15" />
                  </svg>
                  Refresh
                </>
              )}
            </button>
          </div>

          {loading && records.length === 0 ? (
            <div className="card text-center py-12">
              <LoadingSpinner size="lg" className="mx-auto mb-4" />
              <p className="text-gray-600">Loading records...</p>
            </div>
          ) : records.length === 0 ? (
            <div className="card text-center py-12 text-gray-500">
              <svg className="w-16 h-16 mx-auto mb-4 text-gray-300" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
              </svg>
              <p className="text-lg font-medium">No records found</p>
              <p className="text-sm mt-2">Records from Airtable will appear here.</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 auto-rows-fr">
              {records.map((record) => (
                <RecordCard
                  key={record.id}
                  record={record}
                  onRefresh={fetchRecords}
                  onRunAutomation={runSingleAutomation}
                />
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

