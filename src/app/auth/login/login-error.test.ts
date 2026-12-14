import { describe, expect, it } from 'vitest'
import { getLoginErrorMessage } from './login-error'

describe('getLoginErrorMessage', () => {
  it.each([
    ['Signin', 'Unable to sign in. Please try again.'],
    ['OAuthSignin', 'Unable to start GitHub sign-in. Please try again.'],
    [
      'OAuthCallback',
      'GitHub sign-in could not be completed. Please try again.',
    ],
    ['OAuthCreateAccount', 'Unable to create your account. Please try again.'],
    ['Callback', 'An error occurred during sign-in. Please try again.'],
    [
      'OAuthAccountNotLinked',
      'This GitHub account is linked to a different sign-in method. Please use your original account.',
    ],
    ['SessionRequired', 'Please sign in to continue.'],
  ])('returns the correct message for %s', (error, expected) => {
    expect(getLoginErrorMessage(error)).toBe(expected)
  })

  it.each(['Default', 'default', 'UnknownError', 'toString'])(
    'returns the fallback message for %s',
    (error) => {
      expect(getLoginErrorMessage(error)).toBe(
        'Unable to sign in. Please try again or contact an administrator.',
      )
    },
  )

  it('returns null when there is no error', () => {
    expect(getLoginErrorMessage(null)).toBeNull()
  })

  it('returns null when the error parameter is empty', () => {
    expect(getLoginErrorMessage('')).toBeNull()
  })
})
