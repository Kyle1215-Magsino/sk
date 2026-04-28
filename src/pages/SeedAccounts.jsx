import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { seedDefaultAccounts, getDefaultCredentials } from '../utils/seedAccounts';
import { FaUsers, FaCheckCircle, FaTimesCircle, FaSpinner } from 'react-icons/fa';
import toast from 'react-hot-toast';

const SeedAccounts = () => {
  const [loading, setLoading] = useState(false);
  const [results, setResults] = useState(null);
  const navigate = useNavigate();

  const credentials = getDefaultCredentials();

  const handleSeed = async () => {
    setLoading(true);
    try {
      const seedResults = await seedDefaultAccounts();
      setResults(seedResults);
      
      if (seedResults.success.length > 0) {
        toast.success(`Created ${seedResults.success.length} account(s) successfully!`);
      }
      if (seedResults.failed.length > 0) {
        toast.error(`${seedResults.failed.length} account(s) already exist or failed`);
      }
    } catch (error) {
      console.error('Seed error:', error);
      toast.error('Failed to create accounts');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-emerald-50 to-green-100 py-12 px-4">
      <div className="max-w-4xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8">
          <div className="inline-flex items-center justify-center w-16 h-16 bg-emerald-600 rounded-full mb-4">
            <FaUsers className="w-8 h-8 text-white" />
          </div>
          <h1 className="text-3xl font-bold text-gray-900">Seed Default Accounts</h1>
          <p className="text-gray-600 mt-2">Create default test accounts for SK Banus Youth Portal</p>
        </div>

        {/* Default Credentials Card */}
        <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
          <h2 className="text-xl font-semibold text-gray-900 mb-4">Default Accounts to Create</h2>
          <div className="space-y-4">
            {credentials.map((cred, index) => (
              <div key={index} className="border border-gray-200 rounded-lg p-4 hover:border-emerald-300 transition-colors">
                <div className="flex items-center justify-between mb-2">
                  <h3 className="font-semibold text-gray-900">{cred.name}</h3>
                  <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                    cred.role === 'admin' ? 'bg-purple-100 text-purple-800' :
                    cred.role === 'staff' ? 'bg-blue-100 text-blue-800' :
                    cred.role === 'officer' ? 'bg-green-100 text-green-800' :
                    'bg-gray-100 text-gray-800'
                  }`}>
                    {cred.role.toUpperCase()}
                  </span>
                </div>
                <div className="grid grid-cols-2 gap-2 text-sm">
                  <div>
                    <span className="text-gray-500">Email:</span>
                    <span className="ml-2 font-mono text-gray-900">{cred.email}</span>
                  </div>
                  <div>
                    <span className="text-gray-500">Password:</span>
                    <span className="ml-2 font-mono text-gray-900">{cred.password}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Seed Button */}
          <button
            onClick={handleSeed}
            disabled={loading}
            className="w-full mt-6 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
          >
            {loading ? (
              <>
                <FaSpinner className="animate-spin" />
                Creating Accounts...
              </>
            ) : (
              <>
                <FaUsers />
                Create Default Accounts
              </>
            )}
          </button>
        </div>

        {/* Results */}
        {results && (
          <div className="bg-white rounded-lg shadow-xl p-8 mb-6">
            <h2 className="text-xl font-semibold text-gray-900 mb-4">Results</h2>
            
            {results.success.length > 0 && (
              <div className="mb-4">
                <h3 className="text-green-700 font-semibold mb-2 flex items-center gap-2">
                  <FaCheckCircle /> Successfully Created ({results.success.length})
                </h3>
                <div className="space-y-2">
                  {results.success.map((acc, index) => (
                    <div key={index} className="bg-green-50 border border-green-200 rounded p-3">
                      <p className="text-sm">
                        <span className="font-semibold">{acc.name}</span>
                        <span className="text-gray-600"> ({acc.email})</span>
                        <span className="ml-2 px-2 py-0.5 bg-green-200 text-green-800 rounded text-xs">
                          {acc.role}
                        </span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {results.failed.length > 0 && (
              <div>
                <h3 className="text-red-700 font-semibold mb-2 flex items-center gap-2">
                  <FaTimesCircle /> Failed or Already Exist ({results.failed.length})
                </h3>
                <div className="space-y-2">
                  {results.failed.map((acc, index) => (
                    <div key={index} className="bg-red-50 border border-red-200 rounded p-3">
                      <p className="text-sm">
                        <span className="font-semibold">{acc.email}</span>
                        <span className="text-gray-600"> - {acc.error}</span>
                      </p>
                    </div>
                  ))}
                </div>
              </div>
            )}
          </div>
        )}

        {/* Navigation Buttons */}
        <div className="flex gap-4">
          <button
            onClick={() => navigate('/')}
            className="flex-1 py-3 border-2 border-emerald-600 text-emerald-600 rounded-lg hover:bg-emerald-50 transition-colors font-semibold"
          >
            Back to Home
          </button>
          {results && results.success.length > 0 && (
            <button
              onClick={() => navigate('/')}
              className="flex-1 py-3 bg-emerald-600 text-white rounded-lg hover:bg-emerald-700 transition-colors font-semibold"
            >
              Go to Login
            </button>
          )}
        </div>

        {/* Instructions */}
        <div className="mt-8 bg-blue-50 border border-blue-200 rounded-lg p-6">
          <h3 className="font-semibold text-blue-900 mb-2">📝 Instructions</h3>
          <ol className="list-decimal list-inside space-y-2 text-sm text-blue-800">
            <li>Click "Create Default Accounts" button above</li>
            <li>Wait for the accounts to be created</li>
            <li>Use any of the credentials above to login</li>
            <li>Recommended: Login with <code className="bg-blue-100 px-2 py-0.5 rounded">admin@skbanus.com</code> for full access</li>
          </ol>
        </div>
      </div>
    </div>
  );
};

export default SeedAccounts;
