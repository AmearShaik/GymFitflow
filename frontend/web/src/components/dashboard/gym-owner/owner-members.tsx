"use client";

import React, { useMemo, useState } from "react";
import {
  ArrowUpDown,
  ChevronLeft,
  ChevronRight,
  Snowflake,
  RefreshCw,
  UserPlus,
  Users,
  Eye,
} from "lucide-react";
import {
  Badge,
  Button,
  Card,
  EmptyState,
  Input,
  Modal,
  Select,
} from "@/components/ui/primitives";
import { Member, MembershipPlan } from "@/types/fitflow";
import { formatCurrency } from "@/lib/utils";
import { useApp } from "@/components/providers/theme-provider";

interface OwnerMembersProps {
  members: Member[];
  plans: MembershipPlan[];
  selectedBranch: string;
  searchQuery: string;
  onAddMember: (member: Member) => void;
  onUpdateMemberStatus: (id: string, status: Member["status"]) => void;
  selectedMember: Member | null;
  onSelectMember: (m: Member | null) => void;
}

export function OwnerMembers({
  members,
  plans,
  selectedBranch,
  searchQuery,
  onAddMember,
  onUpdateMemberStatus,
  selectedMember,
  onSelectMember,
}: OwnerMembersProps) {
  const { showToast } = useApp();
  const [statusFilter, setStatusFilter] = useState("all");
  const [sortBy, setSortBy] = useState<"name" | "visits" | "expiry">("name");
  const [sortAsc, setSortAsc] = useState(true);
  const [page, setPage] = useState(1);
  const [addOpen, setAddOpen] = useState(false);

  const [newName, setNewName] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPhone, setNewPhone] = useState("");
  const [newPlanId, setNewPlanId] = useState(plans[0]?.id ?? "mp-vip");
  const [newGoal, setNewGoal] = useState("Strength & Conditioning");

  const pageSize = 5;

  const filtered = useMemo(() => {
    const q = searchQuery.toLowerCase();
    const list = members.filter((m) => {
      const branchOk = selectedBranch === "all" || m.branchName === selectedBranch;
      const statusOk = statusFilter === "all" || m.status === statusFilter;
      const searchOk =
        !q ||
        m.name.toLowerCase().includes(q) ||
        m.memberCode.toLowerCase().includes(q) ||
        m.email.toLowerCase().includes(q);
      return branchOk && statusOk && searchOk;
    });

    list.sort((a, b) => {
      let cmp = 0;
      if (sortBy === "name") cmp = a.name.localeCompare(b.name);
      else if (sortBy === "visits") cmp = a.totalVisits - b.totalVisits;
      else cmp = a.expiryDate.localeCompare(b.expiryDate);
      return sortAsc ? cmp : -cmp;
    });
    return list;
  }, [members, selectedBranch, statusFilter, searchQuery, sortBy, sortAsc]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const paginated = filtered.slice((page - 1) * pageSize, page * pageSize);

  const handleCreateMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newName.trim() || !newEmail.trim()) return;
    const chosenPlan = plans.find((p) => p.id === newPlanId) ?? plans[0];
    const created: Member = {
      id: `mem-${Date.now()}`,
      memberCode: `FF-${Math.floor(1100 + Math.random() * 800)}`,
      name: newName.trim(),
      email: newEmail.trim(),
      phone: newPhone.trim() || "+91 98450 10199",
      branchId: "br-downtown",
      branchName: selectedBranch === "all" ? "Indiranagar Flagship" : selectedBranch,
      planId: chosenPlan.id,
      planName: chosenPlan.name,
      status: "active",
      joinDate: "2026-12-11",
      expiryDate: "2027-01-11",
      lastCheckIn: "Never",
      attendanceStreak: 0,
      totalVisits: 0,
      trainerName: "Coach Meera Sharma",
      goal: newGoal,
      weightKg: 75,
      bodyFatPct: 17,
      pendingBalance: 0,
      avatarColor: "#B7F34A",
    };
    onAddMember(created);
    setNewName("");
    setNewEmail("");
    setNewPhone("");
    setAddOpen(false);
    showToast({
      title: "Member registered (Demo)",
      description: `${created.name} (${created.memberCode}) added to local state.`,
      variant: "success",
    });
  };

  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-bold text-[var(--text-main)]">Member Management</h1>
          <p className="text-sm text-[var(--text-secondary)]">
            Search, filter, sort, register, and inspect member profiles.
          </p>
        </div>
        <div className="flex flex-wrap items-center gap-2">
          <Select
            value={statusFilter}
            onChange={(e) => {
              setStatusFilter(e.target.value);
              setPage(1);
            }}
            aria-label="Filter members by status"
          >
            <option value="all">All Statuses</option>
            <option value="active">Active</option>
            <option value="expiring">Expiring</option>
            <option value="frozen">Frozen</option>
            <option value="expired">Expired</option>
          </Select>
          <Button
            variant="outline"
            size="sm"
            onClick={() => {
              setSortBy((prev) => (prev === "name" ? "visits" : prev === "visits" ? "expiry" : "name"));
            }}
          >
            <ArrowUpDown className="h-3.5 w-3.5" />
            Sort: {sortBy}
          </Button>
          <Button
            variant="outline"
            size="sm"
            onClick={() => setSortAsc((v) => !v)}
          >
            {sortAsc ? "Asc" : "Desc"}
          </Button>
          <Button onClick={() => setAddOpen(true)}>
            <UserPlus className="h-4 w-4" />
            Add Member
          </Button>
        </div>
      </div>

      <Card className="overflow-hidden">
        {paginated.length === 0 ? (
          <div className="p-6">
            <EmptyState
              icon={Users}
              title="No members match your filters"
              description="Try clearing the search term or switching the status/branch filter."
            />
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-[var(--border-color)] bg-[var(--bg-secondary)] text-xs uppercase text-[var(--text-secondary)]">
                <tr>
                  <th className="px-5 py-3.5">Member</th>
                  <th className="px-5 py-3.5">Branch</th>
                  <th className="px-5 py-3.5">Plan</th>
                  <th className="px-5 py-3.5">Expiry</th>
                  <th className="px-5 py-3.5">Visits</th>
                  <th className="px-5 py-3.5">Status</th>
                  <th className="px-5 py-3.5 text-right">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-[var(--border-color)]">
                {paginated.map((m) => (
                  <tr key={m.id} className="hover:bg-[var(--bg-elevated)]/40">
                    <td className="px-5 py-3.5">
                      <div className="flex items-center gap-3">
                        <div
                          className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full text-xs font-bold text-[#0B0F0E]"
                          style={{ backgroundColor: m.avatarColor }}
                        >
                          {m.name.split(" ").map((p) => p[0]).join("")}
                        </div>
                        <div>
                          <p className="font-semibold text-[var(--text-main)]">{m.name}</p>
                          <p className="text-xs text-[var(--text-secondary)]">
                            {m.memberCode} • {m.email}
                          </p>
                        </div>
                      </div>
                    </td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{m.branchName}</td>
                    <td className="px-5 py-3.5 font-medium">{m.planName}</td>
                    <td className="px-5 py-3.5 text-[var(--text-secondary)]">{m.expiryDate}</td>
                    <td className="px-5 py-3.5">{m.totalVisits}</td>
                    <td className="px-5 py-3.5">
                      <Badge
                        variant={
                          m.status === "active"
                            ? "success"
                            : m.status === "expiring"
                            ? "warning"
                            : m.status === "frozen"
                            ? "info"
                            : "error"
                        }
                      >
                        {m.status}
                      </Badge>
                    </td>
                    <td className="px-5 py-3.5 text-right">
                      <Button variant="outline" size="sm" onClick={() => onSelectMember(m)}>
                        <Eye className="h-3.5 w-3.5" />
                        Details
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}

        {/* Pagination */}
        <div className="flex items-center justify-between border-t border-[var(--border-color)] px-5 py-3 text-xs text-[var(--text-secondary)]">
          <span>
            Showing {paginated.length} of {filtered.length} members
          </span>
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              disabled={page <= 1}
              onClick={() => setPage((p) => Math.max(1, p - 1))}
            >
              <ChevronLeft className="h-3.5 w-3.5" />
            </Button>
            <span>
              Page {page} of {totalPages}
            </span>
            <Button
              variant="outline"
              size="sm"
              disabled={page >= totalPages}
              onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
            >
              <ChevronRight className="h-3.5 w-3.5" />
            </Button>
          </div>
        </div>
      </Card>

      {/* Add Member Modal */}
      <Modal
        open={addOpen}
        onClose={() => setAddOpen(false)}
        title="Register New Member"
        subtitle="Adds a member to local mock state."
      >
        <form onSubmit={handleCreateMember} className="space-y-4">
          <div>
            <label className="text-xs font-medium text-[var(--text-secondary)]">Full Name</label>
            <Input value={newName} onChange={(e) => setNewName(e.target.value)} required placeholder="e.g. Siddharth Rao" className="mt-1.5" />
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Email</label>
              <Input value={newEmail} onChange={(e) => setNewEmail(e.target.value)} required type="email" placeholder="siddharth@example.in" className="mt-1.5" />
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Phone</label>
              <Input value={newPhone} onChange={(e) => setNewPhone(e.target.value)} placeholder="+91 98450 10190" className="mt-1.5" />
            </div>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Membership Plan</label>
              <Select value={newPlanId} onChange={(e) => setNewPlanId(e.target.value)} className="mt-1.5 w-full">
                {plans.map((p) => (
                  <option key={p.id} value={p.id}>
                    {p.name} ({formatCurrency(p.price)})
                  </option>
                ))}
              </Select>
            </div>
            <div>
              <label className="text-xs font-medium text-[var(--text-secondary)]">Primary Goal</label>
              <Input value={newGoal} onChange={(e) => setNewGoal(e.target.value)} className="mt-1.5" />
            </div>
          </div>
          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={() => setAddOpen(false)}>Cancel</Button>
            <Button type="submit">Create Member</Button>
          </div>
        </form>
      </Modal>

      {/* Member Detail Modal */}
      <Modal
        open={Boolean(selectedMember)}
        onClose={() => onSelectMember(null)}
        title={selectedMember ? `${selectedMember.name} (${selectedMember.memberCode})` : "Member"}
        subtitle={selectedMember ? `${selectedMember.branchName} • ${selectedMember.planName}` : undefined}
        maxWidth="max-w-2xl"
      >
        {selectedMember && (
          <div className="space-y-5">
            <div className="flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-[var(--border-color)] bg-[var(--bg-secondary)] p-4">
              <div className="flex items-center gap-3">
                <div
                  className="flex h-12 w-12 items-center justify-center rounded-full text-sm font-bold text-[#0B0F0E]"
                  style={{ backgroundColor: selectedMember.avatarColor }}
                >
                  {selectedMember.name.split(" ").map((p) => p[0]).join("")}
                </div>
                <div>
                  <p className="font-bold text-[var(--text-main)]">{selectedMember.name}</p>
                  <p className="text-xs text-[var(--text-secondary)]">
                    {selectedMember.email} • {selectedMember.phone}
                  </p>
                </div>
              </div>
              <Badge variant={selectedMember.status === "active" ? "success" : "warning"}>
                {selectedMember.status}
              </Badge>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Visits / Streak</p>
                <p className="text-base font-bold mt-1">
                  {selectedMember.totalVisits} ({selectedMember.attendanceStreak}d)
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Weight / Body Fat</p>
                <p className="text-base font-bold mt-1">
                  {selectedMember.weightKg}kg / {selectedMember.bodyFatPct}%
                </p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Trainer</p>
                <p className="text-sm font-semibold mt-1 truncate">{selectedMember.trainerName}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3">
                <p className="text-[11px] text-[var(--text-secondary)]">Pending Dues</p>
                <p className="text-base font-bold mt-1 text-[#F5B942]">
                  {formatCurrency(selectedMember.pendingBalance)}
                </p>
              </div>
            </div>

            <div className="grid sm:grid-cols-2 gap-3 text-xs">
              <div className="rounded-xl border border-[var(--border-color)] p-3.5 space-y-1.5">
                <p className="font-semibold text-[var(--text-main)]">Recent Workout & Progress</p>
                <p className="text-[var(--text-secondary)]">Goal: {selectedMember.goal}</p>
                <p className="text-[var(--text-secondary)]">Last check-in: {selectedMember.lastCheckIn}</p>
                <p className="text-[var(--text-secondary)]">Joined: {selectedMember.joinDate}</p>
              </div>
              <div className="rounded-xl border border-[var(--border-color)] p-3.5 space-y-1.5">
                <p className="font-semibold text-[var(--text-main)]">Membership Controls (Demo)</p>
                <div className="flex flex-wrap gap-2 pt-1">
                  <Button
                    size="sm"
                    onClick={() => {
                      onUpdateMemberStatus(selectedMember.id, "active");
                      onSelectMember({ ...selectedMember, status: "active", pendingBalance: 0 });
                    }}
                  >
                    <RefreshCw className="h-3.5 w-3.5" />
                    Renew / Activate
                  </Button>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      const nextStatus = selectedMember.status === "frozen" ? "active" : "frozen";
                      onUpdateMemberStatus(selectedMember.id, nextStatus);
                      onSelectMember({ ...selectedMember, status: nextStatus });
                    }}
                  >
                    <Snowflake className="h-3.5 w-3.5" />
                    {selectedMember.status === "frozen" ? "Unfreeze" : "Freeze Plan"}
                  </Button>
                </div>
              </div>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}

