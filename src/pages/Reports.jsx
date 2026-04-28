import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { BarChart, Bar, PieChart, Pie, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, Legend, ResponsiveContainer, Cell } from 'recharts';
import { FaDownload } from 'react-icons/fa';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

const COLORS = ['#2563eb', '#3b82f6', '#60a5fa', '#93c5fd', '#dc2626', '#ef4444', '#f87171'];

const Reports = () => {
  const [youth, setYouth] = useState([]);
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubYouth = onSnapshot(collection(db, 'youth_profiles'), (snapshot) => {
      const youthData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setYouth(youthData);
    });

    const unsubConcerns = onSnapshot(collection(db, 'concerns'), (snapshot) => {
      const concernsData = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() }));
      setConcerns(concernsData);
      setLoading(false);
    });

    return () => {
      unsubYouth();
      unsubConcerns();
    };
  }, []);

  // Youth by street data
  const youthByStreet = useMemo(() => {
    const streetCounts = {};
    youth.forEach(y => {
      streetCounts[y.street] = (streetCounts[y.street] || 0) + 1;
    });
    return Object.entries(streetCounts).map(([street, count]) => ({
      street,
      count
    }));
  }, [youth]);

  // Age distribution data
  const ageDistribution = useMemo(() => {
    const ageGroups = {
      '15-18': 0,
      '19-22': 0,
      '23-26': 0,
      '27-30': 0,
      'Other': 0
    };
    youth.forEach(y => {
      const age = y.age;
      if (age >= 15 && age <= 18) ageGroups['15-18']++;
      else if (age >= 19 && age <= 22) ageGroups['19-22']++;
      else if (age >= 23 && age <= 26) ageGroups['23-26']++;
      else if (age >= 27 && age <= 30) ageGroups['27-30']++;
      else ageGroups['Other']++;
    });
    return Object.entries(ageGroups).map(([range, count]) => ({
      range,
      count
    }));
  }, [youth]);

  // Voter eligibility data
  const voterEligibility = useMemo(() => {
    const eligible = youth.filter(y => y.voter_eligible).length;
    const notEligible = youth.length - eligible;
    return [
      { name: 'Eligible', value: eligible },
      { name: 'Not Eligible', value: notEligible }
    ];
  }, [youth]);

  // Concerns by type data
  const concernsByType = useMemo(() => {
    const typeCounts = {};
    concerns.forEach(c => {
      typeCounts[c.concern_type] = (typeCounts[c.concern_type] || 0) + 1;
    });
    return Object.entries(typeCounts).map(([type, count]) => ({
      type,
      count
    }));
  }, [concerns]);

  // Monthly concern trends
  const monthlyConcerns = useMemo(() => {
    const monthCounts = {};
    concerns.forEach(c => {
      const month = c.date_reported?.substring(0, 7) || 'Unknown';
      monthCounts[month] = (monthCounts[month] || 0) + 1;
    });
    return Object.entries(monthCounts)
      .sort(([a], [b]) => a.localeCompare(b))
      .map(([month, count]) => ({
        month,
        count
      }));
  }, [concerns]);

  // Export to CSV
  const exportToCSV = (data, filename) => {
    if (data.length === 0) {
      toast.error('No data to export');
      return;
    }

    const headers = Object.keys(data[0]);
    const csvContent = [
      headers.join(','),
      ...data.map(row => headers.map(header => row[header]).join(','))
    ].join('\n');

    const blob = new Blob([csvContent], { type: 'text/csv' });
    const url = window.URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `${filename}_${new Date().toISOString().split('T')[0]}.csv`;
    a.click();
    window.URL.revokeObjectURL(url);
    toast.success('Report exported successfully');
  };

  return (
    <Layout>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
              Reports & Analytics
            </h1>
            <p className="text-gray-600 mt-1">Visual insights and data exports</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => exportToCSV(youth, 'youth_profiles')}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <FaDownload /> Export Youth
            </button>
            <button
              onClick={() => exportToCSV(concerns, 'concerns')}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-all shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <FaDownload /> Export Concerns
            </button>
          </div>
        </div>

        {loading ? (
          <div className="bg-white rounded-2xl shadow-lg p-1">
            <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
              <div className="bg-white rounded-2xl">
                <div className="flex justify-center items-center py-12">
                  <div className="animate-spin rounded-full h-12 w-12 border-4 border-gray-200 border-t-blue-600"></div>
                </div>
              </div>
            </div>
          </div>
        ) : (
          <div className="space-y-6">
            {/* Youth by Street */}
            <div className="bg-white rounded-2xl shadow-lg p-1">
              <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
                <div className="bg-white rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Youth by Street</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={youthByStreet}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="street" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: '2px solid #3b82f6',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="count" fill="url(#colorGradient)" name="Number of Youth" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" />
                          <stop offset="100%" stopColor="#dc2626" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Age Distribution and Voter Eligibility */}
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <div className="bg-white rounded-2xl shadow-lg p-1">
                <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
                  <div className="bg-white rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Age Distribution</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={ageDistribution}
                          dataKey="count"
                          nameKey="range"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          {ageDistribution.map((entry, index) => (
                            <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                          ))}
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '2px solid #3b82f6',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-lg p-1">
                <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
                  <div className="bg-white rounded-2xl p-6">
                    <h2 className="text-lg font-semibold text-gray-900 mb-4">Voter Eligibility</h2>
                    <ResponsiveContainer width="100%" height={300}>
                      <PieChart>
                        <Pie
                          data={voterEligibility}
                          dataKey="value"
                          nameKey="name"
                          cx="50%"
                          cy="50%"
                          outerRadius={100}
                          label
                        >
                          <Cell fill="#10b981" />
                          <Cell fill="#6b7280" />
                        </Pie>
                        <Tooltip 
                          contentStyle={{ 
                            backgroundColor: 'white', 
                            border: '2px solid #3b82f6',
                            borderRadius: '8px'
                          }}
                        />
                        <Legend />
                      </PieChart>
                    </ResponsiveContainer>
                  </div>
                </div>
              </div>
            </div>

            {/* Concerns by Type */}
            <div className="bg-white rounded-2xl shadow-lg p-1">
              <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
                <div className="bg-white rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Concerns by Type</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <BarChart data={concernsByType}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="type" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: '2px solid #3b82f6',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Bar dataKey="count" fill="url(#colorGradient2)" name="Number of Concerns" radius={[8, 8, 0, 0]} />
                      <defs>
                        <linearGradient id="colorGradient2" x1="0" y1="0" x2="0" y2="1">
                          <stop offset="0%" stopColor="#2563eb" />
                          <stop offset="100%" stopColor="#dc2626" />
                        </linearGradient>
                      </defs>
                    </BarChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>

            {/* Monthly Concern Trends */}
            <div className="bg-white rounded-2xl shadow-lg p-1">
              <div className="bg-gradient-to-r from-blue-600 to-red-600 rounded-2xl p-[2px]">
                <div className="bg-white rounded-2xl p-6">
                  <h2 className="text-lg font-semibold text-gray-900 mb-4">Monthly Concern Trends</h2>
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={monthlyConcerns}>
                      <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                      <XAxis dataKey="month" stroke="#6b7280" />
                      <YAxis stroke="#6b7280" />
                      <Tooltip 
                        contentStyle={{ 
                          backgroundColor: 'white', 
                          border: '2px solid #3b82f6',
                          borderRadius: '8px'
                        }}
                      />
                      <Legend />
                      <Line 
                        type="monotone" 
                        dataKey="count" 
                        stroke="#2563eb" 
                        strokeWidth={3} 
                        name="Concerns"
                        dot={{ fill: '#dc2626', r: 5 }}
                        activeDot={{ r: 8 }}
                      />
                    </LineChart>
                  </ResponsiveContainer>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Reports;
