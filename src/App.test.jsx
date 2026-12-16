import { describe, it, expect, beforeEach, afterEach, vi } from 'vitest'
import { render, screen, fireEvent, waitFor, cleanup } from '@testing-library/react'
import App from './App'

function mockResponse(data, ok = true) {
  return {
    ok,
    status: ok ? 200 : 400,
    json: async () => data,
  }
}

const sampleTasks = [
  { id: 1, title: 'Complete assignment', completed: false },
  { id: 2, title: 'Read documentation', completed: true },
]

describe('TaskHub Application', () => {
  beforeEach(() => {
    vi.stubGlobal('fetch', vi.fn())
    vi.stubGlobal('confirm', vi.fn(() => true))
  })

  afterEach(() => {
    cleanup()
    vi.unstubAllGlobals()
  })

  it('renders the dashboard correctly', async () => {
    fetch.mockResolvedValue(mockResponse(sampleTasks))

    render(<App />)

    expect(screen.getByText('Make today count.')).toBeInTheDocument()

    await waitFor(() => {
      expect(screen.getByText('Complete assignment')).toBeInTheDocument()
    })
  })

  it('displays task statistics', async () => {
    fetch.mockResolvedValue(mockResponse(sampleTasks))

    render(<App />)

    await waitFor(() => {
      expect(screen.getByText('Complete assignment')).toBeInTheDocument()
    })

    expect(screen.getByText('Total Tasks').parentElement.querySelector('h2')).toHaveTextContent('2')
    expect(screen.getByText('Pending Tasks').parentElement.querySelector('h2')).toHaveTextContent('1')
    expect(screen.getByText('Completed Tasks').parentElement.querySelector('h2')).toHaveTextContent('1')
  })

  it('creates a new task', async () => {
    fetch
      .mockResolvedValueOnce(mockResponse([]))
      .mockResolvedValueOnce(mockResponse({ id: 3, title: 'New test task', completed: false }))
      .mockResolvedValueOnce(mockResponse([
        ...sampleTasks,
        { id: 3, title: 'New test task', completed: false },
      ]))

    render(<App />)

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledTimes(1)
    })

    fireEvent.click(screen.getByRole('button', { name: /add new task/i }))

    fireEvent.change(screen.getByPlaceholderText('Enter your task title...'), {
      target: { value: 'New test task' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/tasks'),
        expect.objectContaining({
          method: 'POST',
          body: JSON.stringify({ title: 'New test task' }),
        }),
      )
    })

    expect(await screen.findByText('New test task')).toBeInTheDocument()
  })

  it('edits an existing task title', async () => {
    fetch
      .mockResolvedValueOnce(mockResponse(sampleTasks))
      .mockResolvedValueOnce(mockResponse({ id: 1, title: 'Updated assignment', completed: false }))
      .mockResolvedValueOnce(mockResponse([
        { id: 1, title: 'Updated assignment', completed: false },
        sampleTasks[1],
      ]))

    render(<App />)

    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])

    const input = screen.getByPlaceholderText('Enter updated task title...')

    fireEvent.change(input, {
      target: { value: 'Updated assignment' },
    })

    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/tasks/1'),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ title: 'Updated assignment' }),
        }),
      )
    })

    expect(await screen.findByText('Updated assignment')).toBeInTheDocument()
  })

  it('deletes an existing task', async () => {
    fetch
      .mockResolvedValueOnce(mockResponse(sampleTasks))
      .mockResolvedValueOnce(mockResponse({ message: 'Task deleted successfully' }))
      .mockResolvedValueOnce(mockResponse([sampleTasks[1]]))

    render(<App />)

    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/tasks/1'),
        expect.objectContaining({ method: 'DELETE' }),
      )
    })

    await waitFor(() => {
      expect(screen.queryByText('Complete assignment')).not.toBeInTheDocument()
    })
  })

  it('rejects a blank new task title', async () => {
    fetch.mockResolvedValueOnce(mockResponse(sampleTasks))

    render(<App />)
    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getByRole('button', { name: /add new task/i }))
    fireEvent.change(screen.getByPlaceholderText('Enter your task title...'), {
      target: { value: '   ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Create Task' }))

    expect(await screen.findByText('Please enter a task title.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('rejects a blank updated task title', async () => {
    fetch.mockResolvedValueOnce(mockResponse(sampleTasks))

    render(<App />)
    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getAllByRole('button', { name: 'Edit' })[0])
    fireEvent.change(screen.getByPlaceholderText('Enter updated task title...'), {
      target: { value: '   ' },
    })
    fireEvent.click(screen.getByRole('button', { name: 'Save Changes' }))

    expect(await screen.findByText('Task title is required.')).toBeInTheDocument()
    expect(fetch).toHaveBeenCalledTimes(1)
  })

  it('marks a pending task as completed', async () => {
    const updatedTasks = [
      { id: 1, title: 'Complete assignment', completed: true },
      sampleTasks[1],
    ]

    fetch
      .mockResolvedValueOnce(mockResponse(sampleTasks))
      .mockResolvedValueOnce(mockResponse(updatedTasks[0]))
      .mockResolvedValueOnce(mockResponse(updatedTasks))

    render(<App />)
    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getAllByRole('button', {
      name: 'Toggle task completion',
    })[0])

    await waitFor(() => {
      expect(fetch).toHaveBeenCalledWith(
        expect.stringContaining('/api/tasks/1'),
        expect.objectContaining({
          method: 'PATCH',
          body: JSON.stringify({ completed: true }),
        }),
      )
    })

    await waitFor(() => {
      expect(screen.getAllByText('Completed')).toHaveLength(2)
    })
  })

  it('does not delete a task when deletion is cancelled', async () => {
    confirm.mockReturnValueOnce(false)
    fetch.mockResolvedValueOnce(mockResponse(sampleTasks))

    render(<App />)
    await screen.findByText('Complete assignment')

    fireEvent.click(screen.getAllByRole('button', { name: 'Delete' })[0])

    expect(confirm).toHaveBeenCalledTimes(1)
    expect(fetch).toHaveBeenCalledTimes(1)
    expect(screen.getByText('Complete assignment')).toBeInTheDocument()
  })

  it('displays an error when the backend connection fails', async () => {
    fetch.mockRejectedValueOnce(new Error('Network error'))

    render(<App />)

    expect(
      await screen.findByText('Backend connection failed. Check your backend.'),
    ).toBeInTheDocument()
  })
})

