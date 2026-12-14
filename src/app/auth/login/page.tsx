'use client'

import { ErrorFlash } from 'app/components/flash/ErrorFlash'
import { Login } from 'app/components/login/Login'
import { useOrgsData } from 'hooks/useOrganizations'
import { useSession } from 'next-auth/react'
import { useRouter, useSearchParams } from 'next/navigation'
import { useEffect } from 'react'
import { getLoginErrorMessage } from './login-error'

const LoginPage = () => {
  const session = useSession()
  const orgsData = useOrgsData()

  const router = useRouter()
  const searchParams = useSearchParams()
  const errorMessage = getLoginErrorMessage(searchParams.get('error'))

  useEffect(() => {
    if (session.data?.user) {
      // if orgs data is still loading, do nothing
      if (orgsData.isLoading) {
        return
      }

      // if user only has one org, go to that org's page
      if (orgsData.data?.length === 1) {
        router.push(`/${orgsData.data[0].login}`)
        return
      }

      // otherwise go to home page
      router.push('/')
    }
  }, [session.data?.user, orgsData.isLoading, orgsData.data, router])

  return (
    <>
      {!session.data?.user && (
        <>
          {errorMessage && <ErrorFlash message={errorMessage} />}
          <Login />
        </>
      )}
    </>
  )
}

export default LoginPage
