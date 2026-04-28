import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { FaUsers, FaCheckCircle, FaExclamationCircle, FaCheck, FaTrophy, FaChartLine } from 'react-icons/fa';
import Layout from '../components/Layout';

const Dashboard = () => {
  const [youth, setYouth] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Real-time listeners
  useEffect(() => {
    try {
      const unsubYouth = onSnapshot(
        collection(db, 'youth_profiles'),
        (snapshot) => {
          const youthData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setYouth(youthData);
        },
        (error) => {
          console.error('Error fetching youth:', error);
          setError(error.message);
          setLoading(false);
        }
      );

      const unsubConcerns = onSnapshot(
        collection(db, 'concerns'),
        (snapshot) => {
          const concernsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
          setConcerns(concernsData);
          setLoading(false);
        },
        (error) => {
          console.error('Error fetching concerns:', error);
          setError(error.message);
          setLoading(false);
        }
      );

      return () => {
        unsubYouth();
        unsubConcerns();
      };
    } catch (error) {
      console.error('Error setting up listeners:', error);
      setError(error.message);
      setLoading(false);
    }
  }, []);

  if (error) {
    return (
      <Layout>
        <div className="bg-red-50 border border-red-200 rounded-lg p-6">
          <h2 className="text-red-800 font-semibold mb-2">Error Loading Dashboard</h2>
          <p className="text-red-600">{error}</p>
          <p className="text-sm text-red-500 mt-2">Please check your Firestore security rules.</p>
        </div>
      </Layout>
    );
  }

  // Memoized statistics
  const stats = useMemo(() => ({
    totalYouth: youth.length,
    eligibleVoters: youth.filter(y => y.voter_eligible).length,
    activeConcerns: concerns.filter(c => c.status !== 'Resolved').length,
    resolvedConcerns: concerns.filter(c => c.status === 'Resolved').length,
    voterPercentage: youth.length > 0 ? Math.round((youth.filter(y => y.voter_eligible).length / youth.length) * 100) : 0,
    resolutionRate: concerns.length > 0 ? Math.round((concerns.filter(c => c.status === 'Resolved').length / concerns.length) * 100) : 0
  }), [youth, concerns]);

  // Recent concerns for table
  const recentConcerns = useMemo(() => {
    return concerns
      .sort((a, b) => new Date(b.date_reported) - new Date(a.date_reported))
      .slice(0, 5);
  }, [concerns]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header with Live Indicator */}
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
              Dashboard
            </h1>
            <p className="text-gray-600 mt-1">Overview of SK Banus Youth Portal</p>
          </div>
          <div className="flex items-center gap-2 bg-white px-4 py-2 rounded-full shadow-md">
            <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></div>
            <span className="text-sm font-medium text-gray-700">Live Data</span>
          </div>
        </div>

        {/* Stats Cards with Gradient Borders */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
          {/* Total Youth Card */}
          <div className="bg-white rounded-2xl shadow-lg p-1 transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Total Youth</p>
                    <p className="text-4xl font-bold text-gray-900 mt-2">{stats.totalYouth}</p>
                    <p className="text-gray-500 text-xs mt-2">Registered members</p>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-red-600 rounded-xl flex items-center justify-center">
                    <FaUsers className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Eligible Voters Card */}
          <div className="bg-white rounded-2xl shadow-lg p-1 transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Eligible Voters</p>
                    <p className="text-4xl font-bold text-gray-900 mt-2">{stats.eligibleVoters}</p>
                    <p className="text-gray-500 text-xs mt-2">{stats.voterPercentage}% of total youth</p>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-red-600 rounded-xl flex items-center justify-center">
                    <FaCheckCircle className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Active Concerns Card */}
          <div className="bg-white rounded-2xl shadow-lg p-1 transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Active Concerns</p>
                    <p className="text-4xl font-bold text-gray-900 mt-2">{stats.activeConcerns}</p>
                    <p className="text-gray-500 text-xs mt-2">Needs attention</p>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-red-600 rounded-xl flex items-center justify-center">
                    <FaExclamationCircle className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Resolved Concerns Card */}
          <div className="bg-white rounded-2xl shadow-lg p-1 transform hover:scale-105 transition-transform duration-300">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-gray-600 text-sm font-medium">Resolved Concerns</p>
                    <p className="text-4xl font-bold text-gray-900 mt-2">{stats.resolvedConcerns}</p>
                    <p className="text-gray-500 text-xs mt-2">{stats.resolutionRate}% resolution rate</p>
                  </div>
                  <div className="w-16 h-16 bg-gradient-to-r from-blue-600 to-red-600 rounded-xl flex items-center justify-center">
                    <FaCheck className="w-8 h-8 text-white" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Progress Indicators */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
          {/* Voter Eligibility Progress */}
          <div className="bg-white rounded-2xl shadow-lg p-1">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-red-600 rounded-lg flex items-center justify-center">
                    <FaTrophy className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Voter Eligibility</h3>
                    <p className="text-sm text-gray-600">Percentage of eligible voters</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-bold text-gray-900">{stats.voterPercentage}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-blue-600 to-red-600 rounded-full transition-all duration-500"
                      style={{ width: `${stats.voterPercentage}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {stats.eligibleVoters} out of {stats.totalYouth} youth are eligible to vote
                  </p>
                </div>
              </div>
            </div>
          </div>

          {/* Concern Resolution Progress */}
          <div className="bg-white rounded-2xl shadow-lg p-1">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 bg-gradient-to-r from-blue-600 to-red-600 rounded-lg flex items-center justify-center">
                    <FaChartLine className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <h3 className="font-semibold text-gray-900">Resolution Rate</h3>
                    <p className="text-sm text-gray-600">Concerns successfully resolved</p>
                  </div>
                </div>
                <div className="space-y-2">
                  <div className="flex items-center justify-between text-sm">
                    <span className="text-gray-600">Progress</span>
                    <span className="font-bold text-gray-900">{stats.resolutionRate}%</span>
                  </div>
                  <div className="w-full bg-gray-200 rounded-full h-3 overflow-hidden">
                    <div 
                      className="h-full bg-gradient-to-r from-green-500 to-emerald-600 rounded-full transition-all duration-500"
                      style={{ width: `${stats.resolutionRate}%` }}
                    ></div>
                  </div>
                  <p className="text-xs text-gray-500 mt-2">
                    {stats.resolvedConcerns} out of {concerns.length} concerns resolved
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* Quick Actions */}
        <div className="bg-white rounded-2xl shadow-lg p-1">
          <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
            <div className="bg-white rounded-2xl p-6">
              <h3 className="text-lg font-semibold text-gray-900 mb-4">Quick Actions</h3>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <button className="border-2 border-transparent bg-gradient-to-r from-blue-600 to-red-600 bg-clip-padding rounded-xl p-[2px] transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                  <div className="bg-white rounded-xl p-4 text-left h-full">
                    <FaUsers className="w-6 h-6 text-blue-600 mb-2" />
                    <p className="font-semibold text-gray-900">Add Youth</p>
                    <p className="text-sm text-gray-600">Register new member</p>
                  </div>
                </button>
                <button className="border-2 border-transparent bg-gradient-to-r from-blue-600 to-red-600 bg-clip-padding rounded-xl p-[2px] transition-all duration-300 transform hover:scale-105 hover:shadow-md">
                  <div className="bg-white rounded-xl p-4 text-left h-full">
                    <FaChartLine className="w-6 h-6 text-purple-600 mb-2" />
                    <p className="font-semibold text-gray-900">View Reports</p>
                    <p className="text-sm text-gray-600">Analytics & insights</p>
                  </div>
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* Recent Concerns */}
        <div className="bg-white rounded-2xl shadow-lg p-1">
          <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
            <div className="bg-white rounded-2xl overflow-hidden">
              <div className="bg-gradient-to-r from-blue-600 to-red-600 px-6 py-4">
                <h2 className="text-lg font-semibold text-white">Recent Concerns</h2>
                <p className="text-sm text-white/80 mt-1">Latest 5 reported concerns</p>
              </div>
              <div className="p-6">
                {loading ? (
                  <div className="text-center py-12">
                    <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600 mx-auto"></div>
                    <p className="text-gray-600 mt-4">Loading data...</p>
                  </div>
                ) : recentConcerns.length === 0 ? (
                  <div className="py-12 text-center">
                    <FaCheckCircle className="w-16 h-16 text-gray-300 mx-auto mb-4" />
                    <p className="text-gray-500 font-medium">No concerns reported yet</p>
                    <p className="text-sm text-gray-400 mt-2">All clear! No active concerns at the moment.</p>
                  </div>
                ) : (
                  <div className="overflow-x-auto">
                    <table className="min-w-full divide-y divide-gray-200">
                      <thead className="bg-gradient-to-r from-blue-600 to-red-600">
                        <tr>
                          <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Youth Name</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Concern Type</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Priority</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Status</th>
                          <th className="px-6 py-3 text-left text-xs font-medium text-white uppercase tracking-wider">Date</th>
                        </tr>
                      </thead>
                      <tbody className="bg-white divide-y divide-gray-200">
                        {recentConcerns.map((concern) => (
                          <tr key={concern.id} className="hover:bg-gradient-to-r hover:from-blue-50 hover:to-red-50 transition-colors duration-200">
                            <td className="px-6 py-4 whitespace-nowrap text-sm font-medium text-gray-900">{concern.youth_name}</td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{concern.concern_type}</td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                concern.priority === 'High' ? 'bg-red-100 text-red-800' :
                                concern.priority === 'Medium' ? 'bg-yellow-100 text-yellow-800' :
                                'bg-green-100 text-green-800'
                              }`}>
                                {concern.priority}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap">
                              <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
                                concern.status === 'Resolved' ? 'bg-green-100 text-green-800' :
                                concern.status === 'In Progress' ? 'bg-blue-100 text-blue-800' :
                                'bg-gray-100 text-gray-800'
                              }`}>
                                {concern.status}
                              </span>
                            </td>
                            <td className="px-6 py-4 whitespace-nowrap text-sm text-gray-700">{concern.date_reported}</td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </Layout>
  );
};

export default Dashboard;
