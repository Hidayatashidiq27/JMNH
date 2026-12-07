
import React from 'react';
import { LayoutDashboard, Wallet, MoonStar, Image as ImageIcon, ClipboardList } from 'lucide-react';

interface LayoutProps {
  children: React.ReactNode;
  activeTab: string;
  setActiveTab: (tab: string) => void;
  isAdmin?: boolean;
}

const TITLES: Record<string, { title: string; subtitle: string }> = {
  dashboard: { title: 'Dashboard', subtitle: 'Ringkasan keuangan kas masjid' },
  laporan: { title: 'Laporan Keuangan', subtitle: 'Rincian pemasukan & pengeluaran' },
  transactions: { title: 'Kelola Transaksi', subtitle: 'Tambah, ubah, atau hapus data kas' },
  receipts: { title: 'Bukti Foto', subtitle: 'Arsip gambar struk yang dipindai' },
};

const Layout: React.FC<LayoutProps> = ({ children, activeTab, setActiveTab, isAdmin = false }) => {
  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: <LayoutDashboard className="w-5 h-5 md:w-[22px] md:h-[22px]" /> },
    { id: 'laporan', label: 'Laporan', icon: <ClipboardList className="w-5 h-5 md:w-[22px] md:h-[22px]" /> },
    ...(isAdmin
      ? [
          { id: 'transactions', label: 'Transaksi', icon: <Wallet className="w-5 h-5 md:w-[22px] md:h-[22px]" /> },
          { id: 'receipts', label: 'Bukti Foto', icon: <ImageIcon className="w-5 h-5 md:w-[22px] md:h-[22px]" /> },
        ]
      : []),
  ];

  const current = TITLES[activeTab] || { title: activeTab, subtitle: '' };

  const StatusChip = ({ className = '' }: { className?: string }) => (
    <div
      className={`flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-semibold ${
        isAdmin ? 'bg-emerald-100 text-emerald-700' : 'bg-amber-100 text-amber-700'
      } ${className}`}
    >
      <span className={`w-1.5 h-1.5 rounded-full animate-pulse ${isAdmin ? 'bg-emerald-500' : 'bg-amber-500'}`}></span>
      {isAdmin ? 'Mode Admin' : 'Tampilan Publik'}
    </div>
  );

  return (
    <div className="flex flex-col md:flex-row min-h-screen">
      {/* Mobile Top Header */}
      <div className="md:hidden sticky top-0 z-50 bg-gradient-to-r from-emerald-800 to-emerald-900 text-white px-4 py-3 shadow-lg flex justify-between items-center">
        <h1 className="text-base font-bold flex items-center gap-2">
          <span className="grid place-items-center w-8 h-8 rounded-xl bg-white/15 backdrop-blur">
            <MoonStar className="w-4 h-4 text-emerald-200" />
          </span>
          Nurul Huda
        </h1>
        <div className="flex items-center gap-1.5 text-[11px] text-emerald-100">
          <span className={`w-2 h-2 rounded-full animate-pulse ${isAdmin ? 'bg-emerald-300' : 'bg-amber-300'}`}></span>
          {isAdmin ? 'Admin' : 'Publik'}
        </div>
      </div>

      {/* Sidebar (Desktop) / Bottom Nav (Mobile) */}
      <aside className="fixed bottom-0 left-0 w-full md:relative md:w-72 bg-white md:bg-gradient-to-b md:from-emerald-800 md:to-emerald-950 border-t md:border-none border-slate-200 text-slate-500 md:text-white shadow-[0_-8px_30px_-12px_rgba(0,0,0,0.15)] md:shadow-2xl md:sticky md:top-0 md:h-screen z-50 flex md:flex-col overflow-hidden">
        {/* Pola latar */}
        <div className="hidden md:block absolute inset-0 pattern-islamic opacity-60 pointer-events-none"></div>

        {/* Desktop Logo Area */}
        <div className="hidden md:flex items-center gap-3 p-6 relative">
          <span className="grid place-items-center w-12 h-12 rounded-2xl bg-white/15 backdrop-blur ring-1 ring-white/20">
            <MoonStar className="w-6 h-6 text-emerald-200" />
          </span>
          <div>
            <h1 className="text-lg font-extrabold leading-tight">Nurul Huda</h1>
            <p className="text-emerald-300 text-[11px] font-medium">Kas Digital Masjid</p>
          </div>
        </div>

        <nav className="flex-1 flex md:block px-2 py-2 md:px-4 md:py-4 gap-1 md:space-y-1.5 relative">
          {tabs.map((tab) => {
            const active = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`flex-1 md:w-full flex flex-col md:flex-row items-center justify-center md:justify-start gap-1 md:gap-3 px-2 py-2 md:px-4 md:py-3 rounded-xl transition-all duration-200 ${
                  active
                    ? 'text-emerald-600 md:bg-white md:text-emerald-800 font-semibold md:shadow-lg md:shadow-emerald-950/30'
                    : 'text-slate-400 hover:text-emerald-600 md:text-emerald-100 md:hover:bg-white/10'
                }`}
              >
                <div className={`${active ? 'scale-110 mb-0.5 md:mb-0 md:scale-100' : ''} transition-transform`}>{tab.icon}</div>
                <span className="text-[10px] md:text-sm whitespace-nowrap">{tab.label}</span>
              </button>
            );
          })}
        </nav>

        {/* Desktop Footer */}
        <div className="hidden md:block p-4 mt-auto relative">
          <div className="rounded-xl bg-white/10 backdrop-blur px-3 py-3 text-center ring-1 ring-white/10">
            <p className="text-[11px] text-emerald-100 font-medium">Masjid Nurul Huda</p>
            <p className="text-[10px] text-emerald-300/80 mt-0.5">Pucanganom · Bantul</p>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 md:overflow-y-auto mb-[76px] md:mb-0">
        {/* Desktop Header */}
        <header className="hidden md:flex bg-white/80 backdrop-blur border-b border-slate-200/70 px-8 py-4 sticky top-0 z-40 justify-between items-center">
          <div>
            <h2 className="text-xl font-bold text-slate-800">{current.title}</h2>
            <p className="text-sm text-slate-400">{current.subtitle}</p>
          </div>
          <StatusChip />
        </header>

        {/* Mobile Current Tab Indicator */}
        <div className="md:hidden bg-white/90 backdrop-blur px-4 py-3 border-b border-slate-200 sticky top-[56px] z-40 flex justify-between items-center shadow-sm">
          <h2 className="text-sm font-bold text-slate-800">{current.title}</h2>
          <StatusChip />
        </div>

        <div className="p-4 md:p-8 max-w-7xl mx-auto">{children}</div>
      </main>
    </div>
  );
};

export default Layout;
