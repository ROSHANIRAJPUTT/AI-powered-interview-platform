export default function Card({ children, className = '', onClick }) {
  return (
    <div
      onClick={onClick}
      className={`bg-white rounded-xl border border-slate-200 shadow-sm p-6 ${onClick ? 'cursor-pointer hover:shadow-lg hover:border-blue-200 transition-all duration-200' : ''} ${className}`}
    >
      {children}
    </div>
  );
}