import { Link } from 'react-router-dom';
import { FaLock } from 'react-icons/fa';

const AccessDenied = () => {
  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 via-gray-50 to-red-50">
      <div className="text-center">
        <div className="bg-white rounded-2xl shadow-lg p-1 inline-block mb-6">
          <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
            <div className="bg-white rounded-2xl p-8">
              <FaLock className="w-20 h-20 text-red-500 mx-auto mb-4" />
              <h1 className="text-3xl font-bold text-gray-900 mb-2">Access Denied</h1>
              <p className="text-gray-600 mb-6">
                You don't have permission to access this page.
              </p>
              <Link
                to="/dashboard"
                className="inline-flex items-center gap-2 px-6 py-3 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
              >
                Go to Dashboard
              </Link>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AccessDenied;
