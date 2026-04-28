import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { ref, uploadBytes, getDownloadURL } from 'firebase/storage';
import { db, storage } from '../lib/firebase';
import { useAuth } from '../lib/useAuth';
import SimpleTable from '../components/SimpleTable';
import { FaPlus, FaEdit, FaArchive, FaEye, FaCheckCircle, FaTimesCircle, FaCamera, FaUndo } from 'react-icons/fa';
import { Modal, ConfirmModal } from '../components/Modal';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

const STREETS = [
  'Masunurin',
  'Ilang-Ilang',
  'Linao',
  'Kaligtasan I',
  'Kaligtasan II',
  'Sampaguita',
  'Palayan'
];

const YouthManagement = () => {
  const { userData } = useAuth();
  const [youth, setYouth] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [selectedYouth, setSelectedYouth] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [showArchived, setShowArchived] = useState(false);
  const [photoFile, setPhotoFile] = useState(null);
  const [photoPreview, setPhotoPreview] = useState(null);
  const [uploading, setUploading] = useState(false);

  const [formData, setFormData] = useState({
    full_name: '',
    birthdate: '',
    street: '',
    contact_number: '',
    email: ''
  });

  // Real-time listener for youth data
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'youth_profiles'),
      (snapshot) => {
        const youthData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setYouth(youthData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching youth:', error);
        toast.error('Error loading youth data');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Calculate age from birthdate
  const calculateAge = (birthdate) => {
    const today = new Date();
    const birth = new Date(birthdate);
    let age = today.getFullYear() - birth.getFullYear();
    const monthDiff = today.getMonth() - birth.getMonth();
    if (monthDiff < 0 || (monthDiff === 0 && today.getDate() < birth.getDate())) {
      age--;
    }
    return age;
  };

  // Check voter eligibility (15-30 years old)
  const isVoterEligible = (age) => {
    return age >= 15 && age <= 30;
  };

  // Handle photo file selection
  const handlePhotoChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        toast.error('Photo size should be less than 5MB');
        return;
      }
      setPhotoFile(file);
      setPhotoPreview(URL.createObjectURL(file));
    }
  };

  // Upload photo to Firebase Storage
  const uploadPhoto = async (youthId) => {
    if (!photoFile) return null;

    try {
      setUploading(true);
      const photoRef = ref(storage, `youth_photos/${youthId}_profile.jpg`);
      await uploadBytes(photoRef, photoFile);
      const photoURL = await getDownloadURL(photoRef);
      return photoURL;
    } catch (error) {
      console.error('Error uploading photo:', error);
      toast.error('Error uploading photo');
      return null;
    } finally {
      setUploading(false);
    }
  };

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.birthdate) {
      toast.error('Please enter birthdate');
      return;
    }

    const age = calculateAge(formData.birthdate);
    const voterEligible = isVoterEligible(age);

    try {
      if (selectedYouth) {
        // Update existing youth
        let photoURL = selectedYouth.photo_url;
        
        if (photoFile) {
          photoURL = await uploadPhoto(selectedYouth.id);
        }

        await updateDoc(doc(db, 'youth_profiles', selectedYouth.id), {
          ...formData,
          age,
          voter_eligible: voterEligible,
          photo_url: photoURL || '',
          updated_at: serverTimestamp()
        });
        toast.success('Youth profile updated successfully');
      } else {
        // Add new youth
        const docRef = await addDoc(collection(db, 'youth_profiles'), {
          ...formData,
          age,
          voter_eligible: voterEligible,
          photo_url: '',
          registration_date: new Date().toISOString().split('T')[0],
          created_at: serverTimestamp(),
          updated_at: serverTimestamp()
        });

        // Upload photo if provided
        if (photoFile) {
          const photoURL = await uploadPhoto(docRef.id);
          if (photoURL) {
            await updateDoc(doc(db, 'youth_profiles', docRef.id), {
              photo_url: photoURL
            });
          }
        }

        toast.success('Youth profile added successfully');
      }

      handleCloseModal();
    } catch (error) {
      console.error('Error saving youth:', error);
      toast.error('Error saving youth profile');
    }
  };

  // Handle archive/restore
  const handleArchiveToggle = async () => {
    try {
      const newArchivedStatus = !selectedYouth.archived;
      await updateDoc(doc(db, 'youth_profiles', selectedYouth.id), {
        archived: newArchivedStatus,
        archived_at: newArchivedStatus ? serverTimestamp() : null,
        updated_at: serverTimestamp()
      });
      toast.success(newArchivedStatus ? 'Youth profile archived successfully' : 'Youth profile restored successfully');
      setShowArchiveModal(false);
      setSelectedYouth(null);
    } catch (error) {
      console.error('Error archiving/restoring youth:', error);
      toast.error('Error updating youth profile');
    }
  };

  // Open modal for add/edit
  const handleOpenModal = (youthData = null) => {
    if (youthData) {
      setSelectedYouth(youthData);
      setFormData({
        full_name: youthData.full_name,
        birthdate: youthData.birthdate,
        street: youthData.street,
        contact_number: youthData.contact_number,
        email: youthData.email
      });
      setPhotoPreview(youthData.photo_url || null);
    } else {
      setSelectedYouth(null);
      setFormData({
        full_name: '',
        birthdate: '',
        street: '',
        contact_number: '',
        email: ''
      });
      setPhotoPreview(null);
    }
    setPhotoFile(null);
    setShowModal(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedYouth(null);
    setFormData({
      full_name: '',
      birthdate: '',
      street: '',
      contact_number: '',
      email: ''
    });
    setPhotoFile(null);
    setPhotoPreview(null);
  };

  // View youth details
  const handleView = (youthData) => {
    setSelectedYouth(youthData);
    setShowViewModal(true);
  };

  // Memoized columns for DataTable
  const columns = useMemo(() => [
    {
      name: 'Photo',
      cell: row => (
        <div className="py-2">
          {row.photo_url ? (
            <img src={row.photo_url} alt={row.full_name} className="w-10 h-10 rounded-full object-cover" />
          ) : (
            <div className="w-10 h-10 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-700 font-semibold">
              {row.full_name.charAt(0)}
            </div>
          )}
        </div>
      ),
      width: '80px'
    },
    {
      name: 'Full Name',
      selector: row => row.full_name,
      sortable: true,
      wrap: true
    },
    {
      name: 'Age',
      selector: row => row.age,
      sortable: true,
      width: '80px'
    },
    {
      name: 'Street',
      selector: row => row.street,
      sortable: true
    },
    {
      name: 'Contact',
      selector: row => row.contact_number,
      sortable: true
    },
    {
      name: 'Voter Status',
      cell: row => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${
          row.voter_eligible 
            ? 'bg-green-100 text-green-800' 
            : 'bg-gray-100 text-gray-800'
        }`}>
          {row.voter_eligible ? (
            <span className="flex items-center gap-1">
              <FaCheckCircle /> Eligible
            </span>
          ) : (
            <span className="flex items-center gap-1">
              <FaTimesCircle /> Not Eligible
            </span>
          )}
        </span>
      ),
      sortable: true
    },
    {
      name: 'Actions',
      cell: row => (
        <div className="flex gap-2">
          <button
            onClick={() => handleView(row)}
            className="p-2 text-blue-600 hover:bg-blue-50 rounded-lg transition-colors"
            title="View"
          >
            <FaEye />
          </button>
          {!row.archived && (
            <button
              onClick={() => handleOpenModal(row)}
              className="p-2 text-blue-600 hover:bg-emerald-50 rounded-lg transition-colors"
              title="Edit"
            >
              <FaEdit />
            </button>
          )}
          <button
            onClick={() => {
              setSelectedYouth(row);
              setShowArchiveModal(true);
            }}
            className={`p-2 rounded-lg transition-colors ${
              row.archived 
                ? 'text-green-600 hover:bg-green-50' 
                : 'text-orange-600 hover:bg-orange-50'
            }`}
            title={row.archived ? 'Restore' : 'Archive'}
          >
            {row.archived ? <FaUndo /> : <FaArchive />}
          </button>
        </div>
      ),
      width: '150px'
    }
  ], []);

  // Filtered youth based on search and archive status
  const filteredYouth = useMemo(() => {
    return youth.filter(item => {
      const matchesSearch = item.full_name.toLowerCase().includes(searchText.toLowerCase()) ||
        item.street.toLowerCase().includes(searchText.toLowerCase()) ||
        item.contact_number.includes(searchText);
      
      const matchesArchiveFilter = showArchived ? item.archived === true : !item.archived;
      
      return matchesSearch && matchesArchiveFilter;
    });
  }, [youth, searchText, showArchived]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-2xl font-bold text-gray-900">Youth Management</h1>
            <p className="text-gray-600 mt-1">Manage youth profiles and voter eligibility</p>
          </div>
          <div className="flex gap-2">
            <button
              onClick={() => setShowArchived(!showArchived)}
              className={`flex items-center gap-2 px-4 py-2 rounded-lg transition-colors ${
                showArchived
                  ? 'bg-orange-100 text-orange-700 hover:bg-orange-200'
                  : 'bg-gray-100 text-gray-700 hover:bg-gray-200'
              }`}
            >
              <FaArchive /> {showArchived ? 'Show Active' : 'Show Archived'}
            </button>
            {(userData?.role === 'admin' || userData?.role === 'staff') && (
              <button
                onClick={() => handleOpenModal()}
                className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-colors"
              >
                <FaPlus /> Add Youth
              </button>
            )}
          </div>
        </div>

        {/* Search and Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search by name, street, or contact..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <SimpleTable
            columns={columns}
            data={filteredYouth}
            loading={loading}
          />
        </div>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title={selectedYouth ? 'Edit Youth Profile' : 'Add Youth Profile'}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            {/* Photo Upload */}
            <div className="flex flex-col items-center">
              <div className="relative">
                {photoPreview ? (
                  <img src={photoPreview} alt="Preview" className="w-32 h-32 rounded-full object-cover border-4 border-emerald-200" />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-gray-200 flex items-center justify-center border-4 border-gray-300">
                    <FaCamera className="w-8 h-8 text-gray-400" />
                  </div>
                )}
                <label className="absolute bottom-0 right-0 bg-gradient-to-r from-blue-600 to-red-600 text-white p-2 rounded-full cursor-pointer hover:from-blue-700 hover:to-red-700 transition-colors">
                  <FaCamera />
                  <input
                    type="file"
                    accept="image/*"
                    onChange={handlePhotoChange}
                    className="hidden"
                  />
                </label>
              </div>
              <p className="text-sm text-gray-500 mt-2">Click camera icon to upload photo (max 5MB)</p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Full Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.full_name}
                  onChange={(e) => setFormData({ ...formData, full_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Birthdate <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.birthdate}
                  onChange={(e) => setFormData({ ...formData, birthdate: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Street <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.street}
                  onChange={(e) => setFormData({ ...formData, street: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Street</option>
                  {STREETS.map(street => (
                    <option key={street} value={street}>{street}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Contact Number <span className="text-red-500">*</span>
                </label>
                <input
                  type="tel"
                  required
                  value={formData.contact_number}
                  onChange={(e) => setFormData({ ...formData, contact_number: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Email <span className="text-red-500">*</span>
                </label>
                <input
                  type="email"
                  required
                  value={formData.email}
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

            {/* Age and Eligibility Preview */}
            {formData.birthdate && (
              <div className="bg-emerald-50 border border-emerald-200 rounded-lg p-4">
                <div className="flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-700">Calculated Age</p>
                    <p className="text-2xl font-bold text-emerald-700">{calculateAge(formData.birthdate)} years old</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium text-gray-700">Voter Eligibility</p>
                    {isVoterEligible(calculateAge(formData.birthdate)) ? (
                      <span className="inline-flex items-center gap-1 text-green-700 font-semibold">
                        <FaCheckCircle /> Eligible Voter
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 text-gray-700 font-semibold">
                        <FaTimesCircle /> Not Eligible
                      </span>
                    )}
                  </div>
                </div>
              </div>
            )}

            <div className="flex justify-end gap-2 pt-4">
              <button
                type="button"
                onClick={handleCloseModal}
                className="px-4 py-2 border border-gray-300 rounded-lg hover:bg-gray-50 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={uploading}
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-colors disabled:opacity-50"
              >
                {uploading ? 'Uploading...' : selectedYouth ? 'Update' : 'Add'} Youth
              </button>
            </div>
          </form>
        </Modal>

        {/* View Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={() => setShowViewModal(false)}
          title="Youth Profile Details"
          size="md"
        >
          {selectedYouth && (
            <div className="space-y-4">
              <div className="flex flex-col items-center">
                {selectedYouth.photo_url ? (
                  <img src={selectedYouth.photo_url} alt={selectedYouth.full_name} className="w-32 h-32 rounded-full object-cover border-4 border-emerald-200" />
                ) : (
                  <div className="w-32 h-32 rounded-full bg-emerald-200 flex items-center justify-center text-emerald-700 text-4xl font-bold">
                    {selectedYouth.full_name.charAt(0)}
                  </div>
                )}
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Full Name</p>
                  <p className="font-semibold">{selectedYouth.full_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Age</p>
                  <p className="font-semibold">{selectedYouth.age} years old</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Birthdate</p>
                  <p className="font-semibold">{selectedYouth.birthdate}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Street</p>
                  <p className="font-semibold">{selectedYouth.street}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Contact Number</p>
                  <p className="font-semibold">{selectedYouth.contact_number}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Email</p>
                  <p className="font-semibold">{selectedYouth.email}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Voter Eligibility</p>
                  <span className={`inline-flex items-center gap-1 px-3 py-1 rounded-full text-sm font-semibold ${
                    selectedYouth.voter_eligible 
                      ? 'bg-green-100 text-green-800' 
                      : 'bg-gray-100 text-gray-800'
                  }`}>
                    {selectedYouth.voter_eligible ? (
                      <><FaCheckCircle /> Eligible Voter</>
                    ) : (
                      <><FaTimesCircle /> Not Eligible</>
                    )}
                  </span>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Registration Date</p>
                  <p className="font-semibold">{selectedYouth.registration_date}</p>
                </div>
              </div>
            </div>
          )}
        </Modal>

        {/* Archive/Restore Confirmation Modal */}
        <ConfirmModal
          isOpen={showArchiveModal}
          onClose={() => setShowArchiveModal(false)}
          onConfirm={handleArchiveToggle}
          title={selectedYouth?.archived ? 'Restore Youth Profile' : 'Archive Youth Profile'}
          message={
            selectedYouth?.archived
              ? `Are you sure you want to restore ${selectedYouth?.full_name}'s profile? This will make it active again.`
              : `Are you sure you want to archive ${selectedYouth?.full_name}'s profile? You can restore it later.`
          }
          confirmText={selectedYouth?.archived ? 'Restore' : 'Archive'}
          type={selectedYouth?.archived ? 'success' : 'warning'}
        />
      </div>
    </Layout>
  );
};

export default YouthManagement;
