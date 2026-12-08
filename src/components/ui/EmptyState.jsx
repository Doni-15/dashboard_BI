export default function EmptyState({ message = 'Data untuk pilihan ini tidak tersedia.' }) {
  return <p className="empty-state" role="status">{message}</p>
}
