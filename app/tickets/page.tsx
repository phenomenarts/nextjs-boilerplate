async function getTickets() {
    const baseUrl = process.env.VERCEL_URL 
      ? `https://${process.env.VERCEL_URL}` 
      : process.env.NEXT_PUBLIC_BASE_URL 
      ? process.env.NEXT_PUBLIC_BASE_URL 
      : 'http://localhost:3000';

  const res = await fetch(`${baseUrl}/api/tickets`, {
    method: 'GET',
    cache: 'no-store',        // Always get fresh data
  });
  if (!res.ok) throw new Error('Failed to fetch tickets');
  return res.json();
}

export default async function TicketsPage() {
  let tickets = [];
  let error = null;

  try {
    tickets = await getTickets();
  } catch (err) {
    console.error(err);
    error = 'Failed to load tickets';
  }

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">All Tickets</h1>
        <a
          href="/tickets/new"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
        >
          + New Ticket
        </a>
      </div>

      {error && <p className="text-red-600">{error}</p>}

      {tickets.length === 0 ? (
        <p className="text-gray-500 text-center py-12">No tickets yet. Create your first one!</p>
      ) : (
        <div className="grid gap-6">
          {tickets.map((ticket: any) => (
            <div key={ticket.id} className="bg-white border rounded-xl p-6 shadow-sm">
              <div className="flex justify-between items-start">
                <div>
                  <h3 className="text-xl font-semibold">{ticket.title}</h3>
                  <p className="text-sm text-gray-500 mt-1">
                    {new Date(ticket.createdAt).toLocaleDateString('en-US', {
                      year: 'numeric',
                      month: 'long',
                      day: 'numeric',
                      hour: '2-digit',
                      minute: '2-digit',
                    })}
                  </p>
                </div>
              </div>

              {ticket.description && (
                <p className="mt-4 text-gray-700 whitespace-pre-wrap">{ticket.description}</p>
              )}

              {ticket.blobUrl && (
                <div className="mt-4">
                  <p className="text-sm text-gray-500 mb-1">Attachment:</p>
                  <a
                    href={ticket.presignedUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-blue-600 hover:underline inline-flex items-center gap-2"
                  >
                    📎 {ticket.fileName}
                    <span className="text-xs text-gray-400">
                      ({(ticket.fileSize / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  </a>
                </div>
              )}
            </div>
          ))}
        </div>
      )}
    </div>
  );
}