import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { usersAPI } from '../../api';
import ConfirmDialog from '../../components/common/ConfirmDialog';
import {
  Users as UsersIcon, ShieldCheck, History, Search, Bell, Plus, Filter, MoreVertical,
  Pencil, Trash2, Mail, Briefcase, Check, X, Layers, Activity,
  UserPlus, KeyRound, Lock, ChevronDown, Package, ShoppingCart, Warehouse,
  BarChart3, FileText, Clock, CheckCircle, XCircle, Eye, Download, Settings,
  Shield, UserCircle, SlidersHorizontal
} from 'lucide-react';

const permissionModules = [
  { name: 'Dashboard', icon: BarChart3 },
  { name: 'Product Management', icon: Package },
  { name: 'Stock Management', icon: Layers },
  { name: 'Purchase Orders', icon: ShoppingCart },
  { name: 'Vendors & Procurement', icon: Briefcase },
  { name: 'Inventory Maintenance', icon: Settings },
  { name: 'Inventory Audit', icon: Shield },
  { name: 'Customer & Order Management', icon: UsersIcon },
  { name: 'Reports & Analytics', icon: FileText },
  { name: 'User & Role Management', icon: UsersIcon },
];
const permissionTypes = ['View', 'Create', 'Edit', 'Delete', 'Approve', 'Export'];
const colorMap = {
  violet: 'bg-violet-100 text-violet-700', blue: 'bg-blue-100 text-blue-700', orange: 'bg-orange-100 text-orange-700',
  green: 'bg-emerald-100 text-emerald-700', rose: 'bg-rose-100 text-rose-700', cyan: 'bg-cyan-100 text-cyan-700',
  pink: 'bg-pink-100 text-pink-700', slate: 'bg-slate-100 text-slate-600'
};
const roleBadge = {
  Administrator: 'bg-violet-100 text-violet-700', 'Inventory Manager': 'bg-blue-100 text-blue-700',
  'Purchase Executive': 'bg-orange-100 text-orange-700', 'Sales Executive': 'bg-pink-100 text-pink-700',
  'Warehouse Staff': 'bg-cyan-100 text-cyan-700', Accountant: 'bg-emerald-100 text-emerald-700', Viewer: 'bg-slate-100 text-slate-600'
};
const roleColors = ['violet', 'blue', 'orange', 'pink', 'cyan', 'green', 'slate'];
const initialPermissions = () => {
  const map = {};
  permissionModules.forEach((module, index) => {
    map[module.name] = permissionTypes.map((_, actionIndex) =>
      index < 3 ? actionIndex < 4 : actionIndex === 0 || (index === 7 && actionIndex === 5)
    );
  });
  return map;
};
const toUserRow = (user) => ({
  ...user,
  id: user._id,
  login: user.lastLoginAt ? new Date(user.lastLoginAt).toLocaleString() : 'Never logged in',
  initials: user.name.split(' ').map((part) => part[0]).join('').slice(0, 2).toUpperCase(),
  color: 'violet',
});
const toPermissions = (role) => Object.fromEntries(permissionModules.map(({ name }) => {
  const permission = role.permissions?.find((item) => item.module === name);
  return [name, permissionTypes.map((action) => permission?.actions?.includes(action) || false)];
}));

function Modal({ title, subtitle, onClose, children }) {
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-slate-950/40 p-4 backdrop-blur-sm">
      <motion.div initial={{ opacity: 0, y: 18, scale: .98 }} animate={{ opacity: 1, y: 0, scale: 1 }} className="w-full max-w-lg overflow-hidden rounded-2xl bg-white shadow-2xl">
        <div className="flex items-start justify-between border-b border-slate-100 px-6 py-5">
          <div><h3 className="text-lg font-bold text-slate-900">{title}</h3><p className="mt-1 text-sm text-slate-500">{subtitle}</p></div>
          <button onClick={onClose} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><X size={18}/></button>
        </div>
        {children}
      </motion.div>
    </div>
  );
}

