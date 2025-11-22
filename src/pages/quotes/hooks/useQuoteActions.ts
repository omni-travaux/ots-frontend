import { useCallback } from 'react'
import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import {
  createQuote,
  updateQuote,
  deleteQuote,
  duplicateQuote,
  updateQuoteStatus,
  type Quote,
} from '@redux/features/quote'

export function useQuoteActions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleCreate = useCallback(
    async (quoteData: Partial<Quote>) => {
      try {
        const result = await dispatch(createQuote(quoteData)).unwrap()
        message.success('Quote created successfully')
        await navigate(`/quotes/${result.id}`)
        return result
      } catch (error) {
        message.error('Failed to create quote')
        throw error
      }
    },
    [dispatch, navigate]
  )

  const handleUpdate = useCallback(
    async (id: number, updates: Partial<Quote>) => {
      try {
        const result = await dispatch(updateQuote({ id, updates })).unwrap()
        message.success('Quote updated successfully')
        return result
      } catch (error) {
        message.error('Failed to update quote')
        throw error
      }
    },
    [dispatch]
  )

  const handleDelete = useCallback(
    async (id: number) => {
      try {
        await dispatch(deleteQuote(id)).unwrap()
        message.success('Quote deleted successfully')
        await navigate('/quotes')
      } catch (error) {
        message.error('Failed to delete quote')
        throw error
      }
    },
    [dispatch, navigate]
  )

  const handleDuplicate = useCallback(
    async (id: number) => {
      try {
        const result = await dispatch(duplicateQuote(id)).unwrap()
        message.success('Quote duplicated successfully')
        await navigate(`/quotes/${result.id}`)
        return result
      } catch (error) {
        message.error('Failed to duplicate quote')
        throw error
      }
    },
    [dispatch, navigate]
  )

  const handleStatusChange = useCallback(
    async (id: number, status: Quote['status'], reason?: string) => {
      try {
        const result = await dispatch(updateQuoteStatus({ id, status, reason })).unwrap()
        message.success('Quote status updated successfully')
        return result
      } catch (error) {
        message.error('Failed to update quote status')
        throw error
      }
    },
    [dispatch]
  )

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleDuplicate,
    handleStatusChange,
  }
}
