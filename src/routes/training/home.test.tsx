import { fireEvent, render, screen } from '@testing-library/react'
import { describe, expect, it, vi } from 'vitest'

import ExerciseTracker from './home'

describe('training tracker', () => {
    it('shows difficulty controls and updates the active level', () => {
        render(<ExerciseTracker />)

        fireEvent.click(screen.getByRole('button', { name: /intermediate/i }))

        expect(screen.getByText(/pyramidization/i)).toBeTruthy()
    })

    it('shows superset labels for paired exercises', () => {
        render(<ExerciseTracker />)

        expect(screen.getByText(/superset 1/i)).toBeTruthy()
    })

    it('randomly advances to a different video with the next song button', () => {
        const randomSpy = vi.spyOn(Math, 'random').mockReturnValue(0)

        try {
            render(<ExerciseTracker />)

            expect(screen.getByTitle('JOE ROGAN — DISCIPLINE')).toBeTruthy()
            fireEvent.click(screen.getByRole('button', { name: /next song/i }))

            expect(screen.getByTitle('You Vs. You')).toBeTruthy()
        } finally {
            randomSpy.mockRestore()
        }
    })
})
