export default function StatsCards({ stats }) {
  const statItems = [
    {
      label: 'Total Records',
      value: stats.total,
      color: 'text-gray-900',
      bgColor: 'bg-gray-100',
    },
    {
      label: 'Pending',
      value: stats.pending,
      color: 'text-yellow-700',
      bgColor: 'bg-yellow-100',
    },
    {
      label: 'Processing',
      value: stats.processing,
      color: 'text-blue-700',
      bgColor: 'bg-blue-100',
    },
    {
      label: 'Ready',
      value: stats.ready,
      color: 'text-green-700',
      bgColor: 'bg-green-100',
    },
    {
      label: 'Errors',
      value: stats.error,
      color: 'text-red-700',
      bgColor: 'bg-red-100',
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-5 gap-4 mb-8">
      {statItems.map((stat) => (
        <div key={stat.label} className="card">
          <div className="flex items-center justify-between">
            <div>
              <div className="text-sm text-gray-600 mb-1">{stat.label}</div>
              <div className={`text-3xl font-bold ${stat.color}`}>
                {stat.value}
              </div>
            </div>
            <div className={`${stat.bgColor} p-3 rounded-lg`}>
              <div className={`w-3 h-3 rounded-full ${stat.color.replace('text-', 'bg-')}`}></div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

