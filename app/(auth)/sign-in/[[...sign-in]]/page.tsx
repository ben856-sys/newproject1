import { SignIn } from '@clerk/nextjs'
import { auth } from '@clerk/nextjs/server'
import { redirect } from 'next/navigation'

export default async function Page() {
  const { userId } = await auth()
  if (userId) redirect('/dashboard') // redirect signed-in users away

  return (
    <div className='flex items-center justify-center h-screen w-full'>
      <SignIn />
    </div>
  )
}