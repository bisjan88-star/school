import { create } from 'zustand';
import { persist, createJSONStorage } from 'zustand/middleware';

// Mock IndexedDB setup - in production would use Dexie.js
// For now, using localStorage with persistence pattern

export type Student = {
  id: string;
  name: string;
  fatherName: string;
  phone: string;
  className: string;
  rollNo: string;
  monthlyFee: number;
  createdAt: string;
};

export type FeeTransaction = {
  id: string;
  receiptNo: string;
  studentId: string;
  studentName: string;
  fatherName: string;
  className: string;
  rollNo: string;
  phone: string;
  amount: number;
  months: string[];
  paymentMode: 'Cash' | 'UPI' | 'Bank Transfer';
  date: string;
  remarks?: string;
  timestamp: number;
};

export type ClassInfo = {
  id: string;
  name: string;
  defaultFee: number;
};

export type SchoolProfile = {
  id: string;
  name: string;
  tagline: string;
  phone: string;
  academicSession: string;
  footerNote: string;
  logoBase64?: string;
};

export type AppState = {
  // School Profile
  school: SchoolProfile;
  setSchool: (school: SchoolProfile) => void;
  
  // Classes
  classes: ClassInfo[];
  addClass: (name: string, defaultFee: number) => void;
  updateClass: (id: string, name: string, defaultFee: number) => void;
  deleteClass: (id: string) => void;
  
  // Students
  students: Student[];
  addStudent: (student: Omit<Student, 'id' | 'createdAt'>) => void;
  updateStudent: (id: string, student: Partial<Student>) => void;
  deleteStudent: (id: string) => void;
  
  // Transactions
  transactions: FeeTransaction[];
  addTransaction: (transaction: Omit<FeeTransaction, 'id' | 'receiptNo' | 'timestamp'>) => void;
  
  // State
  currentTab: 'dashboard' | 'fees' | 'reports' | 'settings';
  setCurrentTab: (tab: 'dashboard' | 'fees' | 'reports' | 'settings') => void;
  
  // Cloud sync state
  isCloudSynced: boolean;
  lastSynced: string | null;
  setCloudSync: (synced: boolean, date: string | null) => void;
  
  // Actions
  loadDemoData: () => void;
  clearAllData: () => void;
};

