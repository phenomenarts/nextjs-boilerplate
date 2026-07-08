import Link from 'next/link';

export default function Home() {
  return (
    <div className="min-h-screen bg-gray-50 flex items-center justify-center">
      <div className="text-center space-y-8">
        <h1 className="text-5xl font-bold text-gray-900">Ticket System</h1>
        <p className="text-xl text-gray-600">Simple ticket management with file uploads</p>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Link
            href="/tickets/new"
            className="bg-blue-600 hover:bg-blue-700 text-white px-8 py-4 rounded-xl text-lg font-medium transition"
          >
            ➕ Create New Ticket
          </Link>

          <Link
            href="/tickets"
            className="bg-white hover:bg-gray-100 border border-gray-300 px-8 py-4 rounded-xl text-lg font-medium transition"
          >
            📋 View All Tickets
          </Link>
        </div>
      </div>
    </div>
  );
}