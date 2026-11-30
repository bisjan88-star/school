import { useStore } from '@/store/useStore';
import { formatCurrency, numberToWordsINR } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { cloudBackup } from '@/lib/cloud-backup';
import { useRef, useState } from 'react';

export const FeesTab = () => {
  const { students, classes, transactions, school } = useStore();
  const { user } = useAuth();
  const [searchQuery, setSearchQuery] = useState('');
  const [selectedClass, setSelectedClass] = useState('All');
  const [selectedStatus, setSelectedStatus] = useState('All');
  const [showCollectFee, setShowCollectFee] = useState(false);
  const [collectFeeData, setCollectFeeData] = useState({
    studentId: '',
    studentName: '',
    className: '',
    monthlyFee: 0,
    months: ['Current Month'],
    paymentMode: 'Cash' as 'Cash' | 'UPI' | 'Bank Transfer',
    date: new Date().toISOString().split('T')[0],
    remarks: ''
  });
  const [showReceipt, setShowReceipt] = useState(false);
  const [currentReceipt, setCurrentReceipt] = useState<{
    transaction: any;
    student: any;
    school: any;
  } | null>(null);
  const receiptRef = useRef<HTMLDivElement>(null);

  // Filter students
  const filteredStudents = students.filter((student) => {
    const matchesSearch = 
      student.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
      student.rollNo.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesClass = selectedClass === 'All' || student.className === selectedClass;
    const matchesStatus = 
      selectedStatus === 'All' ? true : 
      selectedStatus === 'Paid' ? 
        transactions.some((t: any) => t.studentId === student.id && 
          t.months.includes(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`)) :
        selectedStatus === 'Pending' ? 
          !transactions.some((t: any) => t.studentId === student.id && 
            t.months.includes(`${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`)) :
          true;
    return matchesSearch && matchesClass && matchesStatus;
  });

  // Handle collect fee
  const handleCollectFee = async () => {
    const { 
      studentId, studentName, className, monthlyFee, 
      months, paymentMode, date, remarks 
    } = collectFeeData;

    // Add transaction
    useStore.getState().addTransaction({
      studentId,
      studentName,
      fatherName: '',
      className,
      rollNo: '',
      phone: students.find((s: any) => s.id === studentId)?.phone || '',
      amount: monthlyFee * months.length,
      months: months,
      paymentMode,
      date,
      remarks,
    });

    // Generate receipt data
    const tx = useStore.getState().transactions[useStore.getState().transactions.length - 1];
    const student = students.find((s: any) => s.id === studentId);

    setCurrentReceipt({
      transaction: tx,
      student,
      school,
    });
    setShowReceipt(true);
    setShowCollectFee(false);
  };

  // Print receipt
  const printReceipt = () => {
    if (receiptRef.current && currentReceipt) {
      const printWindow = window.open('', '_blank');
      if (printWindow) {
        printWindow.document.write(`
          <html><head><title>Receipt Print</title>
          <style>
            @page { size: A4; margin: 20mm; }
            body { font-family: 'Segoe UI', sans-serif; font-size: 14pt; color: #000; }
            .receipt { width: 100%; max-width: 210mm; margin: 0 auto; }
            .no-print { display: none; }
          </style></head><body>
          ${receiptRef.current.innerHTML}
          <script>window.print(); window.close();</script></body></html>
        `);
        printWindow.document.close();
      }
    }
  };

  // Share on WhatsApp
  const shareWhatsApp = () => {
    if (!currentReceipt) return;
    
    const { transaction, student, school } = currentReceipt;
    const phone = student?.phone || '';
    const amount = formatCurrency(transaction.amount);
    const mode = transaction.paymentMode;
    const receiptNo = transaction.receiptNo;
    const date = new Date(transaction.date).toLocaleDateString('en-IN');

    const receiptText = `*School Fee Receipt*

School: ${school.name}
Receipt No: ${receiptNo}
Date: ${date}
Student: ${student.name}
Class: ${student.className} (Roll: ${student.rollNo || '-'})
Father's Name: ${student.fatherName || 'N/A'}
Amount Paid: ${amount}
Payment Mode: ${mode}

*Thank you for your payment.*
School Footer: ${school.footerNote || 'Thank you for paying the school fee on time.'}

*This is an auto-generated receipt from School Fee Manager App.*`;

    const encodedText = encodeURIComponent(receiptText);
    const whatsappUrl = `https://wa.me/${phone}?text=${encodedText}`;
    window.open(whatsappUrl, '_blank', 'width=600,height=400');
  };

  return (
    <div className="pt-24 pb-16">
      {/* Search & Filter Bar */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-5 mb-5">
        <div className="grid grid-cols-1 gap-3 md:grid-cols-4 text-sm">
          {/* Search */}
          <div>
            <div className="flex items-center gap-2">
              <svg className="w-4 h-4 text-gray-500" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z"/>
              </svg>
              <input 
                type="text" 
                placeholder="Search by name or roll number..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="flex-1 bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>

          {/* Class Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Class</label>
            <select 
              value={selectedClass}
              onChange={(e) => setSelectedClass(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600">
              <option value="All">All Classes</option>
              {classes.map((c: any) => (
                <option key={c.id} value={c.name}>{c.name}</option>
              ))}
            </select>
          </div>

          {/* Status Filter */}
          <div>
            <label className="block text-xs font-medium text-gray-700 mb-1.5">Status</label>
            <select 
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600">
              <option value="All">All</option>
              <option value="Paid">Paid</option>
              <option value="Pending">Pending</option>
            </select>
          </div>

          {/* Collect Fee Button */}
          <div>
            <button 
              onClick={() => setShowCollectFee(true)}
              className="flex items-center gap-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg px-4 py-2">
              <svg className="w-4 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
              </svg>
              Collect Fee
            </button>
          </div>
        </div>
      </div>

      {/* Students List */}
      <div className="space-y-3">
        {filteredStudents.length === 0 ? (
          <div className="text-center py-8 text-gray-400 text-sm">
            <svg className="w-12 h-12 text-gray-300 mx-auto mb-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
            </svg>
            No students found. Add a new student using the search above.
          </div>
        ) : (
          <div className="grid grid-cols-1 gap-3">
            {filteredStudents.map((student: any) => {
              // Get student's fee status
              const currentMonth = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
              const hasPaid = transactions.some(
                (t: any) => t.studentId === student.id && 
                t.months.includes(currentMonth)
              );
              
              const status = hasPaid ? (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-emerald-100 text-emerald-700">
                  <svg className="w-3 h-3 mr-1" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M5 13l4 4L19 7"/>
                  </svg>
                  Paid
                </span>
              ) : (
                <span className="inline-flex items-center px-2.5 py-1 rounded-full text-xs font-semibold bg-red-100 text-red-600">
                  Pending (₹{formatCurrency(student.monthlyFee)})
                </span>
              );

              return (
                <div 
                  key={student.id}
                  className="bg-white rounded-xl p-5 shadow-sm border border-gray-100 hover:shadow-md transition cursor-pointer"
                  onClick={() => /* Open student detail */}>
                  <div className="flex items-start space-x-4">
                    <div className="w-11 h-11 rounded-full bg-emerald-100 text-emerald-800 font-bold flex items-center justify-center text-base shrink-0">
                      {student.name.charAt(0)}
                    </div>
                    <div className="flex-1 min-w-0">
                      <h3 className="text-base font-bold text-gray-900">{student.name}</h3>
                      <p className="text-sm text-gray-500">Father: {student.fatherName || 'N/A'}</p>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-xs font-medium px-2 py-0.5 rounded bg-gray-100 text-gray-700">
                          {student.className}
                        </span>
                        <span className="text-xs text-gray-500">Roll: {student.rollNo || '-'}</span>
                        {student.phone ? (
                          <a 
                            href={`tel:${student.phone}`}
                            className="text-xs text-emerald-600 flex items-center gap-0.5 hover:underline"
                            onClick={(e) => e.stopPropagation()}
                          >
                            <svg className="w-3 h-3" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M3 5a2 2 0 012-2h3.28a1 1 0 01.948.684l1.498 4.493a1 1 0 01-.502 1.21l-2.257 1.13a11.042 11.042 0 005.516 5.516l1.13-2.257a1 1 0 011.21-.502l4.493 1.498a1 1 0 01.684.949V19a2 2 0 01-2 2h-1C9.716 21 3 14.284 3 6V5z"/>
                            </svg>
                            {student.phone}
                          </a>
                        ) : ''}
                      </div>
                    </div>
                  </div>
                  <div className="mt-4 pt-4 border-t border-gray-100 flex items-center justify-between">
                    <span className="text-sm text-gray-400">
                      {hasPaid ? 'Up to date' : `${student.monthlyFee}/mo monthly fee`}
                    </span>
                    <button 
                      onClick={(e) => {
                        e.stopPropagation();
                        // Open collect fee modal for this student
                        const studentIdx = students.findIndex((s: any) => s.id === student.id);
                        setCollectFeeData({
                          studentId: student.id,
                          studentName: student.name,
                          className: student.className,
                          monthlyFee: student.monthlyFee,
                          months: ['Current Month'],
                          paymentMode: 'Cash',
                          date: new Date().toISOString().split('T')[0],
                          remarks: '',
                        });
                        setShowCollectFee(true);
                      }}
                      className="px-3 py-1.5 bg-emerald-700 hover:bg-emerald-800 text-white text-xs font-semibold rounded-lg shadow-sm flex items-center gap-1 transition">
                      <svg className="w-3.5 h-3.5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M11 5H6a2 2 0 00-2 2v11a2 2 0 002 2h11a2 2 0 002-2v-5m-1.414-9.414a2 2 0 112.828 2.828L11.828 15H9v-2.828l8.586-8.586z"/>
                      </svg>
                      Collect Fee
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>

      {/* Collect Fee Modal */}
      {showCollectFee && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-zxl z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-6 w-full max-w-md shadow-2xl">
            <button 
              onClick={() => setShowCollectFee(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            <h2 className="text-xl font-bold text-gray-900 mb-4">Collect Fee</h2>
            
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleCollectFee();
              }}
              className="space-y-5">
              
              {/* Student Info */}
              <div>
                <p className="text-sm text-gray-500 mb-2">Student: {collectFeeData.studentName}</p>
                <input 
                  type="hidden" 
                  value={collectFeeData.studentId}
                  defaultValue={collectFeeData.studentId}
                />
                <p className="text-xs text-gray-400">Class: {collectFeeData.className}</p>
                <p className="text-xs text-gray-400">Monthly Fee: {formatCurrency(collectFeeData.monthlyFee)}</p>
              </div>

              {/* Months Selection */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Select Month(s)
                </label>
                <div className="grid grid-cols-2 gap-2">
                  {['April 2026', 'May 2026', 'June 2026', 'July 2026', 'August 2026', 'September 2026', 'October 2026', 'November 2026', 'December 2026', 'January 2027', 'February 2027', 'March 2027'].map((month: string) => (
                    <label key={month} className="flex items-center gap-2 px-3 py-1.5 rounded bg-emerald-50 text-emerald-700 cursor-pointer select-none">
                      <input 
                        type="checkbox" 
                        checked={collectFeeData.months.includes(month)}
                        onChange={(e) => {
                          const months = collectFeeData.months.includes(month)
                            ? collectFeeData.months.filter((m: string) => m !== month)
                            : [...collectFeeData.months, month];
                          setCollectFeeData({...collectFeeData, months});
                        }}
                      />
                      {month}
                    </label>
                  ))}
                </div>
              </div>

              {/* Payment Mode */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Payment Mode
                </label>
                <div className="grid grid-cols-3 gap-2">
                  <label 
                    className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none"
                    onClick={() => setCollectFeeData({...collectFeeData, paymentMode: 'Cash'})}>
                    <svg className="w-4 h-4 text-emerald-600" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 15v2m-3 4l-6-6m6 6l6-6m7.1-5.9a2.5 2.5 0 112.452 3.057L.495 6.69a2.5 2.5 0 111.505-3.968L12 9.75l7.555-3.088a2.5 2.5 0 112.452 3.058l-8 3.3a2.5 2.5 0 01-2.437-.551H5"/>
                    </svg>
                    Cash
                  </label>
                  <label 
                    className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none"
                    onClick={() => setCollectFeeData({...collectFeeData, paymentMode: 'UPI'})}>
                    <svg className="w-4 h-4 text-emerald-600 fill-none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M8.16 16.838A9.966 9.966 0 0112 19.977c3.018 0 6.048-.135 8.984-.378a5.991 5.991 0 01-.016-3.03 5.99 5.99 0 00-8.978-.385 5.992 5.992 0 00-1.013.088A9.958 9.958 0 003 12.977a5.986 5.986 0 01-.016 3.03z"/>
                    </svg>
                    UPI
                  </label>
                  <label 
                    className="flex flex-col items-center gap-1 px-3 py-1.5 rounded bg-white border border-gray-300 cursor-pointer select-none"
                    onClick={() => setCollectFeeData({...collectFeeData, paymentMode: 'Bank Transfer'})}>
                    <svg className="w-4 h-4 text-emerald-600 fill-none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M14.752 11.168l-3.198 2.099a1.125 1.125 0 01-.813.516l-.805-.138a7.027 7.027 0 00-2.017-.19 3.51 3.51 0 01-1.825.05M19.5 13.75l1.55-2.325a1.125 1.125 0 01.388-.851l.805.138a7.027 7.027 0 002.017.19 3.51 3.51 0 011.825-.05M15 15l3.5 3.5m-5-3.5-3.5 3.5M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4v2h2v14zm0 0l3.5-3.5L21 7v10a2 2 0 01-2 2h-2v-2H9v2z"/>
                    </svg>
                    Bank Transfer
                  </label>
                </div>
              </div>

              {/* Date */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Date
                </label>
                <input 
                  type="date" 
                  value={collectFeeData.date}
                  onChange={(e) => setCollectFeeData({...collectFeeData, date: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
                />
              </div>

              {/* Remarks */}
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-1.5">
                  Remarks
                </label>
                <textarea 
                  rows={3}
                  value={collectFeeData.remarks}
                  onChange={(e) => setCollectFeeData({...collectFeeData, remarks: e.target.value})}
                  className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600 resize-none"
                  placeholder="Payment remarks (optional)"/>
                </div>

                {/* Buttons */}
                <div className="flex gap-3 pt-4">
                  <button 
                    type="button"
                    onClick={() => setShowCollectFee(false)}
                    className="flex-1 py-2.5 bg-gray-100 text-gray-700 font-medium rounded-lg shadow-sm">
                    Cancel
                  </button>
                  <button 
                    type="submit"
                    className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg shadow-sm">
                    Collect & Generate Receipt
                  </button>
                </div>
              </form>
            </div>
          </div>
        </div>
      )}

      {/* Receipt Modal */}
      {showReceipt && currentReceipt && (
        <div className="fixed inset-0 bg-black/50 backdrop-blur-zxl z-50 flex items-center justify-center p-4">
          <div className="bg-white rounded-3xl p-8 w-full max-w-md shadow-2xl max-h-[90vh] overflow-y-auto">
            <button 
              onClick={() => setShowReceipt(false)}
              className="absolute top-4 right-4 text-gray-500 hover:text-gray-700">
              <svg className="w-6 h-6" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M6 18L18 6M6 6l12 12"/>
              </svg>
            </button>
            
            <div className="print-border p-6 max-w-xl mx-auto">
              <div className="text-center mb-8">
                {school.logoBase64 ? (
                  <img 
                    src={`data:image/png;base64,${school.logoBase64}`}
                    alt="School Logo" 
                    className="w-24 h-24 mx-auto mb-4 rounded-full object-cover bg-gray-200" 
                  />
                ) : (
                  <div className="w-24 h-24 mx-auto mb-4 rounded-full bg-emerald-100 flex items-center justify-center text-emerald-700 text-4xl font-bold">
                    S
                  </div>
                )}
                <div className="text-2xl font-bold text-emerald-700 mb-1">{school.name}</div>
                <div className="text-gray-600 text-sm">{school.tagline}</div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-sm text-gray-500">Receipt No.</div>
                  <div className="text-xl font-bold text-emerald-700">{currentReceipt.transaction.receiptNo}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Date</div>
                  <div className="text-xl font-bold">{new Date(currentReceipt.transaction.date).toLocaleDateString('en-IN', { day: 'numeric', month: 'short', year: 'numeric' })}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-sm text-gray-500">Student</div>
                  <div className="text-base font-bold text-gray-900">{currentReceipt.student.name}</div>
                  <div className="text-xs text-gray-500">Class: {currentReceipt.student.className} • Roll: {currentReceipt.student.rollNo || '-'}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Father's Name</div>
                  <div className="text-base font-bold text-gray-900">{currentReceipt.student.fatherName || 'N/A'}</div>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4 mb-6">
                <div>
                  <div className="text-sm text-gray-500">Amount Paid</div>
                  <div className="text-2xl font-bold text-emerald-700">{formatCurrency(currentReceipt.transaction.amount)}</div>
                </div>
                <div>
                  <div className="text-sm text-gray-500">Payment Mode</div>
                  <div className="text-xl font-bold text-emerald-700">{currentReceipt.transaction.paymentMode}</div>
                </div>
              </div>

              {currentReceipt.transaction.remarks && (
                <div className="mt-4 p-3 bg-gray-50 rounded border border-gray-200">
                  <div className="text-sm text-gray-600">Remarks</div>
                  <div className="mt-1 font-medium text-gray-900">{currentReceipt.transaction.remarks}</div>
                </div>
              )}

              <div className="mt-8 pt-8 border-t border-gray-100 text-center">
                <div className="text-xs text-gray-500">{school.footerNote || 'Thank you for your payment.'}</div>
              </div>
            </div>

            <div className="mt-6 flex gap-3">
              <button 
                onClick={printReceipt}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
                </svg>
                Print / Save PDF
              </button>
              <button 
                onClick={shareWhatsApp}
                className="flex-1 py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2">
                <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                  <path d="M.057 24l1.687-6.163c-1.041-1.804-1.588-3.849-1.587-5.946.003-6.556 5.338-11.891 11.893-11.891 3.181.001 6.167 1.24 8.413 3.488 2.245 2.248 3.481 5.236 3.48 8.414-.003 6.557-5.338 11.892-11.893 11.892-1.99-.001-3.951-.5-5.688-1.448l-6.305 1.654zm6.597-3.807c1.676.995 3.276 1.591 5.392 1.592 5.448 0 9.886-4.434 9.889-9.885.002-5.462-4.415-9.89-9.881-9.892-5.452 0-9.887 4.434-9.889 9.884-.001 2.225.651 3.891 1.746 5.634l-1.03 3.766 3.773-.999z"/>
                </svg>
                Share on WhatsApp
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
};
