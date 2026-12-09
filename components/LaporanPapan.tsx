
import React, { useState } from 'react';
import { Transaction } from '../types';
import { MoonStar, FileDown } from 'lucide-react';
import jsPDF from 'jspdf';
import autoTable from 'jspdf-autotable';

interface LaporanPapanProps {
  transactions: Transaction[];
  periodLabel?: string;
  openingBalance?: number;
  isAdmin?: boolean;
}

const formatIDR = (val: number) =>
  new Intl.NumberFormat('id-ID', { style: 'currency', currency: 'IDR', maximumFractionDigits: 0 }).format(val);

const formatTanggal = (iso: string) => {
  try {
    return new Date(iso).toLocaleDateString('id-ID', { day: 'numeric', month: 'short' });
  } catch {
    return iso;
  }
};

const LaporanPapan: React.FC<LaporanPapanProps> = ({ transactions, periodLabel, openingBalance, isAdmin = false }) => {
  const isPeriod = openingBalance !== undefined;
  const saldoAwal = openingBalance || 0;

  // Mode tampilan: 'berjalan' (termasuk saldo bawaan) atau 'bulanIni' (murni bulan itu).
  const [mode, setMode] = useState<'berjalan' | 'bulanIni'>('berjalan');
  const showAwal = isPeriod && mode === 'berjalan';

  const masuk = transactions
    .filter((t) => t.type === 'IN')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());
  const keluar = transactions
    .filter((t) => t.type === 'OUT')
    .sort((a, b) => new Date(a.date).getTime() - new Date(b.date).getTime());

  const totalMasuk = masuk.reduce((s, t) => s + t.amount, 0);
  const totalKeluar = keluar.reduce((s, t) => s + t.amount, 0);
  const selisihBulan = totalMasuk - totalKeluar; // murni bulan ini (bisa minus)
  // Saldo akhir = saldo bawaan (bulan sebelumnya) + pemasukan - pengeluaran periode ini.
  const saldoAkhir = saldoAwal + selisihBulan;

  const handleDownloadPDF = () => {
    const doc = new jsPDF();
    const pageWidth = doc.internal.pageSize.getWidth();

    doc.setFontSize(16);
    doc.setFont('helvetica', 'bold');
    doc.text('LAPORAN KEUANGAN', pageWidth / 2, 18, { align: 'center' });
    doc.setFontSize(11);
    doc.setFont('helvetica', 'normal');
    doc.text('Masjid Nurul Huda', pageWidth / 2, 25, { align: 'center' });
    doc.setFontSize(10);
    doc.text(`Periode: ${periodLabel || 'Semua Waktu'}`, pageWidth / 2, 31, { align: 'center' });

    const fmt = (v: number) => formatIDR(v).replace('Rp', '').trim();
    const colW = (pageWidth - 14 * 2 - 6) / 2; // dua kolom dengan jarak 6mm

    autoTable(doc, {
      head: [['PEMASUKAN', 'Rp']],
      body: [
        ...(isPeriod ? [['Saldo Awal (bawaan bulan lalu)', fmt(saldoAwal)]] : []),
        ...masuk.map((t) => [`${formatTanggal(t.date)}  ${t.activity}`, fmt(t.amount)]),
      ],
      foot: [['Total Pemasukan', fmt(totalMasuk)]],
      startY: 38,
      margin: { left: 14 },
      tableWidth: colW,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [5, 150, 105], halign: 'left' },
      footStyles: { fillColor: [209, 250, 229], textColor: [6, 78, 59], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right' } },
    });
    const leftY = (doc as any).lastAutoTable.finalY;

    autoTable(doc, {
      head: [['PENGELUARAN', 'Rp']],
      body: keluar.map((t) => [`${formatTanggal(t.date)}  ${t.activity}`, fmt(t.amount)]),
      foot: [['Total Pengeluaran', fmt(totalKeluar)]],
      startY: 38,
      margin: { left: 14 + colW + 6 },
      tableWidth: colW,
      styles: { fontSize: 8, cellPadding: 2 },
      headStyles: { fillColor: [190, 18, 60], halign: 'left' },
      footStyles: { fillColor: [255, 228, 230], textColor: [136, 19, 55], fontStyle: 'bold' },
      columnStyles: { 1: { halign: 'right' } },
    });
    const rightY = (doc as any).lastAutoTable.finalY;

    const y = Math.max(leftY, rightY) + 12;
    doc.setFillColor(6, 78, 59);
    doc.rect(14, y - 7, pageWidth - 28, 12, 'F');
    doc.setTextColor(255, 255, 255);
    doc.setFontSize(12);
    doc.setFont('helvetica', 'bold');
    doc.text('SALDO AKHIR', 18, y + 1);
    doc.text(formatIDR(saldoAkhir), pageWidth - 18, y + 1, { align: 'right' });

    doc.save(`Laporan_Kas_Nurul_Huda_${(periodLabel || 'semua').replace(/\s+/g, '_')}.pdf`);
  };

  const Baris: React.FC<{ t: Transaction }> = ({ t }) => (
    <div className="flex items-start justify-between gap-2 py-1.5 border-b border-dotted border-white/25">
      <div className="min-w-0">
        <p className="text-sm md:text-base leading-tight break-words">{t.activity}</p>
        <p className="text-[10px] md:text-xs text-white/60">{formatTanggal(t.date)}</p>
      </div>
      <p className="text-sm md:text-base font-semibold whitespace-nowrap num">{formatIDR(t.amount)}</p>
    </div>
  );

  return (
    <div className="space-y-4">
      {/* Toolbar — Download PDF khusus admin */}
      {isAdmin && (
        <div className="flex justify-end">
          <button
            onClick={handleDownloadPDF}
            className="inline-flex items-center gap-2 text-xs md:text-sm font-semibold bg-white text-emerald-700 px-4 py-2.5 rounded-xl ring-1 ring-emerald-200 shadow-sm hover:shadow-md hover:bg-emerald-50 transition-all active:scale-95"
          >
            <FileDown className="w-4 h-4" />
            Download PDF
          </button>
        </div>
      )}

      <div className="bg-gradient-to-br from-emerald-700 to-emerald-900 text-white rounded-3xl shadow-xl shadow-emerald-900/20 overflow-hidden ring-1 ring-emerald-900/10">
        {/* Header */}
        <div className="relative text-center px-4 py-6 border-b border-white/15">
          <div className="absolute inset-0 pattern-islamic opacity-50 pointer-events-none"></div>
          <div className="relative">
            <div className="flex items-center justify-center gap-2 text-emerald-200">
              <MoonStar className="w-5 h-5" />
              <span className="text-xs md:text-sm font-semibold tracking-wide">MASJID NURUL HUDA</span>
            </div>
            <h3 className="text-xl md:text-3xl font-extrabold tracking-wide mt-1">LAPORAN KEUANGAN</h3>
            <p className="text-emerald-200/90 text-xs md:text-sm mt-1">Periode: {periodLabel || 'Semua Waktu'}</p>

            {isPeriod && (
              <div className="mt-4 relative flex mx-auto w-[260px] max-w-full p-1 rounded-full bg-emerald-950/40 ring-1 ring-white/15">
                <span
                  className={`pointer-events-none absolute top-1 bottom-1 left-1 w-[calc(50%-0.25rem)] rounded-full bg-white shadow-sm transition-transform duration-300 ease-out ${
                    mode === 'bulanIni' ? 'translate-x-full' : 'translate-x-0'
                  }`}
                ></span>
                <button
                  onClick={() => setMode('berjalan')}
                  className={`relative z-10 flex-1 text-center whitespace-nowrap px-2 py-1.5 text-[11px] md:text-sm font-semibold rounded-full transition-colors ${
                    mode === 'berjalan' ? 'text-emerald-800' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Saldo Berjalan
                </button>
                <button
                  onClick={() => setMode('bulanIni')}
                  className={`relative z-10 flex-1 text-center whitespace-nowrap px-2 py-1.5 text-[11px] md:text-sm font-semibold rounded-full transition-colors ${
                    mode === 'bulanIni' ? 'text-emerald-800' : 'text-white/75 hover:text-white'
                  }`}
                >
                  Bulan Ini
                </button>
              </div>
            )}
          </div>
        </div>

        {/* Dua kolom */}
        <div className="grid grid-cols-1 md:grid-cols-2">
          {/* PEMASUKAN */}
          <div className="p-4 md:p-6 md:border-r border-white/15">
            <h4 className="text-center font-bold text-base md:text-lg tracking-wide mb-3 text-emerald-50">PEMASUKAN</h4>
            {showAwal && (
              <div className="flex items-start justify-between gap-2 py-1.5 mb-1 px-2 rounded-lg bg-white/10 border border-white/15">
                <div className="min-w-0">
                  <p className="text-sm md:text-base font-semibold leading-tight">Saldo Awal</p>
                  <p className="text-[10px] md:text-xs text-white/60">bawaan bulan sebelumnya</p>
                </div>
                <p className="text-sm md:text-base font-bold whitespace-nowrap num">{formatIDR(saldoAwal)}</p>
              </div>
            )}
            {masuk.length === 0 ? (
              <p className="text-center text-white/50 text-sm py-4">Tidak ada pemasukan pada periode ini.</p>
            ) : (
              masuk.map((t) => <Baris key={t.id} t={t} />)
            )}
            <div className="flex items-center justify-between mt-3 pt-2 border-t-2 border-white/40">
              <span className="font-bold text-sm md:text-base">Total Pemasukan</span>
              <span className="font-extrabold text-sm md:text-base text-emerald-200 num">{formatIDR(totalMasuk)}</span>
            </div>
          </div>

          {/* PENGELUARAN */}
          <div className="p-4 md:p-6 border-t md:border-t-0 border-white/15">
            <h4 className="text-center font-bold text-base md:text-lg tracking-wide mb-3 text-emerald-50">PENGELUARAN</h4>
            {keluar.length === 0 ? (
              <p className="text-center text-white/50 text-sm py-4">Tidak ada pengeluaran pada periode ini.</p>
            ) : (
              keluar.map((t) => <Baris key={t.id} t={t} />)
            )}
            <div className="flex items-center justify-between mt-3 pt-2 border-t-2 border-white/40">
              <span className="font-bold text-sm md:text-base">Total Pengeluaran</span>
              <span className="font-extrabold text-sm md:text-base text-rose-200 num">{formatIDR(totalKeluar)}</span>
            </div>
          </div>
        </div>

        {/* Saldo Akhir / Selisih */}
        {isPeriod && mode === 'bulanIni' ? (
          <div className={`px-4 md:px-6 py-4 flex items-center justify-between ${selisihBulan < 0 ? 'bg-rose-950/40' : 'bg-black/25'}`}>
            <div>
              <span className="text-base md:text-xl font-bold tracking-wide">SELISIH BULAN INI</span>
              <span className={`ml-2 text-[11px] md:text-xs font-semibold px-2 py-0.5 rounded-full ${selisihBulan < 0 ? 'bg-rose-500/30 text-rose-100' : 'bg-emerald-400/25 text-emerald-100'}`}>
                {selisihBulan < 0 ? 'Defisit' : 'Surplus'}
              </span>
            </div>
            <span className={`text-xl md:text-3xl font-extrabold num ${selisihBulan < 0 ? 'text-rose-200' : ''}`}>{formatIDR(selisihBulan)}</span>
          </div>
        ) : (
          <div className="bg-black/25 px-4 md:px-6 py-4 flex items-center justify-between">
            <span className="text-base md:text-xl font-bold tracking-wide">SALDO AKHIR</span>
            <span className="text-xl md:text-3xl font-extrabold num">{formatIDR(saldoAkhir)}</span>
          </div>
        )}
      </div>
    </div>
  );
};

export default LaporanPapan;
