import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { useAuthStore } from '../store/authStore'
import { useBranchStore } from '../store/branchStore'
import { BarChart2, Plus, Trash2, Send, CheckCircle, LogOut } from 'lucide-react'
import toast from 'react-hot-toast'

const PERIODS = ['Daily', 'Weekly', 'Monthly']
const GARMENT_TYPES = ['T-Shirt', 'Jersey', 'Polo']

export default function BranchReport() {
  const navigate = useNavigate()
  const { user, logout } = useAuthStore()
  const { branches, reports, submitReport } = useBranchStore()

  const [branchId, setBranchId] = useState('')
  const [period, setPeriod] = useState('Daily')
  const [periodDate, setPeriodDate] = useState(new Date().toISOString().slice(0, 10))
  const [notes, setNotes] = useState('')
  const [items, setItems] = useState([
    { garmentType: 'T-Shirt', size: 'M', color: 'White', qty: 0, unitPrice: 350 },
  ])
  const [submitted, setSubmitted] = useState(false)

  const selectedBranch = branches.find((b) => b.id === branchId)
  const totalOrders = items.reduce((s, i) => s + Number(i.qty), 0)
  const totalSales = items.reduce((s, i) => s + Number(i.qty) * Number(i.unitPrice), 0)

  const addItem = () => setItems([...items, { garmentType: 'T-Shirt', size: 'M', color: 'White', qty: 0, unitPrice: 350 }])
  const removeItem = (i) => setItems(items.filter((_, idx) => idx !== i))
  const updateItem = (i, field, value) => setItems(items.map((item, idx) => idx === i ? { ...item, [field]: value } : item))

  const handleSubmit = (e) => {
    e.preventDefault()
    if (!branchId) { toast.error('Select a branch'); return }
    if (totalOrders === 0) { toast.error('Add at least one item with quantity'); return }
    submitReport({
      branchId,
      branchName: selectedBranch?.name,
      branchLocation: selectedBranch?.location,
      submittedBy: user?.name || user?.email,
      period,
      periodDate,
      totalSales,
      totalOrders,
      items,
      notes,
    })
    toast.success('Report submitted!')
    setSubmitted(true)
  }

  const myReports = reports.filter((r) => r.branchId === branchId).slice(0, 5)

  if (submitted) {
    return (
      <div className="min-h-screen bg-gray-50 flex items-center justify-center px-4">
        <div className="bg-white rounded-2xl p-10 shadow-sm border border-gray-100 text-center max-w-sm w-full">
          <CheckCircle size={48} className="text-green-500 mx-auto mb-4" />
          <h2 className="text-xl font-bold text-gray-800 mb-2">Report Submitted!</h2>
          <p className="text-gray-400 text-sm mb-6">Your sales report has been sent to the main branch for review.</p>
          <div className="space-y-2">
            <button onClick={() => setSubmitted(false)}
              className="w-full py-2.5 rounded-xl bg-[#e94560] hover:bg-[#c73652] text-white text-sm font-medium transition-colors">
              Submit Another Report
            </button>
            <button onClick={() => { logout(); navigate('/login') }}
              className="w-full py-2.5 rounded-xl border border-gray-200 text-gray-600 text-sm hover:bg-gray-50 transition-colors">
              Logout
            </button>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50">
      {/* Header */}
      <div className="bg-[#1a1a2e] text-white px-6 py-4">
        <div className="max-w-3xl mx-auto flex items-center justify-between">
          <div className="flex items-center gap-3">
            <BarChart2 size={22} className="text-[#e94560]" />
            <div>
              <p className="font-bold text-lg">Branch Sales Report</p>
              <p className="text-white/40 text-xs">{user?.name} · {user?.email}</p>
            </div>
          </div>
          <button onClick={() => { logout(); navigate('/login') }}
            className="flex items-center gap-1.5 px-3 py-2 rounded-xl bg-white/10 hover:bg-white/20 text-sm transition-colors">
            <LogOut size={14} /> Logout
          </button>
        </div>
      </div>

      <div className="max-w-3xl mx-auto px-4 py-8 space-y-6">
        <form onSubmit={handleSubmit} className="space-y-5">

          {/* Branch + Period */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
            <h2 className="font-semibold text-gray-800">Report Details</h2>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Branch</label>
                <select value={branchId} onChange={(e) => setBranchId(e.target.value)}
                  className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]">
                  <option value="">Select branch...</option>
                  {branches.map((b) => (
                    <option key={b.id} value={b.id}>{b.name} — {b.location}</option>
                  ))}
                </select>
              </div>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">Period</label>
                <div className="flex gap-2">
                  {PERIODS.map((p) => (
                    <button key={p} type="button" onClick={() => setPeriod(p)}
                      className={'flex-1 py-2 rounded-xl text-sm font-medium border transition-colors ' + (period === p ? 'bg-[#1a1a2e] text-white border-[#1a1a2e]' : 'border-gray-200 hover:border-gray-400')}>
                      {p}
                    </button>
                  ))}
                </div>
              </div>
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1.5">Date</label>
              <input type="date" value={periodDate} onChange={(e) => setPeriodDate(e.target.value)}
                className="w-full px-3 py-2.5 border border-gray-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]" />
            </div>
          </div>

          {/* Sales Items */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100 space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="font-semibold text-gray-800">Sales Items</h2>
              <button type="button" onClick={addItem}
                className="flex items-center gap-1 text-sm text-[#e94560] hover:underline">
                <Plus size={14} /> Add item
              </button>
            </div>

            <div className="space-y-3">
              {items.map((item, i) => (
                <div key={i} className="grid grid-cols-5 gap-2 items-center">
                  <select value={item.garmentType} onChange={(e) => updateItem(i, 'garmentType', e.target.value)}
                    className="col-span-1 px-2 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#e94560]">
                    {GARMENT_TYPES.map((g) => <option key={g}>{g}</option>)}
                  </select>
                  <input value={item.size} onChange={(e) => updateItem(i, 'size', e.target.value)}
                    placeholder="Size" className="px-2 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#e94560]" />
                  <input value={item.color} onChange={(e) => updateItem(i, 'color', e.target.value)}
                    placeholder="Color" className="px-2 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#e94560]" />
                  <input type="number" min="0" value={item.qty} onChange={(e) => updateItem(i, 'qty', e.target.value)}
                    placeholder="Qty" className="px-2 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#e94560]" />
                  <div className="flex items-center gap-1">
                    <input type="number" min="0" value={item.unitPrice} onChange={(e) => updateItem(i, 'unitPrice', e.target.value)}
                      placeholder="Price" className="flex-1 px-2 py-2 border border-gray-200 rounded-lg text-xs focus:outline-none focus:ring-1 focus:ring-[#e94560]" />
                    {items.length > 1 && (
                      <button type="button" onClick={() => removeItem(i)} className="text-gray-300 hover:text-red-400">
                        <Trash2 size={14} />
                      </button>
                    )}
                  </div>
                </div>
              ))}
            </div>

            <div className="text-xs text-gray-400 text-right">
              Columns: Type · Size · Color · Qty · Unit Price (₱)
            </div>

            {/* Totals */}
            <div className="border-t pt-3 flex justify-between items-center">
              <div className="text-sm text-gray-500">
                Total items sold: <span className="font-semibold text-gray-800">{totalOrders}</span>
              </div>
              <div className="text-lg font-bold text-gray-900">
                ₱{totalSales.toLocaleString()}
              </div>
            </div>
          </div>

          {/* Notes */}
          <div className="bg-white rounded-2xl p-5 shadow-sm border border-gray-100">
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Notes (optional)</label>
            <textarea value={notes} onChange={(e) => setNotes(e.target.value)} rows={3}
              placeholder="Any remarks, issues, or highlights for this period..."
              className="w-full px-4 py-2.5 border border-gray-200 rounded-xl text-sm resize-none focus:outline-none focus:ring-2 focus:ring-[#e94560]/30 focus:border-[#e94560]" />
          </div>

          <button type="submit"
            className="w-full flex items-center justify-center gap-2 bg-[#e94560] hover:bg-[#c73652] text-white font-semibold py-3.5 rounded-xl transition-colors">
            <Send size={16} /> Submit Report to Main Branch
          </button>
        </form>

        {/* Past reports for this branch */}
        {branchId && myReports.length > 0 && (
          <div className="bg-white rounded-2xl shadow-sm border border-gray-100 overflow-hidden">
            <div className="px-6 py-4 border-b border-gray-100">
              <h2 className="font-semibold text-gray-800">Recent Reports — {selectedBranch?.name}</h2>
            </div>
            <div className="divide-y divide-gray-50">
              {myReports.map((r) => (
                <div key={r.id} className="px-6 py-3 flex items-center justify-between">
                  <div>
                    <p className="text-sm font-medium text-gray-800">{r.period} · {r.periodDate}</p>
                    <p className="text-xs text-gray-400">Submitted by {r.submittedBy}</p>
                  </div>
                  <div className="flex items-center gap-3">
                    <span className="text-sm font-semibold text-gray-800">₱{r.totalSales.toLocaleString()}</span>
                    <span className={`inline-flex items-center px-2 py-0.5 rounded-full text-xs font-medium ${
                      r.status === 'approved' ? 'bg-green-100 text-green-700' :
                      r.status === 'reviewed' ? 'bg-blue-100 text-blue-700' :
                      'bg-yellow-100 text-yellow-700'}`}>
                      {r.status}
                    </span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
