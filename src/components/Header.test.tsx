// @vitest-environment jsdom

import { beforeEach, describe, expect, it } from 'vitest'
import { fireEvent, render, screen } from '@testing-library/react'

import Header from './Header'
import { AuthProvider } from '../lib/auth'

describe('Header auth controls', () => {
  beforeEach(() => {
    window.localStorage.clear()
  })

  it('allows a user to sign in and out', () => {
    render(
      <AuthProvider>
        <Header />
      </AuthProvider>,
    )

    fireEvent.change(screen.getByLabelText(/email/i), {
      target: { value: 'alex@example.com' },
    })
    fireEvent.change(screen.getByLabelText(/password/i), {
      target: { value: 'secret123' },
    })

    fireEvent.click(screen.getByRole('button', { name: /log in/i }))

    expect(screen.getByText(/signed in as alex/i)).toBeTruthy()

    fireEvent.click(screen.getByRole('button', { name: /log out/i }))

    expect(screen.getByRole('button', { name: /log in/i })).toBeTruthy()
  })
})
