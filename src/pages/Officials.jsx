import { useState, useEffect } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { FaPhone, FaEnvelope, FaUserTie } from 'react-icons/fa';
import Layout from '../components/Layout';

const Officials = () => {
  const [officials, setOfficials] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'officials'),
      (snapshot) => {
        const officialsData = snapshot.docs
          .map(doc => ({ id: doc.id, ...doc.data() }))
          .sort((a, b) => (a.order || 0) - (b.order || 0));
        setOfficials(officialsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching officials:', error);
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  return (
    <Layout>
      <div className="space-y-6">
        <div>
          <h1 className="text-2xl font-bold text-gray-900">Barangay Officials</h1>
          <p className="text-gray-600 mt-1">Meet your local leaders</p>
        </div>

        {loading ? (
          <div className="flex justify-center items-center py-12">
            <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-emerald-600"></div>
          </div>
        ) : officials.length === 0 ? (
          <div className="bg-white rounded-lg shadow p-12 text-center">
            <FaUserTie className="w-16 h-16 text-gray-400 mx-auto mb-4" />
            <p className="text-gray-500">No officials data available</p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {officials.map((official) => (
              <div
                key={official.id}
                className="bg-white rounded-lg shadow hover:shadow-lg transition-shadow duration-300 overflow-hidden"
              >
                <div className="h-48 bg-gradient-to-br from-emerald-400 to-emerald-600 flex items-center justify-center">
                  {official.photo_url ? (
                    <img
                      src={official.photo_url}
                      alt={official.name}
                      className="w-32 h-32 rounded-full object-cover border-4 border-white shadow-lg"
                    />
                  ) : (
                    <div className="w-32 h-32 rounded-full bg-white flex items-center justify-center border-4 border-white shadow-lg">
                      <FaUserTie className="w-16 h-16 text-blue-600" />
                    </div>
                  )}
                </div>
                <div className="p-6">
                  <h3 className="text-xl font-bold text-gray-900 text-center mb-1">
                    {official.name}
                  </h3>
                  <p className="text-blue-600 font-semibold text-center mb-4">
                    {official.position}
                  </p>
                  <div className="space-y-2">
                    {official.contact_number && (
                      <div className="flex items-center text-gray-600 text-sm">
                        <FaPhone className="w-4 h-4 mr-2 text-blue-600" />
                        <span>{official.contact_number}</span>
                      </div>
                    )}
                    {official.email && (
                      <div className="flex items-center text-gray-600 text-sm">
                        <FaEnvelope className="w-4 h-4 mr-2 text-blue-600" />
                        <span className="truncate">{official.email}</span>
                      </div>
                    )}
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </Layout>
  );
};

export default Officials;
