export default function EmptyState({ message = 'Analysis data is unavailable for this selection.' }) {
  return <p className="empty-state" role="status">{message}</p>
}
