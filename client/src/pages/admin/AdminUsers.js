/**
 * pages/admin/AdminUsers.js — Firebase Firestore Users (Extreme Level)
 */
import React, { useState, useEffect, useCallback } from 'react';
import { Helmet } from 'react-helmet-async';
import {
  MagnifyingGlassIcon, UserCircleIcon,
  CheckCircleIcon, XCircleIcon, TrashIcon, ShieldCheckIcon,
} from '@heroicons/react/24/outline';
import userService from '../../services/userService';
import Spinner    from '../../components/common/Spinner';
import Pagination from '../../components/common/Pagination';
import toast      from 'react-hot-toast';
import './AdminPages.css';

const AdminUsers = () => {
  const [users,    setUsers]    = useState([]);
  const [loading,  setLoading]  = useState(true);
  const [page,     setPage]     = useState(1);
  const [pages,    setPages]    = useState(1);
  const [total,    setTotal]    = useState(0);
  const [search,   setSearch]   = useState('');
  const [roleF,    setRoleF]    = useState('');

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    try {
      const { data } = await userService.getAllUsers({ page, limit: 15, search, role: roleF });
      setUsers(data.users);
      setPages(data.pages);
      setTotal(data.total);
    } finally { setLoading(false); }
  }, [page, search, roleF]);

  useEffect(() => { fetchUsers(); }, [fetchUsers]);

  const handleToggleActive = async (user) => {
    try {
      await userService.updateUser(user._id, { isActive: !user.isActive });
      toast.success(`User ${user.isActive ? 'deactivated' : 'activated'}`);
      fetchUsers();
    } catch { toast.error('Update failed'); }
  };

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}"?`)) return;
    try {
      await userService.deleteUser(id);
      toast.success('User deleted');
      fetchUsers();
    } catch { toast.error('Delete failed'); }
  };

  return (
    <>
      <Helmet><title>Users — Admin</title></Helmet>

      <div className="admin-page-header">
        <div>
          <h1 className="admin-page-title">Users <span className="admin-count">({total})</span></h1>
          <p style={{ fontSize:13, color:'var(--color-text-muted)', marginTop:4 }}>Manage registered users</p>
        </div>
      </div>

      {/* Stats */}
      <div className="admin-stats-row">
        {[
          { label:'Total Users',  value:total,                              icon:'👥', color:'#6366f1' },
          { label:'Customers',    value:users.filter(u=>u.role==='customer').length, icon:'🛒', color:'#10b981' },
          { label:'Admins',       value:users.filter(u=>u.role==='admin').length,    icon:'🛡️', color:'#7c3aed' },
          { label:'Active',       value:users.filter(u=>u.isActive!==false).length, icon:'✅', color:'#f59e0b' },
        ].map(s => (
          <div key={s.label} className="admin-stat-mini">
            <span className="admin-stat-mini__icon">{s.icon}</span>
            <div>
              <p className="admin-stat-mini__val" style={{ color:s.color }}>{s.value}</p>
              <p className="admin-stat-mini__lbl">{s.label}</p>
            </div>
          </div>
        ))}
      </div>

      <div className="admin-toolbar">
        <div className="admin-search-wrap">
          <MagnifyingGlassIcon style={{ width:16, height:16 }} />
          <input type="search" className="form-control" placeholder="Search by name or email…"
            value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} />
        </div>
        <select className="form-control" value={roleF} style={{ maxWidth:160 }}
          onChange={e => { setRoleF(e.target.value); setPage(1); }}>
          <option value="">All Roles</option>
          <option value="customer">Customer</option>
          <option value="admin">Admin</option>
        </select>
      </div>

      {loading ? <Spinner fullScreen /> : (
        <>
          {users.length === 0 ? (
            <div className="empty-state">
              <p style={{ fontSize:48, marginBottom:12 }}>👥</p>
              <h3>No users found</h3>
              <p>Users will appear here after they register.</p>
            </div>
          ) : (
            <div className="table-wrapper">
              <table>
                <thead>
                  <tr>
                    <th>User</th><th>Role</th><th>Phone</th>
                    <th>Joined</th><th>Status</th><th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {users.map(u => (
                    <tr key={u._id}>
                      <td>
                        <div style={{ display:'flex', alignItems:'center', gap:12 }}>
                          <img
                            src={u.avatar?.url || `https://ui-avatars.com/api/?name=${encodeURIComponent(u.name||'U')}&background=6366f1&color=fff&bold=true`}
                            alt={u.name}
                            style={{ width:40, height:40, borderRadius:'50%', objectFit:'cover', border:'2px solid var(--color-border)' }}
                          />
                          <div>
                            <p style={{ fontWeight:700, fontSize:13 }}>{u.name}</p>
                            <p style={{ fontSize:12, color:'var(--color-text-muted)' }}>{u.email}</p>
                          </div>
                        </div>
                      </td>
                      <td>
                        <span className={`badge ${u.role==='admin' ? 'badge-primary' : 'badge-gray'}`}>
                          {u.role==='admin' ? '🛡️ Admin' : '👤 Customer'}
                        </span>
                      </td>
                      <td style={{ fontSize:13, color:'var(--color-text-muted)' }}>{u.phone || '—'}</td>
                      <td style={{ fontSize:13 }}>
                        {u.createdAt ? new Date(u.createdAt?.seconds ? u.createdAt.seconds*1000 : u.createdAt).toLocaleDateString() : '—'}
                      </td>
                      <td>
                        <span className={`badge ${u.isActive!==false ? 'badge-success' : 'badge-danger'}`}>
                          {u.isActive!==false ? '✅ Active' : '🚫 Inactive'}
                        </span>
                      </td>
                      <td>
                        <div style={{ display:'flex', gap:6 }}>
                          {u.role !== 'admin' && (
                            <>
                              <button className="btn btn-secondary btn-sm" onClick={() => handleToggleActive(u)}>
                                {u.isActive!==false ? <XCircleIcon style={{ width:14, height:14 }} /> : <CheckCircleIcon style={{ width:14, height:14 }} />}
                                {u.isActive!==false ? 'Block' : 'Activate'}
                              </button>
                              <button className="btn btn-danger btn-sm" onClick={() => handleDelete(u._id, u.name)}>
                                <TrashIcon style={{ width:14, height:14 }} />
                              </button>
                            </>
                          )}
                          {u.role === 'admin' && (
                            <span style={{ fontSize:12, color:'var(--color-primary)', fontWeight:600, display:'flex', alignItems:'center', gap:4 }}>
                              <ShieldCheckIcon style={{ width:14, height:14 }} /> Protected
                            </span>
                          )}
                        </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
          <Pagination page={page} pages={pages} onPageChange={setPage} />
        </>
      )}
    </>
  );
};

export default AdminUsers;
