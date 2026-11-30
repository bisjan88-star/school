import { useStore } from '@/store/useStore';
import { formatCurrency, numberToWordsINR } from '@/lib/store';
import { useAuth } from '@/hooks/useAuth';
import { cloudBackup } from '@/lib/cloud-backup';
import { useRef, useState } from 'react';

export const SettingsTab = () => {
  const { school, classes, students, isCloudSynced, lastSynced, isCloudConfigured } = useStore();
  const { user } = useAuth();
  const [showClearData, setShowClearData] = useState(false);

  // School Profile Form
  const [schoolName, setSchoolName] = useState(school.name);
  const [schoolTagline, setSchoolTagline] = useState(school.tagline);
  const [schoolPhone, setSchoolPhone] = useState(school.phone);
  const [academicSession, setAcademicSession] = useState(school.academicSession);
  const [receiptFooter, setReceiptFooter] = useState(school.footerNote);
  const [schoolLogo, setSchoolLogo] = useState(school.logoBase64 || '');

  // Class management state
  const [newClassName, setNewClassName] = useState('');
  const [newClassFee, setNewClassFee] = useState('600');

  return (
    <div className="space-y-6 pb-20">
      {/* Institution Profile Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
          </svg>
          Institution Profile
        </h2>

        <form className="grid grid-cols-1 gap-4 md:grid-cols-2">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">School Name</label>
            <input
              type="text"
              value={schoolName}
              onChange={(e) => setSchoolName(e.target.value)}
              required
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Tagline/Address</label>
            <input
              type="text"
              value={schoolTagline}
              onChange={(e) => setSchoolTagline(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Contact Number</label>
            <input
              type="tel"
              value={schoolPhone}
              onChange={(e) => setSchoolPhone(e.target.value)}
              placeholder="+91 98765 43210"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Academic Session</label>
            <input
              type="text"
              value={academicSession}
              onChange={(e) => setAcademicSession(e.target.value)}
              placeholder="e.g. 2026-27"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
            />
          </div>
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">Receipt Footer Note</label>
            <textarea
              rows={3}
              value={receiptFooter}
              onChange={(e) => setReceiptFooter(e.target.value)}
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600 resize-none"
              placeholder="Thank you for paying the school fee on time..."/>
            </div>
          </div>

          {/* Logo Upload */}
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-1.5">School Logo (Base64)</label>
            <input
              type="text"
              value={schoolLogo}
              onChange={(e) => setSchoolLogo(e.target.value)}
              placeholder="Paste Base64 string (optional)"
              className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2.5 focus:outline-none focus:border-emerald-600"
            />
            <p className="text-xs text-gray-500 mt-1">
              Upload logo as Base64 string. Leave blank to use default emerald S icon.
            </p>
          </div>
        </form>

        <div className="mt-6 pt-6 border-t border-gray-100 flex gap-3">
          <button
            onClick={() => {/* Save school profile */}}
            className="flex-1 py-2.5 bg-emerald-700 hover:bg-emerald-800 text-white font-medium rounded-lg shadow-sm flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
            </svg>
            Save Profile
          </button>
          <button
            onClick={() => setShowClearData(true)}
            className="flex-1 py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-medium rounded-lg shadow-sm flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
            </svg>
            Clear Demo Data
          </button>
        </div>

        {showClearData && (
          <div className="mt-4 p-4 bg-red-50 rounded-lg border border-red-200">
            <h3 className="text-sm font-medium text-red-800 mb-3">Clear All Data</h3>
            <p className="text-xs text-gray-700 mb-4">
              This will remove all student records, transactions, and class data. Only school profile settings will be preserved. This action cannot be undone.
            </p>
            <div className="flex gap-3">
              <button
                onClick={() => {
                  // Clear all data except profile
                  useStore.getState().clearAllData();
                  setShowClearData(false);
                  alert('All data cleared. Demo data loaded on next visit.');
                }}
                className="flex-1 py-2 bg-red-600 text-white rounded-lg hover:bg-red-700 text-sm">
                Yes, Clear All
              </button>
              <button
                onClick={() => setShowClearData(false)}
                className="flex-1 py-2 text-gray-700 rounded-lg hover:bg-gray-100 text-sm">
                Cancel
              </button>
            </div>
          </div>
        )}
      </div>

      {/* Manage Classes Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z"/>
          </svg>
          Manage Classes
        </h2>

        {/* Add New Class Form */}
        <form onSubmit={(e) => {
          e.preventDefault();
          if (newClassName.trim() && Number(newClassFee) > 0) {
            useStore.getState().addClass(newClassName, Number(newClassFee));
            setNewClassName('');
            setNewClassFee('600');
          }
        }}>
          <div className="grid grid-cols-2 gap-3 mb-4">
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Class Name</label>
              <input
                type="text"
                value={newClassName}
                onChange={(e) => setNewClassName(e.target.value)}
                placeholder="e.g. Class 3"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
              />
            </div>
            <div>
              <label className="block text-sm font-medium text-gray-700 mb-1">Default Monthly Fee (₹)</label>
              <input
                type="number"
                value={newClassFee}
                onChange={(e) => setNewClassFee(e.target.value)}
                min="0"
                required
                className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600"
              />
            </div>
          </div>
          <button
            type="submit"
            className="w-full py-2.5 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm text-sm flex items-center justify-center gap-2">
            <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M12 4v16m8-8H4"/>
            </svg>
            Add Class
          </button>
        </form>

        {/* Classes Table */}
        <div>
          <h3 className="text-sm font-medium text-gray-700 mb-3">Current Classes</h3>
          {classes.length === 0 ? (
            <p className="text-gray-500 text-sm text-center py-8">
              <svg className="w-8 h-8 text-gray-300 mx-auto mb-2" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2m2 4h10a2 2 0 002-2v-6a2 2 0 00-2-2H9a2 2 0 00-2 2v6a2 2 0 002 2zm7-5a2 2 0 11-4 0 2 2 0 014 0z"/>
              </svg>
              No classes defined. Add a new class above.
            </p>
          ) : (
            <div className="overflow-x-auto">
              <table className="min-w-full">
                <thead>
                  <tr className="bg-gray-50">
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Class Name</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Default Fee (₹)</th>
                    <th className="px-4 py-3 text-left text-xs font-medium text-gray-500">Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {classes.map((cls: any) => (
                    <tr key={cls.id} className="border-b border-gray-100">
                      <td className="px-4 py-3 font-medium text-gray-900">{cls.name}</td>
                      <td className="px-4 py-3 text-right font-semibold text-emerald-700">{formatCurrency(cls.defaultFee)}</td>
                      <td className="px-4 py-3 text-sm">
                        <button className="text-emerald-600 hover:underline text-xs mr-2">Edit</button>
                        <button className="text-red-600 hover:underline text-xs">Delete</button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {/* Data Management Section */}
      <div className="bg-white rounded-2xl shadow-sm border border-gray-100 p-6">
        <h2 className="text-lg font-bold text-gray-900 mb-4 flex items-center gap-2">
          <svg className="w-5 h-5 text-emerald-700" fill="none" stroke="currentColor" viewBox="0 0 24 24">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4-4m0 0l-4-4m4 4V4"/>
          </svg>
          Data Management
        </h2>

        {/* Local Backup/Restore */}
        <div className="grid grid-cols-1 gap-3 md:grid-cols-3 mb-6">
          <div>
            <button
              onClick={() => {/* Export local JSON */}}
              className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium rounded-lg shadow-sm text-left flex items-center justify-between">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              Backup Data (Download JSON)
            </button>
          </div>
          <div>
            <input type="file" id="restore-file" accept=".json" className="hidden" />
            <button
              onClick={() => document.getElementById('restore-file')?.click()}
              className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium rounded-lg shadow-sm text-left flex items-center justify-between">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
              </svg>
              Restore Data (Upload JSON)
            </button>
          </div>
          <div>
            <button
              onClick={() => setShowClearData(true)}
              className="w-full py-2.5 bg-red-50 hover:bg-red-100 text-red-600 font-medium rounded-lg shadow-sm text-left flex items-center justify-between">
              <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M19 7l-.867 12.142A2 2 0 0116.138 21H7.862a2 2 0 01-1.995-1.858L5 7m5 4v6m4-6v6m1-10V4a1 1 0 00-1-1h-4a1 1 0 00-1 1v3M4 7h16"/>
              </svg>
              Reset All Data
            </button>
          </div>
        </div>

        {/* Cloud Backup Section */}
        {isCloudConfigured ? (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Online Cloud Backup</h3>
            <p className="text-xs text-gray-500 mb-3">
              Sync your data to Supabase cloud. This will allow you to backup and restore your school fee data.
            </p>

            {/* Auth Section */}
            <div className="border rounded-lg p-4 mb-4" style={{background: user ? '#DCFCE7' : '#F3F4F6'}}>
              {user ? (
                <div className="flex items-center gap-3">
                  <span className="text-sm text-gray-800">Logged in as: {user.email}</span>
                  <button
                    onClick={() => cloudBackup.signOut()}
                    className="text-emerald-600 text-sm underline hover:underline">
                    Sign Out
                  </button>
                </div>
              ) : (
                <div>
                  <label className="block text-sm font-medium text-gray-700 mb-2">Email</label>
                  <input
                    type="email"
                    placeholder="school@email.com"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600 mb-3"
                  />
                  <label className="block text-sm font-medium text-gray-700 mb-2">Password</label>
                  <input
                    type="password"
                    placeholder="••••••••"
                    className="w-full bg-gray-50 border border-gray-200 rounded-lg p-2 focus:outline-none focus:border-emerald-600 mb-3"
                  />
                  <div className="flex gap-2">
                    <button
                      onClick={() => cloudBackup.signIn('', '')}
                      className="flex-1 py-2 bg-emerald-600 hover:bg-emerald-700 text-white font-medium rounded-lg shadow-sm text-sm">
                      Sign In
                    </button>
                    <button
                      onClick={() => cloudBackup.signUp('', '')}
                      className="flex-1 py-2 bg-primary text-white font-medium rounded-lg shadow-sm text-sm">
                      Sign Up
                    </button>
                  </div>
                </div>
              )}
            </div>

            {/* Cloud Actions */}
            <div className="grid grid-cols-1 gap-3 md:grid-cols-3">
              <div>
                <button
                  onClick={() => cloudBackup.backupNow()}
                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium rounded-lg shadow-sm text-left flex items-center justify-between">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4"/>
                  </svg>
                  Backup Now
                </button>
              </div>
              <div>
                <button
                  onClick={() => cloudBackup.restoreFromCloud()}
                  className="w-full py-2.5 bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-medium rounded-lg shadow-sm text-left flex items-center justify-between">
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" d="M17 17h2a2 2 0 002-2v-4a2 2 0 00-2-2H5a2 2 0 00-2 2v4a2 2 0 002 2h2m2 4h6a2 2 0 002-2v-4a2 2 0 00-2-2H9a2 2 0 00-2 2v4a2 2 0 002 2zm8-12V5a2 2 0 00-2-2H9a2 2 0 00-2 2v4h10z"/>
                  </svg>
                  Restore from Cloud
                </button>
              </div>
              <div>
                <label className="flex items-center gap-2">
                  <input
                    type="checkbox"
                    checked={isCloudSynced}
                    onChange={(e) => {/* Toggle auto-sync */}}
                    className="rounded w-5 h-5 border-2"
                  />
                  <span className="text-sm text-gray-700">Auto-Sync on Save</span>
                </label>
              </div>
            </div>

            {/* Last Synced Info */}
            {lastSynced && (
              <div className="mt-4 p-3 bg-gray-50 rounded-lg text-sm">
                <div>Last synced: {new Date(lastSynced).toLocaleString()}</div>
                <div className="text-emerald-600 text-opacity-70">Data backed up to cloud successfully</div>
              </div>
            )}
          </div>
        ) : (
          <div>
            <h3 className="text-sm font-medium text-gray-700 mb-3">Cloud backup not configured</h3>
            <p className="text-gray-400 text-sm">
              To enable cloud backup, configure your Supabase credentials in the environment variables:
              <code className="monospace text-sm">VITE_SUPABASE_URL</code> and
              <code className="monospace text-sm">VITE_SUPABASE_ANON_KEY</code>.
            </p>
            <p className="text-gray-400 text-opacity-70 mt-1">
              The app will function fully offline without cloud configuration.
            </p>
          </div>
        )}
      </div>
    </div>
  );
};
