'use client';

import { useState, useEffect } from 'react';
import Link from 'next/link';

interface Ticket {
  id: string;
  title: string;
  description?: string;
  fileName?: string;
  fileSize?: number | null;
  createdAt: string;
  blobId?: string | null;
  presignedUrl?: string | null;
}

export default function TicketsPage() {
  const [tickets, setTickets] = useState<Ticket[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchTickets() {
      try {
        const res = await fetch('/api/tickets', {
          method: 'GET',
          cache: 'no-store',
        });

        if (!res.ok) {
          throw new Error('Failed to fetch tickets');
        }

        const data = await res.json();
        setTickets(data);
      } catch (err) {
        console.error(err);
        setError('Failed to load tickets. Please try again later.');
      } finally {
        setLoading(false);
      }
    }

    fetchTickets();
  }, []); // Empty dependency array = runs only once

  return (
    <div className="max-w-5xl mx-auto p-8">
      <div className="flex justify-between items-center mb-8">
        <h1 className="text-3xl font-bold">All Tickets</h1>
        <Link
          href="/tickets/new"
          className="bg-blue-600 text-white px-6 py-3 rounded-lg font-medium hover:bg-blue-700"
        >
          + New Ticket
        </Link>
      </div>

      {loading && <p className="text-center py-12">Loading tickets...</p>}

      {error && (
        <div className="bg-red-100 border border-red-400 text-red-700 px-6 py-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {!loading && !error && tickets.length === 0 && (
        <p className="text-gray-500 text-center py-12">No tickets yet. Create your first one!</p>
      )}

      <div className="grid gap-6">
        {tickets.map((ticket) => (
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

            {ticket.fileName && (
              <div className="mt-4">
                <p className="text-sm text-gray-500 mb-1">Attachment:</p>
                <a
                  href={ticket.presignedUrl || '#'}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="text-blue-600 hover:underline inline-flex items-center gap-2"
                >
                  📎 {ticket.fileName}
                  {ticket.fileSize && (
                    <span className="text-xs text-gray-400">
                      ({(ticket.fileSize / 1024 / 1024).toFixed(2)} MB)
                    </span>
                  )}
                </a>
              </div>
            )}
          </div>
        ))}
      </div>
    </div>
  );
}