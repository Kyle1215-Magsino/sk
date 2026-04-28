import { useState, useEffect, useRef, useMemo } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import { signOut } from 'firebase/auth';
import { doc, getDoc } from 'firebase/firestore';
import { auth, db } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import { FaUsers, FaUserTie, FaChartBar, FaTachometerAlt, FaBars, FaTimes, FaSignOutAlt, FaComments } from 'react-icons/fa';
import toast from 'react-hot-toast';

// Define navigation outside component to prevent recreation
const NAVIGATION_ITEMS = [
  { name: 'Dashboard', href: '/dashboard', icon: FaTachometerAlt, roles: ['admin', 'staff', 'officer', 'youth'] },
  { name: 'Messages', href: '/messages', icon: FaComments, roles: ['admin', 'staff', 'youth'] },
  { name: 'Youth', href: '/youth', icon: FaUsers, roles: ['admin', 'staff', 'officer'] },
  { name: 'Officials', href: '/officials', icon: FaUserTie, roles: ['admin', 'staff'] },
  { name: 'Reports', href: '/reports', icon: FaChartBar, roles: ['admin', 'staff', 'officer'] },
];

const Layout = ({ children }) => {
  const [sidebarOpen, setSidebarOpen] = useState(false);
  const [profilePhoto, setProfilePhoto] = useState(null);
  const [displayName, setDisplayName] = useState('User');
  const [showLogoutModal, setShowLogoutModal] = useState(false);
  const navigate = useNavigate();
  const location = useLocation();
  const { user, userData } = useAuth();

  // Calculate navigation based on current role - memoize to prevent recalculation
  const displayNavigation = useMemo(() => {
    const role = userData?.role || 'youth'; // Default to youth if no role
    return NAVIGATION_ITEMS.filter(item => item.roles.includes(role));
  }, [userData?.role]);

  // Fetch user profile data including photo
  useEffect(() => {
    const fetchUserProfile = async () => {
      if (!user) return;

      try {
        // Try youth_profiles first
        const youthDoc = await getDoc(doc(db, 'youth_profiles', user.uid));
        if (youthDoc.exists()) {
          const data = youthDoc.data();
          setProfilePhoto(data.photo_url || null);
          setDisplayName(data.full_name || 'User');
          return;
        }

        // Fallback to users collection
        const userDoc = await getDoc(doc(db, 'users', user.uid));
        if (userDoc.exists()) {
          const data = userDoc.data();
          setDisplayName(data.full_name || 'User');
        }
      } catch (error) {
        console.error('Error fetching profile:', error);
      }
    };

    fetchUserProfile();
  }, [user]);

  const handleLogout = async () => {
    try {
      await signOut(auth);
      toast.success('Logged out successfully');
      setShowLogoutModal(false);
      navigate('/');
    } catch (error) {
      toast.error('Error logging out');
      console.error(error);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-blue-50 via-gray-50 to-red-50">
      {/* Logout Confirmation Modal */}
      {showLogoutModal && (
        <div className="fixed inset-0 z-[60] overflow-y-auto animate-modal-fade-in">
          <div className="flex items-center justify-center min-h-screen px-4 pt-4 pb-20 text-center sm:block sm:p-0">
            <div 
              className="fixed inset-0 transition-opacity bg-gray-900 bg-opacity-75 backdrop-blur-sm animate-modal-fade-in"
              onClick={() => setShowLogoutModal(false)}
            />

            <span className="hidden sm:inline-block sm:align-middle sm:h-screen">&#8203;</span>

            <div className="inline-block align-bottom bg-white rounded-2xl text-left overflow-hidden shadow-2xl transform transition-all sm:my-8 sm:align-middle sm:max-w-md w-full animate-modal-slide-in">
              {/* Header */}
              <div className="bg-gradient-to-r from-blue-600 to-red-600 px-6 py-8 text-center">
                <div className="flex justify-center mb-4">
                  <div className="w-16 h-16 rounded-full bg-white/20 flex items-center justify-center">
                    <FaSignOutAlt className="w-8 h-8 text-white" />
                  </div>
                </div>
                <h3 className="text-2xl font-bold text-white">Confirm Logout</h3>
                <p className="text-blue-100 text-sm mt-2">Are you sure you want to log out?</p>
              </div>

              {/* Body */}
              <div className="px-6 py-6 bg-gradient-to-br from-blue-50/50 to-red-50/50">
                <div className="flex gap-3">
                  <button
                    onClick={() => setShowLogoutModal(false)}
                    className="flex-1 px-4 py-3 border-2 border-gray-300 text-gray-700 rounded-lg hover:bg-gray-50 transition-all font-semibold"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleLogout}
                    className="flex-1 px-4 py-3 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-all font-semibold shadow-lg"
                  >
                    Logout
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      )}
      {/* Mobile sidebar backdrop */}
      {sidebarOpen && (
        <div
          className="fixed inset-0 z-40 bg-gray-900 bg-opacity-75 backdrop-blur-sm lg:hidden"
          onClick={() => setSidebarOpen(false)}
        />
      )}

      {/* Sidebar */}
      <div className={`fixed inset-y-0 left-0 z-50 w-72 bg-gradient-to-b from-blue-600 to-red-600 transform transition-transform duration-300 ease-in-out lg:translate-x-0 shadow-2xl ${sidebarOpen ? 'translate-x-0' : '-translate-x-full'}`}>
        {/* Logo Header */}
        <div className="flex items-center justify-between h-20 px-6 bg-white/10 backdrop-blur-md border-b border-white/20">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full overflow-hidden bg-white shadow-md">
              <img src="/sk-logo.png" alt="SK Logo" className="w-full h-full object-cover" />
            </div>
            <div>
              <h1 className="text-lg font-bold text-white">SK Banus</h1>
              <p className="text-xs text-blue-100">Youth Portal</p>
            </div>
          </div>
          <button
            onClick={() => setSidebarOpen(false)}
            className="lg:hidden text-white hover:text-gray-200"
          >
            <FaTimes className="w-6 h-6" />
          </button>
        </div>

        {/* Navigation */}
        <nav className="mt-6 px-4">
          {displayNavigation.map((item) => {
            const isActive = location.pathname === item.href;
            return (
              <Link
                key={item.name}
                to={item.href}
                className={`flex items-center px-4 py-3 mb-2 rounded-xl transition-all ${
                  isActive
                    ? 'bg-white text-blue-600 shadow-lg transform scale-105'
                    : 'text-white hover:bg-white/20 hover:translate-x-1'
                }`}
                onClick={() => setSidebarOpen(false)}
              >
                <item.icon className="w-5 h-5 mr-3" />
                <span className="font-semibold">{item.name}</span>
              </Link>
            );
          })}
        </nav>

        {/* User Profile */}
        <div className="absolute bottom-0 w-full p-4 border-t border-white/20 bg-white/10 backdrop-blur-md">
          <Link 
            to="/profile"
            className="flex items-center mb-3 px-2 hover:bg-white/10 rounded-lg transition-colors cursor-pointer"
            onClick={() => setSidebarOpen(false)}
          >
            {profilePhoto ? (
              <div className="w-12 h-12 rounded-full overflow-hidden shadow-lg border-2 border-white/30">
                <img src={profilePhoto} alt="Profile" className="w-full h-full object-cover" />
              </div>
            ) : (
              <div className="w-12 h-12 rounded-full bg-gradient-to-br from-yellow-400 to-yellow-600 flex items-center justify-center text-white font-bold text-lg shadow-lg">
                {displayName?.charAt(0) || 'U'}
              </div>
            )}
            <div className="ml-3 flex-1">
              <p className="text-sm font-semibold text-white truncate">{displayName}</p>
              <p className="text-xs text-blue-100 capitalize">{userData?.role || 'Youth'}</p>
            </div>
          </Link>
          <button
            onClick={() => setShowLogoutModal(true)}
            className="w-full flex items-center justify-center px-4 py-2.5 bg-white/20 hover:bg-white/30 text-white rounded-xl transition-all font-semibold backdrop-blur-sm"
          >
            <FaSignOutAlt className="w-4 h-4 mr-2" />
            Logout
          </button>
        </div>
      </div>

      {/* Main content */}
      <div className="lg:pl-72">
        {/* Top bar */}
        <div className="sticky top-0 z-30 flex items-center justify-between h-20 px-4 bg-white/80 backdrop-blur-md border-b border-gray-200 lg:px-8 shadow-sm">
          <button
            onClick={() => setSidebarOpen(true)}
            className="lg:hidden text-gray-600 hover:text-gray-900 p-2 rounded-lg hover:bg-gray-100"
          >
            <FaBars className="w-6 h-6" />
          </button>
          <div className="flex-1 lg:flex lg:items-center lg:justify-between">
            <div className="flex items-center gap-3 ml-4 lg:ml-0">
              <img src="/sk-logo.png" alt="SK Logo" className="w-10 h-10 object-cover rounded-full lg:hidden" />
              <h2 className="text-xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
                Empowering Youth of Barangay Banus
              </h2>
            </div>
          </div>
        </div>

        {/* Page content */}
        <main className="p-4 lg:p-8">
          {children}
        </main>
      </div>
    </div>
  );
};

export default Layout;
