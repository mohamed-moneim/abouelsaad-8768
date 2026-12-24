import { requireAdmin } from '@/lib/auth'
import { getMessages } from '@/lib/content'
import { formatDate } from '@/lib/content-types'
import { setMessageStatus } from '../actions'

export const metadata = { title: 'Messages' }

export default async function MessagesPage() {
  await requireAdmin()
  const messages = await getMessages()
  return (
    <>
      <div className="adm-title"><h1>Messages</h1></div>
      {messages.length === 0 && <p className="adm-empty">No messages yet. Messages from your contact form appear here.</p>}
      <ul className="adm-list adm-messages">
        {messages.map((message) => (
          <li key={message.id}>
            <div>
              <strong dir="auto">{message.name}</strong>
              <small><a href={`mailto:${message.email}`}>{message.email}</a> · {formatDate(message.created_at)}</small>
              <p dir="auto">{message.message}</p>
            </div>
            {message.status === 'new' && <span className="adm-badge is-live">New</span>}
            <form action={setMessageStatus.bind(null, message.id, message.status === 'new' ? 'read' : 'new')}><button type="submit" className="adm-btn">{message.status === 'new' ? 'Mark as read' : 'Mark as new'}</button></form>
          </li>
        ))}
      </ul>
    </>
  )
}
