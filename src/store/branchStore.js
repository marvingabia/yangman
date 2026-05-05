import { create } from 'zustand'
import { persist } from 'zustand/middleware'

const DEFAULT_BRANCHES = [
  { id: 'branch-1', name: 'Main Branch',   location: 'Manila',   managerId: '' },
  { id: 'branch-2', name: 'North Branch',  location: 'Quezon City', managerId: '' },
  { id: 'branch-3', name: 'South Branch',  location: 'Makati',   managerId: '' },
  { id: 'branch-4', name: 'East Branch',   location: 'Pasig',    managerId: '' },
]

export const useBranchStore = create(
  persist(
    (set, get) => ({
      branches: DEFAULT_BRANCHES,

      // Sales reports submitted by branch managers
      // { id, branchId, branchName, submittedBy, period, totalSales, totalOrders, items, notes, submittedAt, status }
      reports: [],

      addBranch: (branch) =>
        set((s) => ({ branches: [...s.branches, { ...branch, id: 'branch-' + Date.now() }] })),

      submitReport: (report) =>
        set((s) => ({
          reports: [
            {
              ...report,
              id: 'RPT-' + Date.now(),
              submittedAt: new Date().toISOString(),
              status: 'pending', // pending | reviewed | approved
            },
            ...s.reports,
          ],
        })),

      updateReportStatus: (id, status) =>
        set((s) => ({
          reports: s.reports.map((r) => r.id === id ? { ...r, status } : r),
        })),

      getReportsByBranch: (branchId) => get().reports.filter((r) => r.branchId === branchId),
      getAllReports: () => get().reports,
    }),
    { name: 'yangman-branches' }
  )
)
