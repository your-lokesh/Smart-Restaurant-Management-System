import React, { useState, useEffect, useCallback } from 'react';
import {
  Users,
  Search,
  Filter,
  RefreshCw,
  Phone,
  Mail,
  Clock,
  DollarSign,
  Calendar,
  CheckCircle2,
  AlertCircle,
} from 'lucide-react';
import { StaffMember, fetchStaffList } from '../api/staff';
import { useAuth } from '../context/AuthContext';

export const StaffManagementPage: React.FC = () => {
  const { token } = useAuth();
  const [staff, setStaff] = useState<StaffMember[]>([]);
  const [isLoading, setIsLoading] = useState<boolean>(true);
  const [error, setError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [selectedRole, setSelectedRole] = useState<string>('ALL');

  const loadStaff = useCallback(async () => {
    setIsLoading(true);
    setError(null);
    try {
      const data = await fetchStaffList(token);
      setStaff(data);
    } catch (err: unknown) {
      setError(err instanceof Error ? err.message : 'Failed to load staff roster.');
    } finally {
      setIsLoading(false);
    }
  }, [token]);

  useEffect(() => {
    loadStaff();
  }, [loadStaff]);

  const filteredStaff = staff.filter((s) => {
    const fullName = `${s.firstName} ${s.lastName}`.toLowerCase();
    const matchesSearch =
      fullName.includes(searchQuery.toLowerCase()) ||
      s.employeeId.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.user.email.toLowerCase().includes(searchQuery.toLowerCase()) ||
      s.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesRole = selectedRole === 'ALL' || s.user.role.name === selectedRole;
    return matchesSearch && matchesRole;
  });

  const getRoleBadgeColor = (roleName: string) => {
    switch (roleName) {
      case 'ADMIN':
        return 'bg-rose-500/15 border-rose-500/30 text-rose-400';
      case 'MANAGER':
        return 'bg-purple-500/15 border-purple-500/30 text-purple-400';
      case 'CASHIER':
        return 'bg-emerald-500/15 border-emerald-500/30 text-emerald-400';
      case 'WAITER':
        return 'bg-sky-500/15 border-sky-500/30 text-sky-400';
      case 'KITCHEN':
        return 'bg-amber-500/15 border-amber-500/30 text-amber-400';
      default:
        return 'bg-neutral-500/15 border-neutral-500/30 text-neutral-400';
    }
  };

  return (
    <div className="space-y-6 max-w-7xl mx-auto pb-12">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 p-6 rounded-2xl bg-[#0c0d12] border border-[#1e2029]">
        <div>
          <div className="flex items-center gap-2">
            <span className="text-[10px] font-mono tracking-widest text-[#ff6200] uppercase font-bold px-2 py-0.5 rounded bg-[#ff6200]/10 border border-[#ff6200]/30">
              Personnel Roster
            </span>
            <span className="text-xs font-mono text-neutral-400">• Version 10.0</span>
          </div>
          <h1 className="text-2xl font-black text-white tracking-tight mt-1 flex items-center gap-2.5">
            <Users className="w-6 h-6 text-[#ff6200]" /> Staff & Shift Management
          </h1>
          <p className="text-xs text-neutral-400 mt-0.5">
            Live personnel directory, duty shifts, hourly compensation, and role-based assignments
          </p>
        </div>

        <button
          onClick={loadStaff}
          disabled={isLoading}
          className="px-4 py-2 rounded-xl bg-[#141620] border border-[#262939] text-xs font-semibold text-neutral-200 hover:text-white hover:border-[#ff6200]/50 transition flex items-center gap-2 self-start sm:self-auto"
        >
          <RefreshCw className={`w-3.5 h-3.5 ${isLoading ? 'animate-spin text-[#ff6200]' : ''}`} />
          <span>Refresh Roster</span>
        </button>
      </div>

      {/* Summary KPI Tiles */}
      <div className="grid grid-cols-2 sm:grid-cols-4 gap-4">
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Total Personnel</span>
          <p className="text-2xl font-bold font-mono text-white mt-1">{staff.length}</p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Active Status</span>
          <p className="text-2xl font-bold font-mono text-emerald-400 mt-1">
            {staff.filter((s) => s.status === 'ACTIVE').length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Service Waiters</span>
          <p className="text-2xl font-bold font-mono text-sky-400 mt-1">
            {staff.filter((s) => s.user.role.name === 'WAITER').length}
          </p>
        </div>
        <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029]">
          <span className="text-[10px] font-mono text-neutral-400 uppercase">Culinary Chefs</span>
          <p className="text-2xl font-bold font-mono text-amber-400 mt-1">
            {staff.filter((s) => s.user.role.name === 'KITCHEN').length}
          </p>
        </div>
      </div>

      {/* Search and Filters */}
      <div className="p-4 rounded-xl bg-[#0c0d12] border border-[#1e2029] flex flex-col sm:flex-row gap-3">
        <div className="relative flex-1">
          <Search className="w-4 h-4 text-neutral-500 absolute left-3.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search by name, ID, position, or email..."
            className="w-full pl-10 pr-4 py-2 rounded-lg bg-[#141620] border border-[#242738] text-xs text-white placeholder-neutral-500 focus:outline-none focus:border-[#ff6200]"
          />
        </div>

        <div className="flex items-center gap-2 overflow-x-auto pb-1 sm:pb-0">
          <Filter className="w-3.5 h-3.5 text-neutral-400 shrink-0" />
          {['ALL', 'ADMIN', 'MANAGER', 'CASHIER', 'WAITER', 'KITCHEN'].map((role) => (
            <button
              key={role}
              onClick={() => setSelectedRole(role)}
              className={`px-3 py-1.5 rounded-lg text-xs font-mono uppercase whitespace-nowrap transition ${
                selectedRole === role
                  ? 'bg-[#ff6200] text-black font-bold'
                  : 'bg-[#141620] border border-[#242738] text-neutral-300 hover:text-white'
              }`}
            >
              {role}
            </button>
          ))}
        </div>
      </div>

      {error && (
        <div className="p-4 rounded-xl bg-rose-500/10 border border-rose-500/30 flex items-center gap-3 text-xs text-rose-400">
          <AlertCircle className="w-4 h-4 shrink-0" />
          <span>{error}</span>
        </div>
      )}

      {/* Staff Grid */}
      {isLoading ? (
        <div className="p-12 text-center text-xs text-neutral-500">Loading personnel roster...</div>
      ) : filteredStaff.length === 0 ? (
        <div className="p-12 rounded-2xl bg-[#0c0d12] border border-[#1e2029] text-center text-neutral-500 text-xs">
          No personnel match your search criteria.
        </div>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredStaff.map((member) => (
            <div
              key={member.id}
              className="p-5 rounded-2xl bg-[#0c0d12] border border-[#1e2029] hover:border-[#ff6200]/30 transition space-y-4 shadow-card-dark"
            >
              <div className="flex items-start justify-between">
                <div>
                  <div className="flex items-center gap-2">
                    <span className="text-[10px] font-mono px-2 py-0.5 rounded bg-[#171924] border border-[#26293a] text-neutral-300">
                      {member.employeeId}
                    </span>
                    <span
                      className={`text-[10px] font-mono font-bold px-2 py-0.5 rounded-full border ${getRoleBadgeColor(
                        member.user.role.name
                      )}`}
                    >
                      {member.user.role.displayName}
                    </span>
                  </div>
                  <h3 className="text-base font-bold text-white mt-1.5">
                    {member.firstName} {member.lastName}
                  </h3>
                  <p className="text-xs text-[#ff8533] font-medium">{member.position}</p>
                </div>

                <div className="flex items-center gap-1 text-[10px] font-mono px-2 py-0.5 rounded bg-emerald-500/10 border border-emerald-500/30 text-emerald-400">
                  <CheckCircle2 className="w-3 h-3" />
                  {member.status}
                </div>
              </div>

              <div className="space-y-2 text-xs border-t border-[#1a1d28] pt-3 text-neutral-300">
                <div className="flex items-center gap-2">
                  <Mail className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                  <span className="truncate font-mono text-[11px]">{member.user.email}</span>
                </div>
                <div className="flex items-center gap-2">
                  <Phone className="w-3.5 h-3.5 text-neutral-500 shrink-0" />
                  <span className="font-mono text-[11px]">{member.phone}</span>
                </div>
                <div className="flex items-center justify-between pt-1">
                  <div className="flex items-center gap-1.5 text-neutral-400 text-[11px]">
                    <Clock className="w-3.5 h-3.5 text-neutral-500" />
                    <span>Shift: <strong className="text-neutral-200">{member.shift}</strong></span>
                  </div>
                  <div className="flex items-center gap-1 text-[11px] font-mono text-emerald-400 font-semibold">
                    <DollarSign className="w-3.5 h-3.5" />
                    <span>₹{member.hourlyRate.toFixed(2)}/hr</span>
                  </div>
                </div>
              </div>

              <div className="border-t border-[#1a1d28] pt-2 text-[10px] font-mono text-neutral-500 flex items-center justify-between">
                <span className="flex items-center gap-1">
                  <Calendar className="w-3 h-3" /> Hired: {new Date(member.hireDate).toLocaleDateString()}
                </span>
                <span>User: @{member.user.username}</span>
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
};
