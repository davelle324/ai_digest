import { redirect } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface Props {
  params: { token: string }
}

export default async function UnsubscribeTokenPage({ params }: Props) {
  try {
    const res = await fetch(`${API_URL}/unsubscribe/${params.token}`, {
      signal: AbortSignal.timeout(8000),
    })
    if (res.status === 404) {
      redirect('/?unsubscribed=invalid')
    }
  } catch {
    redirect('/?unsubscribed=error')
  }

  redirect('/?unsubscribed=1')
}
