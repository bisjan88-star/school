import { useStore } from '@/store/useStore';
import { formatCurrency } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { cloudBackup } from '@/lib/cloud-backup';
import { useRef, useState } from 'react';

export const ReportsTab = () => {
  const { students, transactions, classes, school } = useStore();
  const { user } = useAuth();
  const [selectedReportTab, setSelectedReportTab] = useState('collection');
  const [filterPeriod, setFilterPeriod] = useState('today');
  const [filterClass, setFilterClass] = useState('All');
  const [customStartDate, setCustomStartDate] = useState('');
  const [customEndDate, setCustomEndDate] = useState('');
  const [showExport, setShowExport] = useState(false);
  const [pendingFilterClass, setPendingFilterClass] = useState('All');
  const pendingRef = useRef<HTMLDivElement>(null);

  // Format date helper
  const parseDate = (dateStr: string) => {
    const parts = dateStr.split('-');
    return new Date(Number(parts[0]), Number(parts[1]) - 1, Number(parts[2]));
  };

  // Filter transactions based on period
  const getFilteredTransactions = () => {
    const today = new Date();
    const now = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-' + String(today.getDate()).padStart(2, '0');
    const startOfMonth = today.getFullYear() + '-' + String(today.getMonth() + 1).padStart(2, '0') + '-01';
    
    let startDate = now;
    let endDate = now;

    switch (filterPeriod) {
      case 'today':
        startDate = endDate = now;
        break;
      case 'this-month':
        startDate = startOfMonth;
        endDate = now;
        break;
      case 'custom':
        if (customStartDate && customEndDate) {
          startDate = customStartDate;
          endDate = customEndDate;
        }
        break;
    }

    return transactions
      .filter((t: any) => {
        const txDate = t.date;
        return txDate >= startDate && txDate <= endDate;
      })
      .sort((a: any, b: any) => new Date(b.date).getTime() - new Date(a.date).getTime());
  };

  // Calculate summary stats
  const filteredTx = getFilteredTransactions();
  const totalCollected = filteredTx.reduce((sum: number, t: any) => sum + t.amount, 0);
  const cashTotal = filteredTx
    .filter((t: any) => t.paymentMode === 'Cash')
    .reduce((sum: number, t: any) => sum + t.amount, 0);
  const upiTotal = filteredTx
    .filter((t: any) => t.paymentMode === 'UPI')
    .reduce((sum: number, t: any) => sum + t.amount, 0);

  // Pending dues
  const getPendingDues = () => {
    const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
    const pending = students.filter((student: any) => {
      const hasPaid = transactions.some(
        (t: any) => t.studentId === student.id && 
        t.months.includes(currentMonth)
      );
      return !hasPaid;
    });
    return pending;
  };

  const pendingStudents = getPendingDues()
    .filter((s: any) => selectedPendingClass === 'All' || s.className === selectedPendingClass)
    .sort((a: any, b: any) => a.name.localeCompare(b.name));

  return (
    <div className="space-y-6 pb-20">
      {/* Report Sub-Tabs */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-4 mb-6">
        <div className="grid grid-cols-2 gap-2">
          <button
            onClick={() => setSelectedReportTab('collection')}
            className={selectedReportTab === 'collection' 
              ? 'bg-primary text-white font-medium text-sm rounded-lg px-4 py-2.5'
              : 'text-sm text-gray-600 font-medium rounded-lg px-4 py-2.5 hover:bg-gray-50'}
          >
            Fee Collection
          </button>
          <button
            onClick={() => setSelectedReportTab('pending')}
            className={selectedReportTab === 'pending'
              ? 'bg-primary text-white font-medium text-sm rounded-lg px-4 py-2.5'
              : 'text-sm text-gray-600 font-medium rounded-lg px-4 py-2.5 hover:bg-gray-50'}
          >
            Pending Dues
          </button>
        </div>
      </div>

      {/* Fee Collection Sub-tab */}
      {selectedReportTab === 'collection' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {/* Filter Controls */}
          <div className="grid grid-cols-1 gap-3 md:grid-cols-3 mb-5">
            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Filter by Period</label>
              <div className="grid grid-cols-3 gap-2">
                <button
                  onClick={() => setFilterPeriod('today')}
                  className={filterPeriod === 'today'
                    ? 'flex-1 py-2 rounded-lg bg-primary text-white font-medium text-sm'
                    : 'flex-1 py-2 rounded-lg bg-white text-gray-600 font-medium text-sm border border-gray-300'}
                >
                  Today
                </button>
                <button
                  onClick={() => setFilterPeriod('this-month')}
                  className={filterPeriod === 'this-month'
                    ? 'flex-1 py-2 rounded-lg bg-primary text-white font-medium text-sm'
                    : 'flex-1 py-2 rounded-lg bg-white text-gray-600 font-medium text-sm border border-gray-300'}
                >
                  This Month
                </button>
                <button
                  onClick={() => setFilterPeriod('custom')}
                  className={filterPeriod === 'custom'
                    ? 'flex-1 py-2 rounded-lg bg-white text-primary font-medium text-sm border border-primary'
                    : 'flex-1 py-2 rounded-lg bg-white text-gray-600 font-medium text-sm border border-gray-300'}
                >
                  Custom
                </button>
              </div>
            </div>

            <div id="custom-date-filter" style={{display: filterPeriod === 'custom' ? 'block' : 'none'}}>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Custom Date Range</label>
              <div className="grid grid-cols-2 gap-3">
                <input
                  type="date"
                  value={customStartDate}
                  onChange={(e) => setCustomStartDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
                />
                <input
                  type="date"
                  value={customEndDate}
                  onChange={(e) => setCustomEndDate(e.target.value)}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
                />
              </div>
            </div>

            <div>
              <label className="block text-xs font-medium text-gray-700 mb-1.5">Payment Mode</label>
              <div className="grid grid-cols-3 gap-2">
                <label 
                  className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none"
                  onClick={() => {}}>
                  <svg className="w-4 h-4 text-emerald-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-3 4l-6-6m6 6l6-6m7.1-5.9a2.5 2.5 0 112.452 3.057L.495 6.69a2.5 2.5 0 111.505-3.968L12 9.75l7.555-3.088a2.5 2.5 0 112.452 3.058l-8 3.3a2.5 2.5 0 01-2.437-.551H5"/>
                  </svg>
                  All
                </label>
                <label 
                  className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none">
                  <svg className="w-4 h-4 text-emerald-500 fill-none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.16 16.838A9.966 9.966 0 0112 19.977c3.018 0 6.048-.135 8.984-.378a5.991 5.991 0 01-.016-3.03 5.99 5.99 0 00-8.978-.385 5.992 5.992 0 00-1.013.088A9.958 9.958 0 003 12.977a5.986 5.986 0 01-.016 3.03z"/>
                  </svg>
                  Cash
                </label>
                <label 
                  className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none">
                  <svg className="w-4 h-4 text-emerald-500 fill-none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.16 16.838A9.966 9.966 0 0112 19.977c3.018 0 6.048-.135 8.984-.378a5.991 5.991 0 01-.016-3.03 5.99 5.99 0 00-8.978-.385 5.992 5.992 0 00-1.013.088A9.958 9.958 0 003 12.977a5.986 5.986 0 01-.016 3.03z"/>
                  </svg>
                  UPI
                </label>
              </div>
            </div>
          </div>

          {/* Summary Cards */}
          <div className="grid grid-cols-2 gap-4 mb-6">
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Collected</div>
              <div className="text-2xl font-bold text-emerald-700">{formatCurrency(totalCollected)}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Cash</div>
              <div className="text-2xl font-bold">{formatCurrency(cashTotal)}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">UPI</div>
              <div className="text-2xl font-bold">{formatCurrency(upiTotal)}</div>
            </div>
            <div>
              <div className="text-xs font-medium text-gray-500 uppercase tracking-wider">Other</div>
              <div className="text-2xl font-bold">{formatCurrency(totalCollected - cashTotal - upiTotal)}</div>
            </div>
          </div>

          {/* Transactions Table */}
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-gray-100">
              <thead className="bg-gray-50">
                <tr>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Date</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Student</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Amount</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Mode</th>
                  <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Receipt</th>
                </tr>
              </thead>
              <tbody id="report-transactions-table">
                {filteredTx.length === 0 ? (
                  <tr>
                    <td colSpan="5" className="px-4 py-8 text-center text-gray-500">
                      No transactions found for the selected period.
                    </td>
                  </tr>
                ) : (
                  filteredTx.map((tx: any) => (
                    <tr key={tx.id} className="hover:bg-gray-50">
                      <td className="px-4 py-3 font-medium text-gray-900">{tx.date}</td>
                      <td className="px-4 py-3 font-medium text-gray-900">{tx.studentName}</td>
                      <td className="px-4 py-3 text-right font-bold text-emerald-700">{formatCurrency(tx.amount)}</td>
                      <td className="px-4 py-3 text-left font-medium text-gray-600">{tx.paymentMode}</td>
                      <td className="px-4 py-3 text-left">
                        <button
                          onClick={() => /* View receipt */}
                          className="text-emerald-600 underline text-xs hover:underline">
                          View
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          </div>

          {/* Export CSV Button */}
          <button
            onClick={() => setShowExport(true)}
            className="w-full mt-4 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm text-sm flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
            </svg>
            Export CSV
          </button>

          {showExport && (
            <div className="mt-4 p-4 bg-gray-50 rounded-lg">
              <h3 className="text-sm font-medium text-gray-900 mb-3">Export CSV</h3>
              <p className="text-xs text-gray-500">
                CSV export would include: Date, Student Name, Class, Amount, Payment Mode<br />
                <br />
                <button
                  onClick={() => {
                    // In a real app, this would trigger a CSV download
                    alert('CSV export initiated! The file would download automatically.');
                    setShowExport(false);
                  }}
                  className="px-4 py-2 bg-primary text-white rounded-lg hover:bg-primary/90 text-sm">
                  Download CSV
                </button>
                <button
                  onClick={() => setShowExport(false)}
                  className="px-4 py-2 text-gray-700 rounded-lg hover:bg-gray-100 text-sm mt-2">
                  Cancel
                </button>
              </p>
            </div>
          )}
        </div>
      )}

      {/* Pending Dues Sub-tab */}
      {selectedReportTab === 'pending' && (
        <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
          {/* Class Filter */}
          <div className="mb-5">
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Filter by Class</label>
            <select
              value={pendingFilterClass}
              onChange={(e) => setPendingFilterClass(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600">
              <option value="All">All Classes</option>
              {classes.map((c: any) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Pending Dues List */}
          <div>
            {pendingStudents.length === 0 ? (
              <div className="text-center py-8 text-gray-400 text-sm">
                <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
                </svg>
                No pending dues found.
              </div>
            ) : (
              <div className="space-y-3">
                {pendingStudents.map((student: any) => {
                  const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
                  const hasPaidCurrentMonth = transactions.some(
                    (t: any) => t.studentId === student.id && 
                    t.months.includes(currentMonth)
                  );
                  const pendingAmount = hasPaidCurrentMonth ? 0 : student.monthlyFee;

                  return (
                    <div key={student.id} className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="text-base font-bold text-gray-900">{student.name}</h3>
                        <p className="text-sm text-gray-500">Class: {student.className} • Roll: {student.rollNo || '-'}</p>
                        <p className="text-xs text-gray-400">Phone: {student.phone || 'Not provided'}</p>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                          {formatCurrency(pendingAmount)}
                        </span>
                        {hasPaidCurrentMonth ? (
                          <span className="text-xs text-gray-500 mt-1">Up to date</span>
                        ) : (
                          <button
                            onClick={() => {
                              // Open WhatsApp reminder
                              const whatsappUrl = `https://wa.me/${student.phone ? student.phone.replace(/[^\d]/g, '') : ''}?text=Hello%20${student.name}%2C%20this%20is%20a%20reminder%20that%20your%20school%20fee%20of%20${formatCurrency(student.monthlyFee)}%20for%20${new Date().toLocaleDateString('en-IN')}%20is%20pending.%20Please%20pay%20at%20your%20earliest%20convenience.%20Thank%20you.`;
                              window.open(whatsappUrl, '_blank');
                            }}
                            className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1">
                            <svg className="w-3.5 h-3.5" fill="currentColor" viewBox="0 0 24 24">
                              <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-1.03 3.766 3.773-.999z"/>
                            </svg>
                            Send Reminder
                          </button>
                        )}
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
};
