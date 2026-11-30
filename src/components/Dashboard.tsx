import { useStore } from '@/store/useStore';
import { formatCurrency, numberToWordsINR } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { cloudBackup } from '@/lib/cloud-backup';

export const Dashboard = () => {
  const { school, students, transactions, isCloudSynced, lastSynced } = useStore();
  const { user } = useAuth();

  // Compute dashboard stats
  const totalStudents = students.length;
  
  const today = new Date().toISOString().split('T')[0];
  const todayCollection = transactions
    .filter((t) => t.date === today)
    .reduce((sum, t) => sum + t.amount, 0);
    
  const currentYear = new Date().getFullYear();
  const currentMonth = String(new Date().getMonth() + 1).padStart(2, '0');
  const monthlyCollection = transactions
    .filter((t) => t.date.startsWith(`${currentYear}-${currentMonth}`))
    .reduce((sum, t) => sum + t.amount, 0);
  
  let totalPendingFees = 0;
  students.forEach((student) => {
    // Simple pending calculation: students who haven't paid current month
    const hasPaidCurrentMonth = transactions.some(
      (t) => t.studentId === student.id && 
            t.months.includes(`${currentYear}-${currentMonth}`) &&
            t.paymentMode !== 'Pending'
    );
    if (!hasPaidCurrentMonth) {
      totalPendingFees += student.monthlyFee;
    }
  });

  // Recent collections (last 5)
  const recentCollections = transactions
    .sort((a, b) => b.timestamp - a.timestamp)
    .slice(0, 5);

  return (
    <div className="space-y-6 pb-20">
      {/* School Header */}
      <header className="bg-gradient-to-r from-emerald-800 to-emerald-700 text-white rounded-2xl p-5 shadow-lg mb-6">
        <div className="flex items-center justify-between">
          <div>
            <span className="inline-block px-2.5 py-0.5 rounded-full text-xs font-semibold bg-emerald-600/60 border border-emerald-500 text-emerald-100 mb-1">
              Academic Session {school.academicSession}
            </span>
            <h1 className="text-xl font-bold tracking-tight">{school.name}</h1>
            <p className="text-sm text-emerald-100/90">{school.tagline}</p>
          </div>
          {school.logoBase64 ? (
            <img 
              src={`data:image/png;base64,${school.logoBase64}`}
              alt="School Logo" 
              className="w-12 h-12 rounded-full border-2 border-white object-cover bg-white shrink-0" 
            />
          ) : (
            <div className="w-12 h-12 rounded-full bg-white/10 flex items-center justify-center text-emerald-100 font-bold">
              S
            </div>
          )}
        </div>
      </header>

      {/* Summary Cards Grid */}
      <div className="grid grid-cols-2 gap-4">
        {/* Total Students Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Students</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
              </svg>
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-gray-900">{totalStudents}</div>
            <span className="text-sm text-gray-400">Enrolled students</span>
          </div>
        </div>

        {/* Today's Collection Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Today's Collection</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 8h6M9 12h6M9 6h6m-6 10h3l4-5M9 6v12"/>
              </svg>
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-emerald-700">{formatCurrency(todayCollection)}</div>
            <span className="text-xs text-gray-400">₹ today</span>
          </div>
        </div>

        {/* Monthly Collection Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Monthly Collection</span>
            <div className="p-2 rounded-lg bg-emerald-50 text-emerald-700">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 17v-2m3 2v-4m3 4v-6m2 10H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"/>
              </svg>
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-emerald-700">{formatCurrency(monthlyCollection)}</div>
            <span className="text-xs text-gray-400">This month ₹</span>
          </div>
        </div>

        {/* Total Pending Fees Card */}
        <div className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 flex flex-col justify-between">
          <div className="flex items-center justify-between">
            <span className="text-xs font-medium text-gray-500 uppercase tracking-wider">Total Pending</span>
            <div className="p-2 rounded-lg bg-red-50 text-red-600">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </div>
          </div>
          <div>
            <div className="text-3xl font-bold text-red-600">{formatCurrency(totalPendingFees)}</div>
            <span className="text-xs text-red-400 font-medium">Pending dues</span>
          </div>
        </div>
      </div>

      {/* Quick Action Buttons */}
      <div className="grid grid-cols-2 gap-4 mb-6">
        <button 
          onClick={() => /* Open Add Student Modal */}
          className="w-full bg-emerald-700 hover:bg-emerald-800 text-white font-semibold py-3 px-4 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition active:scale-98">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
          </svg>
          <span>+ Add Student</span>
        </button>

        <button 
          onClick={() => /* Open Collect Fee Modal */}
          className="w-full bg-emerald-600 hover:bg-emerald-700 text-white font-semibold py-3 px-4 rounded-xl shadow-sm flex items-center justify-center space-x-2 transition active:scale-98">
          <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
          <span>Collect Fee</span>
        </button>
      </div>

      {/* Recent Collections List */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5">
        <div className="flex items-center justify-between mb-4">
          <h2 className="text-base font-bold text-gray-800 flex items-center gap-1.5">
            <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 9V7a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            Recent Collections
          </h2>
          <button 
            onClick={() => /* View all */}
            className="text-xs text-emerald-700 font-semibold hover:underline">
            View All →
          </button>
        </div>

        {recentCollections.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            No fee payments recorded yet.
          </div>
        ) : (
          <div className="divide-y divide-gray-100">
            {recentCollections.map((tx) => (
              <div 
                key={tx.id}
                className="py-3 flex items-center justify-between rounded-lg hover:bg-gray-50 cursor-pointer transition"
                onClick={() => /* View receipt */}>
                <div className="flex items-center space-x-3">
                  <div className="w-10 h-10 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-sm shrink-0">
                    {tx.studentName ? tx.studentName.charAt(0) : 'S'}
                  </div>
                  <div>
                    <div className="text-sm font-semibold text-gray-900">{tx.studentName}</div>
                    <div className="text-xs text-gray-500">Class: {tx.className} • Roll: {tx.rollNo || '-'}</div>
                  </div>
                </div>
                <div className="text-right">
                  <div className="text-sm font-bold text-emerald-700">+{formatCurrency(tx.amount)}</div>
                  <div className="text-[11px] text-gray-400 flex items-center justify-end gap-1">
                    <span className="inline-block px-1.5 py-0.2 rounded bg-gray-100 text-gray-600 font-medium">{tx.paymentMode}</span>
                    <span>{tx.date}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
};
