export default function LoadingSpinner({ size = 'md' }) {
  const sizeClasses = {
    sm: 'h-4 w-4',
    md: 'h-8 w-8',
    lg: 'h-12 w-12',
  };

  return (
    <div className={`animate-spin ${sizeClasses[size]} border-4 border-gray-200 border-t-primary-600 rounded-full`}></div>
  );
}

