export function formatDate(date: string | Date | null): string {
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'medium',
    timeStyle: 'short',
  }).format(new Date(date));
}

export function formatDateOnly(date: string | Date | null): string {
  if (!date) return '-';
  return new Intl.DateTimeFormat('id-ID', {
    dateStyle: 'long',
  }).format(new Date(date));
}

export function isLate(deadline: string): boolean {
  return new Date() > new Date(deadline);
}

export function getTimeRemaining(deadline: string): string {
  const now = new Date();
  const due = new Date(deadline);
  const diff = due.getTime() - now.getTime();

  if (diff <= 0) return 'Tenggat telah lewat';

  const days = Math.floor(diff / (1000 * 60 * 60 * 24));
  const hours = Math.floor((diff % (1000 * 60 * 60 * 24)) / (1000 * 60 * 60));

  if (days > 0) return `${days} hari ${hours} jam`;
  return `${hours} jam`;
}

export function getStatusColor(status: string): string {
  switch (status) {
    case 'sudah_dinilai': return 'green';
    case 'telat': return 'red';
    case 'sudah_kumpul': return 'blue';
    case 'sedang_mengerjakan': return 'yellow';
    case 'belum_kumpul': return 'gray';
    default: return 'gray';
  }
}

export function getStatusLabel(status: string): string {
  const labels: Record<string, string> = {
    belum_kumpul: 'Belum Kumpul',
    sedang_mengerjakan: 'Sedang Mengerjakan',
    sudah_kumpul: 'Sudah Kumpul',
    telat: 'Telat',
    sudah_dinilai: 'Sudah Dinilai',
  };
  return labels[status] || status;
}

export function getAssignmentTypeLabel(tipe: string): string {
  const labels: Record<string, string> = {
    pilihan_ganda: 'Pilihan Ganda',
    esai: 'Esai',
    file: 'File',
  };
  return labels[tipe] || tipe;
}
