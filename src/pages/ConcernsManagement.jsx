import { useState, useEffect, useMemo } from 'react';
import { collection, onSnapshot, addDoc, updateDoc, doc, serverTimestamp } from 'firebase/firestore';
import { db } from '../lib/firebase';
import SimpleTable from '../components/SimpleTable';
import { FaPlus, FaEdit, FaArchive, FaEye, FaUndo } from 'react-icons/fa';
import { Modal, ConfirmModal } from '../components/Modal';
import toast from 'react-hot-toast';
import Layout from '../components/Layout';

const CONCERN_TYPES = ['Community Issue', 'Personal Concern', 'Suggestion', 'Complaint'];
const PRIORITIES = ['Low', 'Medium', 'High'];
const STATUSES = ['Pending', 'In Progress', 'Resolved'];

const ConcernsManagement = () => {
  const [concerns, setConcerns] = useState([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [showViewModal, setShowViewModal] = useState(false);
  const [showArchiveModal, setShowArchiveModal] = useState(false);
  const [selectedConcern, setSelectedConcern] = useState(null);
  const [searchText, setSearchText] = useState('');
  const [showArchived, setShowArchived] = useState(false);

  const [formData, setFormData] = useState({
    youth_name: '',
    concern_type: '',
    concern_details: '',
    priority: 'Medium',
    status: 'Pending',
    location: '',
    date_reported: new Date().toISOString().split('T')[0]
  });

  // Real-time listener for concerns
  useEffect(() => {
    const unsubscribe = onSnapshot(
      collection(db, 'concerns'),
      (snapshot) => {
        const concernsData = snapshot.docs.map(doc => ({
          id: doc.id,
          ...doc.data()
        }));
        setConcerns(concernsData);
        setLoading(false);
      },
      (error) => {
        console.error('Error fetching concerns:', error);
        toast.error('Error loading concerns');
        setLoading(false);
      }
    );

    return unsubscribe;
  }, []);

  // Handle form submission
  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      if (selectedConcern) {
        await updateDoc(doc(db, 'concerns', selectedConcern.id), {
          ...formData,
          updated_at: serverTimestamp()
        });
        toast.success('Concern updated successfully');
      } else {
        await addDoc(collection(db, 'concerns'), {
          ...formData,
          created_at: serverTimestamp(),
          updated_at: serverTimestamp()
        });
        toast.success('Concern added successfully');
      }

      handleCloseModal();
    } catch (error) {
      console.error('Error saving concern:', error);
      toast.error('Error saving concern');
    }
  };

  // Handle archive/restore
  const handleArchiveToggle = async () => {
    try {
      const newArchivedStatus = !selectedConcern.archived;
      await updateDoc(doc(db, 'concerns', selectedConcern.id), {
        archived: newArchivedStatus,
        archived_at: newArchivedStatus ? serverTimestamp() : null,
        updated_at: serverTimestamp()
      });
      toast.success(newArchivedStatus ? 'Concern archived successfully' : 'Concern restored successfully');
      setShowArchiveModal(false);
      setSelectedConcern(null);
    } catch (error) {
      console.error('Error archiving/restoring concern:', error);
      toast.error('Error updating concern');
    }
  };

  // Open modal for add/edit
  const handleOpenModal = (concernData = null) => {
    if (concernData) {
      setSelectedConcern(concernData);
      setFormData({
        youth_name: concernData.youth_name,
        concern_type: concernData.concern_type,
        concern_details: concernData.concern_details,
        priority: concernData.priority,
        status: concernData.status,
        location: concernData.location,
        date_reported: concernData.date_reported
      });
    } else {
      setSelectedConcern(null);
      setFormData({
        youth_name: '',
        concern_type: '',
        concern_details: '',
        priority: 'Medium',
        status: 'Pending',
        location: '',
        date_reported: new Date().toISOString().split('T')[0]
      });
    }
    setShowModal(true);
  };

  // Close modal
  const handleCloseModal = () => {
    setShowModal(false);
    setSelectedConcern(null);
    setFormData({
      youth_name: '',
      concern_type: '',
      concern_details: '',
      priority: 'Medium',
      status: 'Pending',
      location: '',
      date_reported: new Date().toISOString().split('T')[0]
    });
  };

  // View concern details
  const handleView = (concernData) => {
    setSelectedConcern(concernData);
    setShowViewModal(true);
  };

  // Get priority badge color
  const getPriorityColor = (priority) => {
    switch (priority) {
      case 'High': return 'bg-red-100 text-red-800';
      case 'Medium': return 'bg-yellow-100 text-yellow-800';
      case 'Low': return 'bg-green-100 text-green-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Get status badge color
  const getStatusColor = (status) => {
    switch (status) {
      case 'Resolved': return 'bg-green-100 text-green-800';
      case 'In Progress': return 'bg-blue-100 text-blue-800';
      case 'Pending': return 'bg-gray-100 text-gray-800';
      default: return 'bg-gray-100 text-gray-800';
    }
  };

  // Memoized columns for DataTable
  const columns = useMemo(() => [
    {
      name: 'Youth Name',
      selector: row => row.youth_name,
      sortable: true,
      wrap: true
    },
    {
      name: 'Concern Type',
      selector: row => row.concern_type,
      sortable: true
    },
    {
      name: 'Priority',
      cell: row => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(row.priority)}`}>
          {row.priority}
        </span>
      ),
      sortable: true
    },
    {
      name: 'Status',
      cell: row => (
        <span className={`px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(row.status)}`}>
          {row.status}
        </span>
      ),
      sortable: true
    },
    {
      name: 'Date Reported',
      selector: row => row.date_reported,
      sortable: true
    },
    {
      name: 'Location',
      selector: row => row.location,
      sortable: true,
      wrap: true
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
              setSelectedConcern(row);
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

  // Filtered concerns based on search and archive status
  const filteredConcerns = useMemo(() => {
    return concerns.filter(item => {
      const matchesSearch = item.youth_name.toLowerCase().includes(searchText.toLowerCase()) ||
        item.concern_type.toLowerCase().includes(searchText.toLowerCase()) ||
        item.location.toLowerCase().includes(searchText.toLowerCase());
      
      const matchesArchiveFilter = showArchived ? item.archived === true : !item.archived;
      
      return matchesSearch && matchesArchiveFilter;
    });
  }, [concerns, searchText, showArchived]);

  return (
    <Layout>
      <div className="space-y-6">
        {/* Header */}
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold bg-gradient-to-r from-blue-600 to-red-600 bg-clip-text text-transparent">
              Concerns Management
            </h1>
            <p className="text-gray-600 mt-1">Track and manage youth concerns</p>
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
            <button
              onClick={() => handleOpenModal()}
              className="flex items-center gap-2 px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-colors shadow-lg hover:shadow-xl transform hover:-translate-y-0.5"
            >
              <FaPlus /> Add Concern
            </button>
          </div>
        </div>

        {/* Search and Table */}
        <div className="bg-white rounded-lg shadow">
          <div className="p-4 border-b border-gray-200">
            <input
              type="text"
              placeholder="Search by youth name, concern type, or location..."
              value={searchText}
              onChange={(e) => setSearchText(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
            />
          </div>
          <SimpleTable
            columns={columns}
            data={filteredConcerns}
            loading={loading}
          />
        </div>

        {/* Add/Edit Modal */}
        <Modal
          isOpen={showModal}
          onClose={handleCloseModal}
          title={selectedConcern ? 'Edit Concern' : 'Add Concern'}
          size="lg"
        >
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Youth Name <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.youth_name}
                  onChange={(e) => setFormData({ ...formData, youth_name: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Concern Type <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.concern_type}
                  onChange={(e) => setFormData({ ...formData, concern_type: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  <option value="">Select Type</option>
                  {CONCERN_TYPES.map(type => (
                    <option key={type} value={type}>{type}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Priority <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.priority}
                  onChange={(e) => setFormData({ ...formData, priority: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {PRIORITIES.map(priority => (
                    <option key={priority} value={priority}>{priority}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Status <span className="text-red-500">*</span>
                </label>
                <select
                  required
                  value={formData.status}
                  onChange={(e) => setFormData({ ...formData, status: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                >
                  {STATUSES.map(status => (
                    <option key={status} value={status}>{status}</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Date Reported <span className="text-red-500">*</span>
                </label>
                <input
                  type="date"
                  required
                  value={formData.date_reported}
                  onChange={(e) => setFormData({ ...formData, date_reported: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Location <span className="text-red-500">*</span>
                </label>
                <input
                  type="text"
                  required
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>

              <div className="md:col-span-2">
                <label className="block text-sm font-medium text-gray-700 mb-1">
                  Concern Details <span className="text-red-500">*</span>
                </label>
                <textarea
                  required
                  rows="4"
                  value={formData.concern_details}
                  onChange={(e) => setFormData({ ...formData, concern_details: e.target.value })}
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500 focus:border-transparent"
                />
              </div>
            </div>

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
                className="px-4 py-2 bg-gradient-to-r from-blue-600 to-red-600 text-white rounded-lg hover:from-blue-700 hover:to-red-700 transition-colors"
              >
                {selectedConcern ? 'Update' : 'Add'} Concern
              </button>
            </div>
          </form>
        </Modal>

        {/* View Modal */}
        <Modal
          isOpen={showViewModal}
          onClose={() => setShowViewModal(false)}
          title="Concern Details"
          size="md"
        >
          {selectedConcern && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <p className="text-sm text-gray-500">Youth Name</p>
                  <p className="font-semibold">{selectedConcern.youth_name}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Concern Type</p>
                  <p className="font-semibold">{selectedConcern.concern_type}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Priority</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getPriorityColor(selectedConcern.priority)}`}>
                    {selectedConcern.priority}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Status</p>
                  <span className={`inline-block px-3 py-1 rounded-full text-xs font-semibold ${getStatusColor(selectedConcern.status)}`}>
                    {selectedConcern.status}
                  </span>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Date Reported</p>
                  <p className="font-semibold">{selectedConcern.date_reported}</p>
                </div>
                <div>
                  <p className="text-sm text-gray-500">Location</p>
                  <p className="font-semibold">{selectedConcern.location}</p>
                </div>
                <div className="col-span-2">
                  <p className="text-sm text-gray-500">Concern Details</p>
                  <p className="font-semibold mt-1">{selectedConcern.concern_details}</p>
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
          title={selectedConcern?.archived ? 'Restore Concern' : 'Archive Concern'}
          message={
            selectedConcern?.archived
              ? `Are you sure you want to restore this concern from ${selectedConcern?.youth_name}? This will make it active again.`
              : `Are you sure you want to archive this concern from ${selectedConcern?.youth_name}? You can restore it later.`
          }
          confirmText={selectedConcern?.archived ? 'Restore' : 'Archive'}
          type={selectedConcern?.archived ? 'success' : 'warning'}
        />
      </div>
    </Layout>
  );
};

export default ConcernsManagement;