export default function Users() {
  const [activeTab, setActiveTab] = useState('Users');
  const [users, setUsers] = useState([]);
  const [totalUsers, setTotalUsers] = useState(0);
  const [activeUsers, setActiveUsers] = useState(0);
  const [inactiveUsers, setInactiveUsers] = useState(0);
  const [page, setPage] = useState(1);
  const [pageCount, setPageCount] = useState(1);
  const [roleList, setRoleList] = useState([]);
  const [rolesLoading, setRolesLoading] = useState(true);
  const [activityRows, setActivityRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [search, setSearch] = useState('');
  const [statusFilter, setStatusFilter] = useState('All');
  const [showFilter, setShowFilter] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const usersRequestId = useRef(0);
  const [modal, setModal] = useState('');
  const [selectedUser, setSelectedUser] = useState(null);
  const [selectedRole, setSelectedRole] = useState(null);
  const [roleToDelete, setRoleToDelete] = useState(null);
  const [deletingRole, setDeletingRole] = useState(false);
  const [menuUser, setMenuUser] = useState(null);
  const [newUser, setNewUser] = useState({ name: '', email: '', password: '', role: 'Viewer', department: 'Operations' });
  const [newRole, setNewRole] = useState({ name: '', desc: '' });
  const [permissionRole, setPermissionRole] = useState('Inventory Manager');
  const [permissions, setPermissions] = useState(initialPermissions);
  const [notice, setNotice] = useState('');
  const [error, setError] = useState('');

  useEffect(() => {
    const timer = window.setTimeout(() => setSearchQuery(search), 250);
    return () => window.clearTimeout(timer);
  }, [search]);

  const loadUsers = useCallback(async () => {
    const requestId = ++usersRequestId.current;
    setLoading(true);
    setError('');
    try {
      const params = { page, limit: 20 };
      if (searchQuery.trim()) params.search = searchQuery.trim();
      if (statusFilter !== 'All') params.status = statusFilter;
      const response = await usersAPI.getAll(params);
      if (requestId !== usersRequestId.current) return;
      setUsers(response.data.users.map(toUserRow));
      setTotalUsers(response.data.total);
      setActiveUsers(response.data.active);
      setInactiveUsers(response.data.inactive);
      setPageCount(Math.max(1, response.data.pages));
    } catch (requestError) {
      if (requestId !== usersRequestId.current) return;
      setError(requestError.response?.data?.message || 'Unable to load users.');
    } finally {
      if (requestId === usersRequestId.current) setLoading(false);
    }
  }, [page, searchQuery, statusFilter]);

  const loadRolesAndActivity = useCallback(async () => {
    setRolesLoading(true);
    try {
      const [rolesResult, activityResult] = await Promise.allSettled([
        usersAPI.getRoles(), usersAPI.getActivity(),
      ]);
      if (rolesResult.status === 'fulfilled') {
        const fetchedRoles = rolesResult.value.data.roles;
        setRoleList(fetchedRoles);
        const activeRole = fetchedRoles.find((role) => role.name === permissionRole)
          || fetchedRoles.find((role) => role.name === 'Viewer')
          || fetchedRoles[0];
        if (activeRole) {
          setPermissionRole(activeRole.name);
          setPermissions(toPermissions(activeRole));
        }
      } else {
        setRoleList([]);
        setError(rolesResult.reason.response?.data?.message || 'Unable to load roles.');
      }
      if (activityResult.status === 'fulfilled') {
        setActivityRows(activityResult.value.data.activity);
      } else {
        setError(activityResult.reason.response?.data?.message || 'Unable to load activity logs.');
      }
    } finally {
      setRolesLoading(false);
    }
  }, [permissionRole]);

  useEffect(() => { loadUsers(); }, [loadUsers]);
  useEffect(() => { loadRolesAndActivity(); }, [loadRolesAndActivity]);

  const filteredUsers = useMemo(() => users.filter((u) => {
    const q = searchQuery.toLowerCase();
    const matches = `${u.name} ${u.email} ${u.role} ${u.department}`.toLowerCase().includes(q);
    return matches && (statusFilter === 'All' || u.status === statusFilter);
  }), [users, searchQuery, statusFilter]);
  const activeCount = activeUsers;
  const inactiveCount = inactiveUsers;
  const defaultRole = roleList.find((role) => role.name === 'Viewer')?.name || '';

  useEffect(() => {
    if (
      modal === 'user' &&
      !selectedUser &&
      defaultRole &&
      !roleList.some((role) => role.name === newUser.role)
    ) {
      setNewUser((current) => ({ ...current, role: defaultRole }));
    }
  }, [modal, selectedUser, defaultRole, roleList, newUser.role]);

  const notify = (message) => { setNotice(message); window.setTimeout(() => setNotice(''), 2600); };
  const requestError = (err) => err.response?.data?.message || 'The request could not be completed.';
  const saveUser = async (e) => {
    e.preventDefault();
    setError('');
    try {
      const payload = { ...newUser };
      if (selectedUser && !payload.password) delete payload.password;
      if (selectedUser) {
        await usersAPI.update(selectedUser.id, payload);
        notify('User details updated');
      } else {
        await usersAPI.create(payload);
        notify('User added successfully');
      }
      await Promise.all([loadUsers(), loadRolesAndActivity()]);
      setModal('');
      setSelectedUser(null);
      setNewUser({ name: '', email: '', password: '', role: defaultRole, department: 'Operations' });
    } catch (err) {
      setError(requestError(err));
    }
  };
  const openEdit = (user) => { setSelectedUser(user); setNewUser({ name: user.name, email: user.email, password: '', role: user.role, department: user.department || 'Operations' }); setModal('user'); setMenuUser(null); };
  const toggleStatus = async (user) => {
    try {
      await usersAPI.update(user.id, { status: user.status === 'Active' ? 'Inactive' : 'Active' });
      setMenuUser(null);
      await Promise.all([loadUsers(), loadRolesAndActivity()]);
      notify(`${user.name}'s account status updated`);
    } catch (err) { setError(requestError(err)); }
  };
  const removeUser = async (user) => {
    try {
      await usersAPI.delete(user.id);
      setMenuUser(null);
      await Promise.all([loadUsers(), loadRolesAndActivity()]);
      notify('User removed');
    } catch (err) { setError(requestError(err)); }
  };
  const saveRole = async (e) => {
    e.preventDefault();
    setError('');
    try {
      if (selectedRole) {
        await usersAPI.updateRole(selectedRole._id, newRole);
      } else {
        await usersAPI.createRole({ ...newRole, permissions: [] });
      }
      setNewRole({ name: '', desc: '' });
      setSelectedRole(null);
      setModal('');
      await Promise.all([loadRolesAndActivity(), loadUsers()]);
      notify(selectedRole ? 'Role updated' : 'New role created');
    } catch (err) { setError(requestError(err)); }
  };
  const openNewRole = () => {
    setSelectedRole(null);
    setNewRole({ name: '', desc: '' });
    setError('');
    setModal('role');
  };
  const openEditRole = (role) => {
    setSelectedRole(role);
    setNewRole({ name: role.name, desc: role.desc || '' });
    setError('');
    setModal('role');
  };
  const removeRole = async () => {
    if (!roleToDelete) return;
    setDeletingRole(true);
    setError('');
    try {
      await usersAPI.deleteRole(roleToDelete._id);
      setRoleToDelete(null);
      await loadRolesAndActivity();
      notify('Role deleted');
    } catch (err) {
      setError(requestError(err));
      setRoleToDelete(null);
    } finally {
      setDeletingRole(false);
    }
  };
  const togglePermission = (module, index) => setPermissions(prev => ({ ...prev, [module]: prev[module].map((v, i) => i === index ? !v : v) }));
  const savePermissions = async () => {
    const role = roleList.find((item) => item.name === permissionRole);
    if (!role) return;
    try {
      await usersAPI.updateRole(role._id, {
        permissions: permissionModules.map(({ name }) => ({
          module: name,
          actions: permissionTypes.filter((_, index) => permissions[name]?.[index]),
        })),
      });
      await loadRolesAndActivity();
      notify('Role permissions saved');
    } catch (err) { setError(requestError(err)); }
  };
  const exportActivity = () => {
    const columns = ['User', 'Action', 'Target', 'Type', 'Date'];
    const rows = activityRows.map((row) => [
      row.actor?.name || 'Deleted user',
      row.action,
      row.target,
      row.type,
      new Date(row.createdAt).toISOString(),
    ]);
    const csv = [columns, ...rows]
      .map((row) => row.map((value) => `"${String(value).replace(/"/g, '""')}"`).join(','))
      .join('\r\n');
    const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8' }));
    const link = document.createElement('a');
    link.href = url;
    link.download = 'user-activity.csv';
    link.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="min-h-full space-y-5 pb-8 text-slate-800">
      {error && <div role="alert" className="rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">{error}</div>}
      {loading && <div className="rounded-xl border border-slate-200 bg-white px-4 py-3 text-sm text-slate-500">Loading user and role data...</div>}
      {/* Access overview banner */}
      <section className="grid grid-cols-1 gap-4 rounded-2xl border border-violet-100 bg-gradient-to-r from-[#f1eaff] via-[#f5f3ff] to-[#e9eaff] p-4 lg:grid-cols-[1.55fr_repeat(4,minmax(130px,1fr))] lg:items-center lg:p-5">
        <div className="flex items-center gap-4 px-1 lg:px-3">
          <div className="hidden h-24 w-24 shrink-0 items-center justify-center rounded-3xl bg-gradient-to-br from-violet-200 to-indigo-100 text-violet-700 shadow-inner sm:flex"><ShieldCheck size={54} strokeWidth={1.5}/></div>
          <div><p className="text-xl font-extrabold leading-tight text-slate-900">Secure Access,<br/><span className="text-violet-700">Right Responsibility</span></p><p className="mt-2 max-w-xs text-sm leading-5 text-slate-600">Control who can access what in your inventory system.</p></div>
        </div>
        <StatCard icon={UsersIcon} label="Total Users" value={totalUsers} tone="blue"/>
        <StatCard icon={Check} label="Active Users" value={activeCount} tone="green"/>
        <StatCard icon={X} label="Inactive Users" value={inactiveCount} tone="rose"/>
        <StatCard icon={Layers} label="Total Roles" value={roleList.length} tone="violet"/>
      </section>

      {/* Tabs */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-200 pb-2">
        {[
          { label: 'Users', icon: UsersIcon }, { label: 'Roles', icon: Briefcase },
          { label: 'Permissions', icon: ShieldCheck }, { label: 'Activity Logs', icon: History },
        ].map(({ label, icon: Icon }) => (
          <button key={label} onClick={() => setActiveTab(label)} className={`inline-flex items-center gap-2 rounded-xl px-5 py-3 text-sm font-semibold transition ${activeTab === label ? 'bg-gradient-to-r from-violet-600 to-violet-700 text-white shadow-md shadow-violet-200' : 'text-slate-600 hover:bg-white hover:text-violet-700'}`}><Icon size={17}/>{label}</button>
        ))}
      </div>

      {activeTab === 'Users' && (
        <div className="grid grid-cols-1 gap-5 2xl:grid-cols-[minmax(0,1fr)_310px]">
          <section className="min-w-0 rounded-2xl border border-slate-200 bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,.05)] sm:p-5">
            <div className="mb-5 flex flex-col justify-between gap-4 xl:flex-row xl:items-center">
              <div><h2 className="text-lg font-bold text-slate-900">Users <span className="text-slate-400">({totalUsers})</span></h2><p className="mt-1 text-sm text-slate-500">Manage system users, their roles, and access status.</p></div>
              <div className="flex flex-wrap items-center gap-2">
                <div className="relative min-w-[210px] flex-1 xl:w-64 xl:flex-none"><Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" size={17}/><input value={search} onChange={e => { setSearch(e.target.value); setPage(1); }} placeholder="Search users by name, email or role..." className="h-10 w-full rounded-xl border border-slate-200 bg-white pl-10 pr-3 text-xs outline-none transition focus:border-violet-400 focus:ring-4 focus:ring-violet-50"/></div>
                <div className="relative"><button onClick={() => setShowFilter(v => !v)} className="flex h-10 items-center gap-2 rounded-xl border border-slate-200 px-3 text-sm text-slate-600 hover:border-violet-300 hover:text-violet-700"><Filter size={16}/><span className="hidden sm:inline">Filter</span></button>{showFilter && <div className="absolute right-0 z-20 mt-2 w-40 rounded-xl border border-slate-200 bg-white p-2 shadow-xl">{['All','Active','Inactive'].map(s => <button key={s} onClick={() => { setStatusFilter(s); setPage(1); setShowFilter(false); }} className={`block w-full rounded-lg px-3 py-2 text-left text-sm ${statusFilter === s ? 'bg-violet-50 font-semibold text-violet-700' : 'text-slate-600 hover:bg-slate-50'}`}>{s} users</button>)}</div>}</div>
                <button disabled={rolesLoading || !roleList.length} onClick={() => { setSelectedUser(null); setNewUser({ name: '', email: '', password: '', role: defaultRole, department: 'Operations' }); setError(''); setModal('user'); }} className="inline-flex h-10 items-center gap-2 rounded-xl bg-gradient-to-r from-violet-600 to-violet-700 px-4 text-sm font-semibold text-white shadow-md shadow-violet-200 transition hover:-translate-y-0.5 hover:shadow-lg disabled:cursor-not-allowed disabled:opacity-50"><Plus size={17}/>{rolesLoading ? 'Loading roles...' : 'Add User'}</button>
              </div>
            </div>
            <div className="overflow-x-auto rounded-xl border border-slate-100">
              <table className="w-full min-w-[850px] text-left">
                <thead className="bg-slate-50 text-[11px] font-bold uppercase tracking-wide text-slate-500"><tr><th className="px-4 py-3"><input type="checkbox" aria-label="Select all users" className="rounded border-slate-300 accent-violet-600"/></th><th className="px-3 py-3">User</th><th className="px-3 py-3">Role</th><th className="px-3 py-3">Department</th><th className="px-3 py-3">Status</th><th className="px-3 py-3">Last Login</th><th className="px-3 py-3 text-right">Actions</th></tr></thead>
                <tbody className="divide-y divide-slate-100">
                  {filteredUsers.map(user => <tr key={user.id} className="group transition hover:bg-violet-50/40">
                    <td className="px-4 py-3.5"><input type="checkbox" aria-label={`Select ${user.name}`} className="rounded border-slate-300 accent-violet-600"/></td>
                    <td className="px-3 py-3.5"><div className="flex items-center gap-3"><div className={`flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold ${colorMap[user.color] || colorMap.violet}`}>{user.initials}</div><div className="min-w-0"><p className="whitespace-nowrap text-[13px] font-bold text-slate-800">{user.name}</p><p className="mt-0.5 whitespace-nowrap text-[11px] text-slate-500">{user.email}</p></div></div></td>
                    <td className="px-3 py-3.5"><span className={`inline-flex whitespace-nowrap rounded-full px-2.5 py-1 text-[11px] font-semibold ${roleBadge[user.role] || 'bg-violet-100 text-violet-700'}`}>{user.role}</span></td>
                    <td className="px-3 py-3.5"><span className="inline-flex items-center gap-2 whitespace-nowrap text-xs text-slate-600"><Briefcase size={15} className="text-slate-400"/>{user.department}</span></td>
                    <td className="px-3 py-3.5"><span className={`inline-flex items-center gap-1.5 rounded-full px-2.5 py-1 text-[11px] font-semibold ${user.status === 'Active' ? 'bg-emerald-50 text-emerald-700' : 'bg-rose-50 text-rose-600'}`}><span className={`h-1.5 w-1.5 rounded-full ${user.status === 'Active' ? 'bg-emerald-500' : 'bg-rose-500'}`}/>{user.status}</span></td>
                    <td className="whitespace-nowrap px-3 py-3.5 text-xs text-slate-600">{user.login}</td>
                    <td className="px-3 py-3.5"><div className="flex items-center justify-end gap-1"><button title="Edit user" onClick={() => openEdit(user)} className="rounded-lg p-2 text-slate-400 hover:bg-violet-100 hover:text-violet-700"><Pencil size={15}/></button><div className="relative"><button title="More actions" onClick={() => setMenuUser(menuUser === user.id ? null : user.id)} className="rounded-lg p-2 text-slate-400 hover:bg-slate-100 hover:text-slate-700"><MoreVertical size={16}/></button>{menuUser === user.id && <div className="absolute right-0 z-30 mt-1 w-40 rounded-xl border border-slate-200 bg-white p-1.5 shadow-xl"><button onClick={() => toggleStatus(user)} className="w-full rounded-lg px-3 py-2 text-left text-xs text-slate-700 hover:bg-slate-50">{user.status === 'Active' ? 'Deactivate user' : 'Activate user'}</button><button onClick={() => removeUser(user)} className="w-full rounded-lg px-3 py-2 text-left text-xs text-rose-600 hover:bg-rose-50">Remove user</button></div>}</div></div></td>
                  </tr>)}
                  {filteredUsers.length === 0 && <tr><td colSpan="7" className="px-4 py-12 text-center text-sm text-slate-500">No users match your search.</td></tr>}
                </tbody>
              </table>
            </div>
            <div className="mt-4 flex items-center justify-between text-xs text-slate-500"><span>Showing {totalUsers ? (page - 1) * 20 + 1 : 0}–{Math.min(page * 20, totalUsers)} of {totalUsers} users</span><div className="flex items-center gap-2"><button onClick={() => setPage((current) => Math.max(1, current - 1))} disabled={page <= 1} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Previous</button><span>Page {page} of {pageCount}</span><button onClick={() => setPage((current) => Math.min(pageCount, current + 1))} disabled={page >= pageCount} className="rounded-lg border border-slate-200 px-3 py-1.5 disabled:opacity-40">Next</button></div></div>
          </section>
          <aside className="space-y-5">
            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,.04)]"><h3 className="mb-3 flex items-center gap-2 font-bold text-slate-900"><span className="rounded-lg bg-violet-100 p-1.5 text-violet-700"><Activity size={16}/></span>Quick Actions</h3><div className="space-y-2"><QuickAction icon={Plus} label="Create New Role" onClick={openNewRole}/><QuickAction icon={ShieldCheck} label="Assign Permissions" onClick={() => setActiveTab('Permissions')}/><QuickAction icon={Mail} label="Invite User" onClick={() => { setSelectedUser(null); setNewUser({ name: '', email: '', password: '', role: defaultRole, department: 'Operations' }); setError(''); setModal('user'); }}/></div></div>
            <div className="rounded-2xl border border-violet-100 bg-white p-4 shadow-[0_8px_28px_rgba(15,23,42,.04)]"><h3 className="mb-4 font-bold text-slate-900">Role Overview</h3><div className="flex items-center gap-3"><div className="relative h-32 w-32 shrink-0 rounded-full" style={{ background: 'conic-gradient(#a855f7 0 14.28%, #60a5fa 14.28% 28.56%, #f59e0b 28.56% 42.84%, #f472b6 42.84% 57.12%, #2dd4bf 57.12% 71.4%, #34d399 71.4% 85.68%, #a1a1aa 85.68% 100%)' }}><div className="absolute inset-5 flex flex-col items-center justify-center rounded-full bg-white"><span className="text-2xl font-extrabold text-slate-900">{roleList.length}</span><span className="text-[11px] text-slate-500">Roles</span></div></div><div className="min-w-0 flex-1 space-y-2">{roleList.slice(0, 7).map((r, i) => <div key={r._id} className="flex items-center justify-between gap-2 text-[11px]"><span className="flex min-w-0 items-center gap-2 truncate text-slate-600"><span className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: ['#a855f7','#60a5fa','#f59e0b','#f472b6','#2dd4bf','#34d399','#a1a1aa'][i % 7] }}/>{r.name}</span><b className="text-slate-800">{r.users}</b></div>)}</div></div></div>
            <div className="rounded-2xl border border-slate-200 bg-gradient-to-br from-slate-900 to-[#20204e] p-4 text-white"><div className="flex items-center gap-2 text-violet-200"><Lock size={17}/><span className="text-xs font-semibold uppercase tracking-wider">Security tip</span></div><p className="mt-2 text-sm font-semibold">Give every team member only the access they need.</p><p className="mt-1 text-xs leading-5 text-slate-300">Review permissions regularly to keep inventory operations secure.</p></div>
          </aside>
        </div>
      )}

      {activeTab === 'Roles' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold text-slate-900">Roles & Responsibilities</h2><p className="mt-1 text-sm text-slate-500">Create role profiles that match your inventory team's responsibilities.</p></div><button onClick={openNewRole} className="inline-flex items-center justify-center gap-2 rounded-xl bg-violet-600 px-4 py-2.5 text-sm font-semibold text-white hover:bg-violet-700"><Plus size={17}/>Create New Role</button></div>
          {roleList.length === 0 && !rolesLoading && <p className="rounded-xl bg-slate-50 p-4 text-sm text-slate-500">No roles are available. Refresh the page or check your administrator access.</p>}
          <div className="grid gap-4 md:grid-cols-2 xl:grid-cols-3">{roleList.map((role, i) => <div key={role._id} className="rounded-2xl border border-slate-200 p-4 transition hover:-translate-y-1 hover:border-violet-200 hover:shadow-lg"><div className="flex items-start justify-between"><div className={`rounded-xl p-3 ${colorMap[roleColors[i % roleColors.length]]}`}><ShieldCheck size={21}/></div><div className="flex gap-1"><button title="Edit permissions" onClick={() => { setPermissionRole(role.name); setPermissions(toPermissions(role)); setActiveTab('Permissions'); }} className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-700"><ShieldCheck size={15}/></button><button title="Edit role" onClick={() => openEditRole(role)} className="rounded-lg p-2 text-slate-400 hover:bg-violet-50 hover:text-violet-700"><Pencil size={15}/></button>{!role.isSystem && <button title="Delete role" onClick={() => setRoleToDelete(role)} className="rounded-lg p-2 text-slate-400 hover:bg-rose-50 hover:text-rose-600"><Trash2 size={15}/></button>}</div></div><h3 className="mt-4 font-bold text-slate-900">{role.name}</h3><p className="mt-1 min-h-[40px] text-xs leading-5 text-slate-500">{role.desc}</p><div className="mt-4 flex items-center justify-between border-t border-slate-100 pt-3"><span className="text-xs text-slate-500">Assigned users</span><span className="rounded-full bg-slate-100 px-2.5 py-1 text-xs font-bold text-slate-700">{role.users}</span></div></div>)}</div>
        </section>
      )}

      {activeTab === 'Permissions' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm">
          <div className="mb-5 flex flex-col justify-between gap-4 lg:flex-row lg:items-center"><div><h2 className="text-lg font-bold text-slate-900">Permission Matrix</h2><p className="mt-1 text-sm text-slate-500">Control module-level access for each role.</p></div><div className="flex flex-wrap items-center gap-2"><label className="text-xs font-semibold text-slate-500">SELECT ROLE</label><select value={permissionRole} onChange={e => { const role = roleList.find((item) => item.name === e.target.value); setPermissionRole(e.target.value); if (role) setPermissions(toPermissions(role)); }} className="h-10 rounded-xl border border-slate-200 bg-white px-3 text-sm font-medium outline-none focus:border-violet-400">{roleList.map(r => <option key={r._id}>{r.name}</option>)}</select><button onClick={savePermissions} className="h-10 rounded-xl bg-violet-600 px-4 text-sm font-semibold text-white hover:bg-violet-700">Save Changes</button></div></div>
          <div className="mb-4 flex flex-wrap items-center gap-2 rounded-xl bg-violet-50 px-4 py-3 text-xs text-violet-800"><ShieldCheck size={17}/><span>Editing persisted access rules for <b>{permissionRole}</b>.</span></div>
          <div className="overflow-x-auto rounded-xl border border-slate-100"><table className="w-full min-w-[780px] text-left"><thead className="bg-slate-50"><tr><th className="px-4 py-3 text-xs font-bold uppercase tracking-wide text-slate-500">Inventory module</th>{permissionTypes.map(p => <th key={p} className="px-3 py-3 text-center text-xs font-bold text-slate-500">{p}</th>)}</tr></thead><tbody className="divide-y divide-slate-100">{permissionModules.map(({ name, icon: Icon }) => <tr key={name} className="hover:bg-slate-50/70"><td className="px-4 py-3 text-sm font-semibold text-slate-700"><span className="flex items-center gap-2.5"><span className="rounded-lg bg-slate-100 p-2 text-slate-500"><Icon size={15}/></span>{name}</span></td>{permissionTypes.map((p, i) => <td key={p} className="px-3 py-3 text-center"><button aria-label={`${p} permission for ${name}`} onClick={() => togglePermission(name, i)} className={`mx-auto flex h-6 w-6 items-center justify-center rounded-md border transition ${permissions[name]?.[i] ? 'border-violet-600 bg-violet-600 text-white' : 'border-slate-300 bg-white text-transparent hover:border-violet-400'}`}><Check size={14}/></button></td>)}</tr>)}</tbody></table></div>
          <div className="mt-4 flex flex-wrap gap-4 text-xs text-slate-500"><span className="flex items-center gap-2"><span className="h-3 w-3 rounded bg-violet-600"/>Allowed</span><span className="flex items-center gap-2"><span className="h-3 w-3 rounded border border-slate-300 bg-white"/>Not allowed</span></div>
        </section>
      )}

      {activeTab === 'Activity Logs' && (
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm"><div className="mb-5 flex flex-col justify-between gap-3 sm:flex-row sm:items-center"><div><h2 className="text-lg font-bold text-slate-900">User Activity Logs</h2><p className="mt-1 text-sm text-slate-500">Review persisted user and role management changes.</p></div><button onClick={exportActivity} className="inline-flex items-center gap-2 rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600 hover:bg-slate-50"><Download size={16}/>Export Logs</button></div><div className="divide-y divide-slate-100">{activityRows.map((row) => <div key={row._id} className="flex flex-col gap-3 py-4 sm:flex-row sm:items-center"><div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-violet-50 text-violet-700"><Activity size={18}/></div><div className="min-w-0 flex-1"><p className="text-sm font-semibold text-slate-800">{row.actor?.name || 'Deleted user'} <span className="font-normal text-slate-500">{row.action}</span></p><p className="mt-1 text-xs text-slate-500">Target: {row.target}</p></div><span className="w-fit rounded-full bg-slate-100 px-2.5 py-1 text-[11px] font-semibold text-slate-600">{row.type}</span><span className="flex items-center gap-1.5 whitespace-nowrap text-xs text-slate-500"><Clock size={14}/>{new Date(row.createdAt).toLocaleString()}</span></div>)}{activityRows.length === 0 && <p className="py-8 text-center text-sm text-slate-500">No activity has been recorded yet.</p>}</div></section>
      )}

      <AnimatePresence>{notice && <motion.div initial={{ opacity: 0, y: 15 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 10 }} className="fixed bottom-6 right-6 z-[60] flex items-center gap-2 rounded-xl bg-slate-900 px-4 py-3 text-sm font-medium text-white shadow-xl"><CheckCircle size={17} className="text-emerald-400"/>{notice}</motion.div>}</AnimatePresence>

      {modal === 'user' && <Modal title={selectedUser ? 'Edit User' : 'Add New User'} subtitle="Set up the user's profile and inventory access." onClose={() => { setModal(''); setSelectedUser(null); setError(''); }}><form onSubmit={saveUser} className="space-y-4 p-6">{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<FormField label="Full name"><input required value={newUser.name} onChange={e => setNewUser({ ...newUser, name: e.target.value })} placeholder="Enter full name" className="modal-input"/></FormField><FormField label="Email address"><input required type="email" value={newUser.email} onChange={e => setNewUser({ ...newUser, email: e.target.value })} placeholder="name@company.com" className="modal-input"/></FormField><FormField label={selectedUser ? 'New password (optional)' : 'Temporary password'}><input required={!selectedUser} type="password" minLength="6" value={newUser.password} onChange={e => setNewUser({ ...newUser, password: e.target.value })} autoComplete="new-password" className="modal-input" placeholder={selectedUser ? 'Leave blank to keep current password' : 'At least 6 characters'}/></FormField><div className="grid gap-4 sm:grid-cols-2"><FormField label="Assign role"><select required disabled={rolesLoading || !roleList.length} value={roleList.some((role) => role.name === newUser.role) ? newUser.role : ''} onChange={e => setNewUser({ ...newUser, role: e.target.value })} className="modal-input disabled:cursor-wait disabled:bg-slate-100"><option value="">{rolesLoading ? 'Loading roles...' : 'Choose a role'}</option>{roleList.map(r => <option key={r._id} value={r.name}>{r.name}</option>)}</select></FormField><FormField label="Department"><select value={newUser.department} onChange={e => setNewUser({ ...newUser, department: e.target.value })} className="modal-input">{['Management','Inventory','Procurement','Sales','Warehouse','Finance','Operations'].map(d => <option key={d}>{d}</option>)}</select></FormField></div><div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModal('')} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" disabled={rolesLoading || !roleList.length} className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700 disabled:opacity-50">{selectedUser ? 'Save Changes' : 'Add User'}</button></div></form></Modal>}
      {modal === 'role' && <Modal title={selectedRole ? 'Edit Role' : 'Create New Role'} subtitle="Define a role for a specific inventory responsibility." onClose={() => { setModal(''); setSelectedRole(null); setError(''); }}><form onSubmit={saveRole} className="space-y-4 p-6">{error && <p role="alert" className="rounded-lg bg-rose-50 p-3 text-sm text-rose-700">{error}</p>}<FormField label="Role name"><input required disabled={selectedRole?.isSystem} value={newRole.name} onChange={e => setNewRole({ ...newRole, name: e.target.value })} placeholder="e.g. Stock Supervisor" className="modal-input disabled:bg-slate-100"/></FormField><FormField label="Description"><textarea rows="3" value={newRole.desc} onChange={e => setNewRole({ ...newRole, desc: e.target.value })} placeholder="Describe what this role is responsible for..." className="modal-input resize-none"/></FormField>{!selectedRole && <div className="rounded-xl bg-violet-50 p-3 text-xs leading-5 text-violet-800"><KeyRound size={15} className="mb-1"/>You can configure module permissions for this role in the Permissions tab after creating it.</div>}<div className="flex justify-end gap-2 border-t border-slate-100 pt-4"><button type="button" onClick={() => setModal('')} className="rounded-xl border border-slate-200 px-4 py-2.5 text-sm font-semibold text-slate-600">Cancel</button><button type="submit" className="rounded-xl bg-violet-600 px-5 py-2.5 text-sm font-semibold text-white hover:bg-violet-700">{selectedRole ? 'Save Changes' : 'Create Role'}</button></div></form></Modal>}
      <ConfirmDialog
        open={Boolean(roleToDelete)}
        title="Delete role?"
        message={roleToDelete ? `Delete "${roleToDelete.name}"? Roles assigned to users cannot be deleted.` : ''}
        onConfirm={removeRole}
        onCancel={() => setRoleToDelete(null)}
        loading={deletingRole}
      />
    </div>
  );
}

function StatCard({ icon: Icon, label, value, tone }) {
  const tones = { blue: 'bg-blue-100 text-blue-700', green: 'bg-emerald-100 text-emerald-700', rose: 'bg-rose-100 text-rose-600', violet: 'bg-violet-100 text-violet-700' };
  return <div className="rounded-2xl border border-white/80 bg-white/85 p-4 shadow-sm backdrop-blur"><div className={`mb-2 flex h-9 w-9 items-center justify-center rounded-xl ${tones[tone]}`}><Icon size={19}/></div><p className="text-xs font-medium text-slate-500">{label}</p><p className="mt-0.5 text-2xl font-extrabold tracking-tight text-slate-900">{value}</p></div>;
}
function QuickAction({ icon: Icon, label, onClick }) { return <button onClick={onClick} className="flex w-full items-center gap-3 rounded-xl border border-violet-100 px-3 py-2.5 text-left text-xs font-semibold text-slate-700 transition hover:border-violet-300 hover:bg-violet-50 hover:text-violet-700"><Icon size={17} className="text-violet-700"/>{label}<Plus size={14} className="ml-auto text-violet-400"/></button>; }
function FormField({ label, children }) { return <label className="block"><span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>{children}</label>; }
