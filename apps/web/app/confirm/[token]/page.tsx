import { redirect } from 'next/navigation'

const API_URL = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000'

interface Props {
  params: { token: string }
}

export default async function ConfirmPage({ params }: Props) {
  try {
    const res = await fetch(`${API_URL}/confirm/${params.token}`, {
      redirect: 'manual',
    })
    if (res.status === 404) {
      redirect('/?confirmed=invalid')
    }
  } catch {
    redirect('/?confirmed=error')
  }

  redirect('/?confirmed=1')
}
