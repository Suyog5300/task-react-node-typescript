import { useEffect, useState, useCallback } from 'react';
import toast from 'react-hot-toast';
import api from '../utils/api';
import { decryptStudentResponse } from '../utils/crypto';
import StudentForm, { StudentData } from './StudentForm';
import useAuthGuard from '../utils/useAuthGuard';
import { useNavigate } from 'react-router-dom';

interface RawStudent {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  createdAt: string;
}

interface Student {
  _id: string;
  fullName: string;
  email: string;
  phone: string;
  dob: string;
  gender: string;
  address: string;
  courseEnrolled: string;
  createdAt: string;
}

const StudentList = () => {
   useAuthGuard();
   const navigate = useNavigate();
   const loggedInId = localStorage.getItem('studentId'); // ← add this
  const [students, setStudents] = useState<Student[]>([]);
  const [loading, setLoading] = useState(true);
  const [editStudent, setEditStudent] = useState<StudentData | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [deleteId, setDeleteId] = useState<string | null>(null);
  const [search, setSearch] = useState('');

  const fetchStudents = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await api.get<RawStudent[]>('/students');
      // Backend returns Level-1 encrypted data, decrypt on frontend
      const decrypted: Student[] = data.map((s) => ({
        _id: s._id,
        createdAt: s.createdAt,
        ...decryptStudentResponse({
          fullName: s.fullName,
          email: s.email,
          phone: s.phone,
          dob: s.dob,
          gender: s.gender,
          address: s.address,
          courseEnrolled: s.courseEnrolled,
        }) as Omit<Student, '_id' | 'createdAt'>,
      }));
      setStudents(decrypted);
    } catch {
      toast.error('Failed to fetch students');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchStudents(); }, [fetchStudents]);

  const handleDelete = async (id: string) => {
    try {
      await api.delete(`/student/${id}`);
      toast.success('Account deleted');
      setDeleteId(null);

      if (id === loggedInId) {
        // Self-delete → clear session and go to login
        localStorage.removeItem('isLoggedIn');
        localStorage.removeItem('studentId');
        navigate('/');
      } else {
        fetchStudents();
      }
    } catch {
      toast.error('Failed to delete');
    }
  };

  const handleEdit = (s: Student) => {
    setEditStudent({
      _id: s._id,
      fullName: s.fullName,
      email: s.email,
      phone: s.phone,
      dob: s.dob,
      gender: s.gender,
      address: s.address,
      courseEnrolled: s.courseEnrolled,
      password: '',
    });
    setShowForm(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const filtered = students.filter((s) =>
    [s.fullName, s.email, s.courseEnrolled, s.phone].some((v) =>
      v.toLowerCase().includes(search.toLowerCase())
    )
  );

  return (
    <div className="list-container">
      {/* Top bar */}
      <div className="list-header">
        <div>
          <h2>👨‍🎓 Student Records</h2>
          <p className="subtitle">{students.length} student{students.length !== 1 ? 's' : ''} registered</p>
        </div>
        <div className="list-actions">
          <input
            className="search-input"
            placeholder="🔍 Search students..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
          />
          <button
            className="btn-primary"
            onClick={() => { setEditStudent(null); setShowForm(!showForm); }}
          >
            {showForm ? '✕ Close Form' : '+ Add Student'}
          </button>
        </div>
      </div>

      {/* Form panel */}
      {showForm && (
        <StudentForm
          editData={editStudent}
          onSuccess={() => { fetchStudents(); setShowForm(false); setEditStudent(null); }}
          onCancel={() => { setShowForm(false); setEditStudent(null); }}
        />
      )}

      {/* Table */}
      {loading ? (
        <div className="loading-state">
          <div className="spinner large" />
          <p>Loading students...</p>
        </div>
      ) : filtered.length === 0 ? (
        <div className="empty-state">
          <div className="empty-icon">📋</div>
          <h3>{search ? 'No results found' : 'No students registered yet'}</h3>
          <p>{search ? 'Try a different search term.' : 'Click "+ Add Student" to get started.'}</p>
        </div>
      ) : (
        <div className="table-wrapper">
          <table className="student-table">
            <thead>
              <tr>
                <th>#</th>
                <th>Full Name</th>
                <th>Email</th>
                <th>Phone</th>
                <th>DOB</th>
                <th>Gender</th>
                <th>Course</th>
                <th>Address</th>
                <th>Actions</th>
              </tr>
            </thead>
            <tbody>
              {filtered.map((s, i) => (
                <tr key={s._id}>
                  <td>{i + 1}</td>
                  <td><strong>{s.fullName}</strong></td>
                  <td>{s.email}</td>
                  <td>{s.phone}</td>
                  <td>{s.dob}</td>
                  <td><span className="badge">{s.gender}</span></td>
                  <td>{s.courseEnrolled}</td>
                  <td className="address-cell">{s.address}</td>
  <td>
    <div className="action-btns">
      <button className="btn-edit" onClick={() => handleEdit(s)}>✏️</button>
      {s._id === loggedInId && (                        // ← only own row
        <button className="btn-delete" onClick={() => setDeleteId(s._id)}>🗑️</button>
      )}
    </div>
  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* Delete confirmation modal */}
      {deleteId && (
        <div className="modal-overlay" onClick={() => setDeleteId(null)}>
          <div className="modal" onClick={(e) => e.stopPropagation()}>
            <h3>⚠️ Confirm Delete</h3>
            <p>Are you sure you want to delete this student? This action cannot be undone.</p>
            <div className="modal-actions">
              <button className="btn-danger" onClick={() => handleDelete(deleteId)}>Yes, Delete</button>
              <button className="btn-secondary" onClick={() => setDeleteId(null)}>Cancel</button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};

export default StudentList;
