/**
 * Custom hook for product actions
 */

import { useNavigate } from 'react-router-dom'
import { message } from 'antd'
import { useAppDispatch } from '@redux/store'
import { createProduct, updateProduct, deleteProduct } from '@redux/features/product'
import type { CreateProductInput } from '@redux/features/product'

export function useProductActions() {
  const dispatch = useAppDispatch()
  const navigate = useNavigate()

  const handleCreate = async (payload: CreateProductInput) => {
    try {
      await dispatch(createProduct(payload)).unwrap()
      message.success('Produit créé avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la création du produit')
      console.error('Create product error:', error)
      return false
    }
  }

  const handleUpdate = async (id: string, payload: CreateProductInput) => {
    try {
      await dispatch(updateProduct({ id, payload })).unwrap()
      message.success('Produit mis à jour avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la mise à jour du produit')
      console.error('Update product error:', error)
      return false
    }
  }

  const handleDelete = async (id: string) => {
    try {
      await dispatch(deleteProduct(id)).unwrap()
      message.success('Produit supprimé avec succès')
      return true
    } catch (error) {
      message.error('Erreur lors de la suppression du produit')
      console.error('Delete product error:', error)
      return false
    }
  }

  const handleView = (id: string) => {
    void navigate(`/products/${id}`)
  }

  return {
    handleCreate,
    handleUpdate,
    handleDelete,
    handleView,
  }
}