export const useStore = create<AppState>()(
  persist(
    (set, get) => ({
      // Initial state - loaded from IndexedDB on first run
      school: {
        id: 'school-1',
        name: 'Green Valley Public School',
        tagline: 'Main Road, Jhalda, Purulia, WB - 723202',
        phone: '+91 98765 43210',
        academicSession: '2026-27',
        footerNote: 'Thank you for paying the school fee on time. Please keep this receipt for future reference.',
      },
      classes: [
        { id: 'c1', name: 'Class 1', defaultFee: 600 },
        { id: 'c2', name: 'Class 2', defaultFee: 750 },
      ],
      students: [],
      transactions: [],
      currentTab: 'dashboard',
      isCloudSynced: false,
      lastSynced: null,
      
      setCurrentTab: (tab) => set({ currentTab: tab }),
      
      // School management
      setSchool: (school) => set({ school }),
      
      // Classes
      addClass: (name, defaultFee) => set((state) => {
        const newClass: ClassInfo = {
          id: 'c' + Date.now(),
          name,
          defaultFee,
        };
        return { classes: [...state.classes, newClass] };
      }),
      updateClass: (id, name, defaultFee) =>
        set((state) => ({
          classes: state.classes.map((c) =>
            c.id === id ? { ...c, name, defaultFee } : c
          ),
        })),
      deleteClass: (id) =>
        set((state) => ({
          classes: state.classes.filter((c) => c.id !== id),
        })),
      
      // Students
      addStudent: (student) =>
        set((state) => ({
          students: [
            ...state.students,
            { ...student, id: 'std-' + Date.now(), createdAt: new Date().toISOString() },
          ],
        })),
      updateStudent: (id, student) =>
        set((state) => ({
          students: state.students.map((s) =>
            s.id === id ? {...s, ...student} : s
          ),
        })),
      deleteStudent: (id) =>
        set((state) => ({
          students: state.students.filter((s) => s.id !== id),
          transactions: state.transactions.filter((t) => t.studentId !== id),
        })),
      
      // Transactions
      addTransaction: (transaction) =>
        set((state) => {
          const newTx: FeeTransaction = {
            ...transaction,
            id: 'txn-' + Date.now(),
            receiptNo: 'REC-' + new Date().getFullYear() + '-' + String(state.transactions.length + 1).padStart(3, '0'),
            timestamp: Date.now(),
          };
          return { transactions: [...state.transactions, newTx] };
        }),
      
      // Cloud sync
      setCloudSync: (synced, date) =>
        set({ isCloudSynced: synced, lastSynced: date }),
      
      // Demo data
      loadDemoData: () => set(() => {
        const demoStudents: Student[] = [
          {
            id: 'std-101',
            name: 'Rahul Kumar',
            fatherName: 'Suresh Kumar',
            phone: '9876543210',
            className: 'Class 1',
            rollNo: '101',
            monthlyFee: 600,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'std-102',
            name: 'Priya Sharma',
            fatherName: 'Rajesh Sharma',
            phone: '9876543211',
            className: 'Class 1',
            rollNo: '102',
            monthlyFee: 600,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'std-103',
            name: 'Amit Patel',
            fatherName: 'Vikram Patel',
            phone: '9876543212',
            className: 'Class 1',
            rollNo: '103',
            monthlyFee: 600,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'std-201',
            name: 'Ananya Das',
            fatherName: 'Subhash Das',
            phone: '9876543213',
            className: 'Class 2',
            rollNo: '201',
            monthlyFee: 750,
            createdAt: new Date().toISOString(),
          },
          {
            id: 'std-202',
            name: 'Rohan Singh',
            fatherName: 'Mahendra Singh',
            phone: '9876543214',
            className: 'Class 2',
            rollNo: '202',
            monthlyFee: 750,
            createdAt: new Date().toISOString(),
          },
        ];
        
        const demoClasses: ClassInfo[] = [
          { id: 'c1', name: 'Class 1', defaultFee: 600 },
          { id: 'c2', name: 'Class 2', defaultFee: 750 },
        ];
        
        const demoTransactions: FeeTransaction[] = [
          {
            id: 'txn-1001',
            receiptNo: 'REC-2026-001',
            studentId: 'std-101',
            studentName: 'Rahul Kumar',
            fatherName: 'Suresh Kumar',
            className: 'Class 1',
            rollNo: '101',
            phone: '9876543210',
            amount: 1200,
            months: ['April 2026', 'May 2026'],
            paymentMode: 'Cash',
            date: '2026-11-01',
            remarks: 'Paid in full for 2 months',
            timestamp: Date.parse('2026-11-01T10:30:00'),
          },
          {
            id: 'txn-1002',
            receiptNo: 'REC-2026-002',
            studentId: 'std-102',
            studentName: 'Priya Sharma',
            fatherName: 'Rajesh Sharma',
            className: 'Class 1',
            rollNo: '102',
            phone: '9876543211',
            amount: 600,
            months: ['April 2026'],
            paymentMode: 'UPI',
            date: '2026-11-15',
            remarks: 'Google Pay transaction',
            timestamp: Date.parse('2026-11-15T14:20:00'),
          },
          {
            id: 'txn-1003',
            receiptNo: 'REC-2026-003',
            studentId: 'std-201',
            studentName: 'Ananya Das',
            fatherName: 'Subhash Das',
            className: 'Class 2',
            rollNo: '201',
            phone: '9876543213',
            amount: 1500,
            months: ['April 2026', 'May 2026'],
            paymentMode: 'UPI',
            date: new Date().toISOString().split('T')[0],
            remarks: 'PhonePe payment',
            timestamp: Date.now(),
          },
        ];
        
        return {
          students: demoStudents,
          classes: demoClasses,
          transactions: demoTransactions,
          isCloudSynced: false,
          lastSynced: null,
        };
      }),
      
      // Clear all data
      clearAllData: () => set({
        students: [],
        transactions: [],
        isCloudSynced: false,
        lastSynced: null,
      }),
    }),
    {
      name: 'school-fee-storage',
      storage: createJSONStorage(() => localStorage),
    }
  )
);
